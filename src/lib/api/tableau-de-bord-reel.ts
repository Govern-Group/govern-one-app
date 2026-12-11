import "server-only";
import { connection } from "next/server";
import { api } from "@/lib/server/backend";
import type { Action, StatutAction } from "@/types/actions";
import type { CaseCarte, TonCase } from "@/types/risques";
import type { CelluleMatrice, MatriceResiduelle, TonCellule } from "@/types/tableau-de-bord";
import { getMesActionsReelles } from "./actions-reelles";
import { getCoffrePreuves } from "./preuves-reelles";
import { getCartographieReelle } from "./risques-reels";
import { getTRequete } from "@/i18n/serveur";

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
  /** Valeur et seuils numériques (graphique à puces de l’accueil). */
  nombre: number | null;
  seuilVert: number | null;
  seuilRouge: number | null;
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
  /** Entité de la vue (historique et enregistrements d’un indicateur). */
  entityId: string;
  /** Vue du tableau de bord (`/dashboard/view`) : du rôle par défaut ou personnalisée. */
  vue: { personnalisee: boolean; role: string; widgets: string[]; filtreActif: string | null; avis: string[]; maxWidgets: number; maxFiltres: number };
  filtres: FiltreTableau[];
  /** Tous les indicateurs définis, pour composer la vue. */
  tousIndicateurs: { cle: string; libelle: string }[];
  instantanes: { id: string; date: string; declencheur: string; reference: string }[];
  /** Données propres à l’accueil client (priorités, points à traiter, contrôle interne, catégories). */
  accueil: AccueilClient;
};

export type NiveauRisque = "faible" | "modere" | "eleve" | "critique";

export type ActionAccueil = {
  id: string;
  reference: string;
  titre: string;
  echeanceIso: string;
  priorite: "critique" | "haute" | "moyenne" | "basse";
  avancement: number;
  entite: string;
  /** Échéance dans les 7 jours (ou dépassée). */
  cetteSemaine: boolean;
  /** Échéance dans les 3 jours (ou dépassée). */
  urgente: boolean;
};

export type AccueilClient = {
  actions: ActionAccueil[];
  risques: {
    total: number;
    evalues: number;
    cotationsEnAttente: number;
    categories: { libelle: string; nombre: number }[];
    /** Grille 5 × 5, ligne 0 = probabilité 5 : nombre de risques et niveau de la case. */
    cases: { nombre: number; niveau: NiveauRisque }[][];
    repartition: Record<NiveauRisque, number>;
  };
  controles: { definis: number; testes: number; efficaces: number; partiels: number; inefficaces: number; enRevue: number; campagne: string; deficiences: number; deficiencesGraves: number; gravites: { elevee: number; moyenne: number; faible: number } };
  preuves: { aRenouveler: number; prochaineFin: string };
};

export type FiltreTableau = { id: string; nom: string; du: string; au: string; partage: string; mien: boolean };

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
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s.split("-").reverse().join("/");
  const d = new Date(s);
  return s && !Number.isNaN(d.getTime()) ? d.toLocaleDateString("fr-FR") : "";
}

function valeurIndicateur(v: number | null, unite: string) {
  if (v === null) return "–";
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
  const tr = await getTRequete();
  await connection();
  const [moi, tableau, definis, catalogue, packs, carto, actions, preuves, vueBrute, filtresBruts, instantanesBruts] = await Promise.all([
    (api("GET /users/me") as Promise<unknown>).catch(() => null),
    (api("GET /dashboard") as Promise<unknown>).catch(() => null),
    (api("GET /kpis") as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
    (api("GET /kpis/catalog") as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
    (api("GET /regulatory/packs") as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
    getCartographieReelle(),
    getMesActionsReelles(),
    getCoffrePreuves(),
    (api("GET /dashboard/view") as Promise<unknown>).catch(() => null),
    // La liste ne porte ni la période ni le périmètre : lus filtre par filtre (20 au plus).
    (api("GET /dashboard/filters") as Promise<unknown>)
      .then(liste)
      .then((l) => Promise.all(l.map((f) => (api("GET /dashboard/filters/{id}", { params: { id: texte(f.id ?? f._id) } }) as Promise<unknown>).then((d) => ({ ...f, ...(d as Brut) })).catch(() => f))))
      .catch(() => [] as Brut[]),
    (api("GET /kpi-snapshots") as Promise<unknown>).then(liste).catch(() => [] as Brut[]),
  ]);
  const lire = (route: string) => ((api as (r: string) => Promise<unknown>)(route) as Promise<unknown>).catch(() => null);
  const [risquesBruts, categoriesBrutes, controlesBruts, testsBruts, deficiencesBrutes, entitesBrutes] = await Promise.all(
    ["GET /risks", "GET /risks/categories", "GET /controls", "GET /control-tests", "GET /deficiencies", "GET /entities"].map(lire),
  );
  // La liste des tests ne porte pas la conclusion : lue au détail des tests conclus (40 au plus).
  const CONCLUS = ["submitted", "validated", "reviewed", "closed"];
  let detailsLus = 0;
  const tests = await Promise.all(
    liste(testsBruts).map((t) =>
      CONCLUS.includes(texte(t.status)) && !t.conclusion && !t.proposal && detailsLus++ < 40
        ? (api("GET /control-tests/{id}", { params: { id: texte(t.id ?? t._id) } }) as Promise<unknown>).then((d) => ({ ...t, ...(d as Brut) })).catch(() => t)
        : t,
    ),
  );
  const vue = (vueBrute ?? {}) as Brut;
  const limites = (vue.limits ?? {}) as Brut;
  const widgetsVue = liste(vue.widgets)
    .map((w) => texte(w.key))
    .filter(Boolean);
  const filtreVue = vue.filter as Brut | string | null | undefined;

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
      seuils: nombre(seuils.green) !== null || nombre(seuils.red) !== null ? tr("vert {v} • rouge {r}", { v: String(seuils.green ?? "–"), r: String(seuils.red ?? "–") }) : "",
      mesureLe: dateMesure(m.date ?? mesure.measuredAt ?? m.measuredAt ?? mesure.at),
      perimee: m.stale === true || mesure.stale === true,
      nombre: nombre(mesure.value ?? m.value),
      seuilVert: nombre(seuils.green),
      seuilRouge: nombre(seuils.red),
    };
  });

  const visibles = vue.custom === true && widgetsVue.length ? widgetsVue.map((cle) => indicateurs.find((i) => i.cle === cle)).filter((i): i is IndicateurPilotage => Boolean(i)) : indicateurs;

  const r = carto.residuel.repartition;
  const enAttente = (carto.compteurs?.nonEvalues ?? 0) + (carto.compteurs?.brouillons ?? 0);
  const actives = actions.actions.filter((a) => !a.onglets.includes("cloturees") && !a.api?.aValider);
  const prioritaires = [...actives].sort((x, y) => {
    const rang = { retard: 0, imminente: 1, alerte: 2, normale: 3 } as const;
    return rang[x.tonEcheance] - rang[y.tonEcheance];
  });

  return {
    prenom: texte(me.name).split(/\s+/)[0] ?? "",
    edition: texte((me.edition as Brut | undefined)?.name) || "–",
    synchronisation: tr("Données en temps réel, lues à {h}", { h: `${p2(maintenant.getHours())}:${p2(maintenant.getMinutes())}` }),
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
    indicateurs: visibles,
    tousIndicateurs: indicateurs.map((i) => ({ cle: i.cle, libelle: i.libelle })),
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
    entityId: texte(vue.entityId ?? (tableau as Brut | null)?.entityId),
    vue: {
      personnalisee: vue.custom === true,
      role: texte(vue.role),
      widgets: vue.custom === true ? widgetsVue : indicateurs.map((i) => i.cle),
      filtreActif: typeof filtreVue === "string" ? filtreVue : texte(filtreVue?.id ?? filtreVue?._id) || null,
      avis: liste(vue.notices)
        .map((n) => (typeof n === "string" ? n : texte(n.message ?? n.label)))
        .filter(Boolean),
      maxWidgets: Number(limites.widgets) || 12,
      maxFiltres: Number(limites.filters) || 20,
    },
    filtres: filtresBruts.map((f) => ({
      id: texte(f.id ?? f._id),
      nom: texte(f.name),
      du: texte(f.from).slice(0, 10),
      au: texte(f.to).slice(0, 10),
      partage: texte(f.sharedWithRole ?? f.shareWithRole ?? f.sharedWith),
      mien: f.own !== false && f.mine !== false,
    })),
    instantanes: instantanesBruts.map((s) => ({ id: texte(s.id ?? s._id), date: texte(s.date), declencheur: texte(s.trigger), reference: texte(s.ref) })).sort((a, b) => b.date.localeCompare(a.date)),
    accueil: accueilClient({
      actives: prioritaires,
      carto,
      preuves: preuves.preuves,
      risques: liste(risquesBruts),
      categories: liste((categoriesBrutes as Brut | null)?.categories ?? categoriesBrutes),
      controles: liste(controlesBruts),
      tests,
      deficiences: liste(deficiencesBrutes),
      entites: liste(entitesBrutes),
      maintenant,
    }),
  };
}

const jourIso = (d: Date) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const NIVEAU_PRIORITE: Record<string, ActionAccueil["priorite"]> = { critique: "critique", urgente: "critique", haute: "haute", moyenne: "moyenne", basse: "basse" };
const DEFICIENCE_CLOSE = new Set(["closed", "resolved", "accepted", "remediated", "cancelled"]);

/** Assemble les blocs propres à l’accueil client à partir des lectures déjà faites. */
function accueilClient(s: {
  actives: Awaited<ReturnType<typeof getMesActionsReelles>>["actions"];
  carto: Awaited<ReturnType<typeof getCartographieReelle>>;
  preuves: Awaited<ReturnType<typeof getCoffrePreuves>>["preuves"];
  risques: Brut[];
  categories: Brut[];
  controles: Brut[];
  tests: Brut[];
  deficiences: Brut[];
  entites: Brut[];
  maintenant: Date;
}): AccueilClient {
  const dans = (jours: number) => jourIso(new Date(s.maintenant.getTime() + jours * 86_400_000));
  const semaine = dans(7);
  const troisJours = dans(3);
  const nomEntite = new Map(s.entites.map((e) => [texte(e._id ?? e.id), texte(e.name)]));

  const actions: ActionAccueil[] = s.actives
    .filter((a) => a.api?.echeanceIso)
    .map((a) => {
      const echeanceIso = a.api?.echeanceIso ?? "";
      return {
        id: a.api?.id ?? a.id,
        reference: a.id,
        titre: a.titre,
        echeanceIso,
        priorite: NIVEAU_PRIORITE[a.priorite] ?? "moyenne",
        avancement: a.detail?.avancement ?? 0,
        entite: nomEntite.get(a.api?.entityId ?? "") ?? "",
        cetteSemaine: echeanceIso <= semaine,
        urgente: echeanceIso <= troisJours,
      };
    })
    .sort((x, y) => x.echeanceIso.localeCompare(y.echeanceIso));

  // Risques : par catégorie (libellés du référentiel), cotations critiques en attente d’un second regard.
  const libelles = new Map(s.categories.map((c) => [texte(c.code), texte(c.label ?? c.name) || texte(c.code)]));
  const parCategorie = new Map<string, number>();
  for (const r of s.risques) {
    if (["closed", "archived"].includes(texte(r.status))) continue;
    const cle = texte(r.categoryCode) || "—";
    parCategorie.set(cle, (parCategorie.get(cle) ?? 0) + 1);
  }
  const r = s.carto.residuel.repartition;
  const niveaux = s.carto.niveauxResiduels;
  const cases = s.carto.residuel.lignes.map((ligne, i) => ligne.map((c, j) => ({ nombre: c.nombre, niveau: niveaux?.[i]?.[j] ?? ("faible" as NiveauRisque) })));

  // Contrôle interne : dernière conclusion connue par contrôle, tests soumis en attente de revue.
  const conclusion = (t: Brut) => texte(t.conclusion ?? (t.proposal as Brut | null)?.conclusion);
  const conclus = s.tests.filter((t) => conclusion(t) && ["submitted", "validated", "reviewed", "closed"].includes(texte(t.status)));
  const dernier = new Map<string, Brut>();
  for (const t of [...conclus].sort((a, b) => texte(a.dueDate).localeCompare(texte(b.dueDate)))) dernier.set(texte(t.controlId), t);
  const derniers = [...dernier.values()];
  const compte = (c: string) => derniers.filter((t) => conclusion(t) === c).length;
  const ouvertes = s.deficiences.filter((d) => !DEFICIENCE_CLOSE.has(texte(d.status)));
  const campagne = derniers.map((t) => texte(t.dueDate).slice(0, 10)).sort().at(-1) ?? "";

  const aRenouveler = s.preuves.filter((p) => p.validite.etat === "a-renouveler" || p.validite.etat === "expiree");
  const prochaine = aRenouveler.map((p) => p.validite.finIso).filter(Boolean).sort()[0] ?? "";

  return {
    actions,
    risques: {
      total: s.carto.kpis.total,
      evalues: r.critique + r.eleve + r.modere + r.faible,
      cotationsEnAttente: s.risques.filter((x) => x.pendingAssessmentId).length,
      categories: [...parCategorie.entries()].map(([cle, nombre]) => ({ libelle: libelles.get(cle) ?? cle, nombre })).sort((a, b) => b.nombre - a.nombre || a.libelle.localeCompare(b.libelle)),
      cases,
      repartition: r,
    },
    controles: {
      definis: s.controles.filter((c) => texte(c.status) !== "inactive").length,
      testes: derniers.length,
      efficaces: compte("effective"),
      partiels: compte("partially-effective"),
      inefficaces: compte("ineffective"),
      enRevue: s.tests.filter((t) => texte(t.status) === "submitted").length,
      campagne: campagne ? campagne.split("-").reverse().join("/") : "",
      deficiences: ouvertes.length,
      deficiencesGraves: ouvertes.filter((d) => ["high", "critical"].includes(texte(d.severity))).length,
      gravites: {
        elevee: ouvertes.filter((d) => ["high", "critical"].includes(texte(d.severity))).length,
        moyenne: ouvertes.filter((d) => ["medium", "moderate"].includes(texte(d.severity))).length,
        faible: ouvertes.filter((d) => ["low", "minor"].includes(texte(d.severity))).length,
      },
    },
    preuves: { aRenouveler: aRenouveler.length, prochaineFin: prochaine ? prochaine.split("-").reverse().join("/") : "" },
  };
}
