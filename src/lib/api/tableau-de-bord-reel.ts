import "server-only";
import { connection } from "next/server";
import { api } from "@/lib/server/backend";
import type { Action, StatutAction } from "@/types/actions";
import type { CaseCarte, TonCase } from "@/types/risques";
import type { CelluleMatrice, MatriceResiduelle, TonCellule } from "@/types/tableau-de-bord";
import { getMesActionsReelles } from "./actions-reelles";
import { getCoffrePreuves } from "./preuves-reelles";
import { getCartographieReelle } from "./risques-reels";

/*
 * Accueil en mode API : synthèse des modules de l’Édition (risques, actions, preuves, packs)
 * et indicateurs de pilotage (`/dashboard`, `/kpis`, E09-03).
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");
const nombre = (v: unknown): number | null => (typeof v === "number" ? v : null);
const liste = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[] } | null)?.items ?? [])) as Brut[];
const p2 = (n: number) => String(n).padStart(2, "0");

export type IndicateurPilotage = {
  cle: string;
  libelle: string;
  valeur: string;
  /** green, amber, red, ou inconnu. */
  statut: "vert" | "orange" | "rouge" | "inconnu";
  tendance: "hausse" | "baisse" | "stable" | null;
  sens: "up" | "down" | null;
  seuils: string;
  mesureLe: string;
  perimee: boolean;
};

export type CockpitReel = {
  prenom: string;
  edition: string;
  synchronisation: string;
  modules: string[];
  kpis: {
    risques: { total: number; critiquesResiduels: number; critiquesInherents: number; nonEvalues: number };
    actions: { actives: number; enRetard: number; aValider: number; imminentes: number };
    preuves: { total: number; aQualifier: number; aRenouveler: number; sansLien: number };
    indicateurs: { definis: number; horsSeuil: number };
  };
  matrice: MatriceResiduelle;
  contexteMatrice: { axes?: { probabilite: string[]; impact: string[] }; sousTitre: string; appetence: string };
  indicateurs: IndicateurPilotage[];
  catalogue: { metric: string; libelle: string; unite: string; params: string[] }[];
  actions: Action[];
  totalActions: number;
  packs: { cle: string; titre: string; juridiction: string; maturite: string; actif: boolean }[];
};

const TON_CELLULE: Record<TonCase, TonCellule> = {
  blanc: "gris-50",
  "gris-clair": "gris-50",
  gris: "gris",
  "gris-fonce": "gris-150",
  vert: "vert-50",
  "vert-fort": "vert-60",
  rose: "rose-60",
  alerte: "rouge-80",
  "critique-contour": "rouge-85",
  critique: "rouge",
};

const cellule = (c: CaseCarte): CelluleMatrice => ({
  nombre: c.nombre,
  ton: TON_CELLULE[c.ton],
  graisse: c.nombre ? "bold" : "normal",
  marqueur: c.ton === "critique" && c.nombre ? "alerte" : undefined,
});

const MODULE_MESURE: Record<string, string> = { actions: "actions", risks: "risks", evidence: "evidence", compliance: "compliance", controls: "controls", deficiencies: "controls", audit: "audit" };

function statutIndicateur(v: unknown): IndicateurPilotage["statut"] {
  const s = texte(v).toLowerCase();
  if (["green", "ok", "vert"].includes(s)) return "vert";
  if (["amber", "orange", "warning", "yellow"].includes(s)) return "orange";
  if (["red", "rouge", "alert", "breach"].includes(s)) return "rouge";
  return "inconnu";
}

/** « 2026-11-26 » ou horodatage ISO → « 26/11/2026 » (sans décalage de fuseau pour une date seule). */
function dateMesure(v: unknown) {
  const s = texte(v);
  if (/^d{4}-d{2}-d{2}$/.test(s)) return s.split("-").reverse().join("/");
  const d = new Date(s);
  return s && !Number.isNaN(d.getTime()) ? d.toLocaleDateString("fr-FR") : "";
}

function valeurIndicateur(v: number | null, unite: string) {
  if (v === null) return "—";
  const n = Number.isInteger(v) ? String(v) : v.toFixed(1).replace(".", ",");
  return unite === "%" ? `${n} %` : n;
}

/** Une action de la file « Mes actions » au format de la carte de l’accueil. */
function versAction(a: Awaited<ReturnType<typeof getMesActionsReelles>>["actions"][number]): Action {
  const statut: StatutAction =
    a.tonEcheance === "retard" ? "en-retard" : a.tonEcheance === "imminente" ? "urgent" : a.api?.statut === "in-progress" ? "en-cours" : a.api?.brouillon || !a.api?.accepte ? "a-lancer" : "planifie";
  const icone: Record<StatutAction, string> = { "en-retard": "error", urgent: "timer", planifie: "event", "en-cours": "autorenew", "a-lancer": "play_circle", termine: "task_alt" };
  return {
    id: a.id,
    titre: a.titre,
    icone: icone[statut],
    assigneId: "",
    assigne: a.responsable,
    echeance: a.echeance,
    statut,
    statutLibelle: a.tonEcheance === "retard" ? a.echeanceLibelle : (a.api?.statutLibelle ?? "Ouverte"),
  };
}

export async function getCockpitReel(): Promise<CockpitReel> {
  await connection();
  const [moi, tableau, definis, catalogue, packs, carto, actions, preuves] = await Promise.all([
    (api("GET /users/me") as Promise<unknown>).catch(() => null),
    (api("GET /dashboard") as Promise<unknown>).catch(() => null),
    (api("GET /kpis") as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
    (api("GET /kpis/catalog") as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
    (api("GET /regulatory/packs") as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
    getCartographieReelle(),
    getMesActionsReelles(),
    getCoffrePreuves(),
  ]);

  const me = (moi ?? {}) as Brut;
  const maintenant = new Date();
  const modules = Array.isArray(me.modules) ? (me.modules as string[]) : [];

  // Indicateurs : dernière mesure consolidée (`/dashboard`), complétée des définitions (`/kpis`) jamais mesurées.
  const mesures = liste((tableau as Brut | null)?.kpis);
  const parCle = new Map(definis.map((k) => [texte(k.key), k]));
  const unites = new Map(catalogue.map((c) => [texte(c.metric), texte(c.unit)]));
  const cles = [...new Set([...mesures.map((m) => texte(m.key)), ...definis.map((k) => texte(k.key))])].filter(Boolean);
  const indicateurs: IndicateurPilotage[] = cles.map((cle) => {
    const m = mesures.find((x) => texte(x.key) === cle) ?? {};
    const d = parCle.get(cle) ?? {};
    const version = (d.current ?? d.version ?? (Array.isArray(d.versions) ? (d.versions as Brut[]).at(-1) : null) ?? d) as Brut;
    const metric = texte(m.metric ?? version.metric ?? d.metric);
    const unite = texte(m.unit) || unites.get(metric) || "";
    const seuils = (version.thresholds ?? d.thresholds ?? m.thresholds ?? {}) as Brut;
    const sens = texte(version.direction ?? d.direction ?? m.direction);
    const mesure = (m.measure ?? m.last ?? m) as Brut;
    const tendance = texte(m.trend);
    return {
      cle,
      libelle: texte(m.label ?? d.label) || cle,
      valeur: valeurIndicateur(nombre(mesure.value ?? m.value), unite === "count" ? "" : unite),
      statut: statutIndicateur(m.status ?? mesure.status),
      tendance: tendance === "up" ? "hausse" : tendance === "down" ? "baisse" : tendance === "flat" || tendance === "stable" ? "stable" : null,
      sens: sens === "up" || sens === "down" ? sens : null,
      seuils: nombre(seuils.green) !== null || nombre(seuils.red) !== null ? `vert ${seuils.green ?? "—"} • rouge ${seuils.red ?? "—"}` : "",
      mesureLe: dateMesure(m.date ?? mesure.measuredAt ?? m.measuredAt ?? mesure.at),
      perimee: m.stale === true || mesure.stale === true,
    };
  });

  const r = carto.residuel.repartition;
  const enAttente = (carto.compteurs?.nonEvalues ?? 0) + (carto.compteurs?.brouillons ?? 0);
  const actives = actions.actions.filter((a) => !a.onglets.includes("cloturees") && !a.api?.aValider);
  const prioritaires = [...actives].sort((x, y) => {
    const rang = { retard: 0, imminente: 1, alerte: 2, normale: 3 } as const;
    return rang[x.tonEcheance] - rang[y.tonEcheance];
  });

  return {
    prenom: texte(me.name).split(/\s+/)[0] ?? "",
    edition: texte((me.edition as Brut | undefined)?.name) || "—",
    synchronisation: `Données en temps réel, lues à ${p2(maintenant.getHours())}:${p2(maintenant.getMinutes())}`,
    modules,
    kpis: {
      risques: { total: carto.kpis.total, critiquesResiduels: carto.kpis.residuelsCritiques, critiquesInherents: carto.kpis.inherentsCritiques, nonEvalues: enAttente },
      actions: {
        actives: actives.length,
        enRetard: actions.compteurs["en-retard"],
        aValider: actions.compteurs["a-valider"],
        imminentes: actives.filter((a) => a.tonEcheance === "imminente").length,
      },
      preuves: {
        total: preuves.preuves.length,
        aQualifier: preuves.preuves.filter((p) => p.aQualifier).length,
        aRenouveler: preuves.preuves.filter((p) => p.validite.etat === "a-renouveler" || p.validite.etat === "expiree").length,
        sansLien: preuves.preuves.filter((p) => !p.liens.length).length,
      },
      indicateurs: { definis: indicateurs.length, horsSeuil: indicateurs.filter((i) => i.statut === "rouge").length },
    },
    matrice: {
      totalRisques: r.critique + r.eleve + r.modere + r.faible,
      lignes: carto.residuel.lignes.map((ligne) => ligne.map(cellule)),
      repartition: { negligeable: r.faible, modere: r.modere, eleve: r.eleve, critique: r.critique },
      seuilAppetence: { scoreMax: 0, zoneRougeMax: 0, ecart: 0 },
    },
    contexteMatrice: {
      axes: carto.axes,
      sousTitre: `${carto.methodologie}${enAttente ? ` • ${enAttente} risque(s) non évalué(s) ou en brouillon` : ""}`,
      appetence: carto.appetence?.libelle ?? "Appétit au risque non défini.",
    },
    indicateurs,
    catalogue: catalogue
      .filter((c) => {
        // Mesures des seuls modules de l’Édition (les autres seraient toujours vides).
        const requis = MODULE_MESURE[texte(c.metric).split(".")[0]];
        return !modules.length || !requis || modules.includes(requis);
      })
      .map((c) => ({ metric: texte(c.metric), libelle: texte(c.label), unite: texte(c.unit), params: Array.isArray(c.params) ? (c.params as string[]) : [] })),
    actions: prioritaires.slice(0, 5).map(versAction),
    totalActions: actions.actions.length,
    packs: packs.map((p) => ({
      cle: texte(p.key),
      titre: texte(p.title),
      juridiction: texte(p.jurisdiction),
      maturite: texte(p.maturity),
      actif: Array.isArray(p.activeFor) && p.activeFor.length > 0,
    })),
  };
}
