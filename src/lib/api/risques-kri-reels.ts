import "server-only";
import { api } from "@/lib/server/backend";
import type { UserView } from "@/types/api.gen";
import type { ProprietaireRisque } from "@/types/risques";
import type { FrequenceKri, KriApi, KriDetaille, StatutKri, TableauKri } from "@/types/risques-kri";
import { getReferentielsReels, getRisquesReels } from "./risques-reels";

/*
 * Indicateurs clés de risque de l'API (`GET /kris`, `GET /kris/{id}/measures`).
 * Lecture tolérante : les réponses de ces routes ne sont pas typées dans l'OpenAPI.
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown): number | null => (typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" && !Number.isNaN(Number(v)) ? Number(v) : null);
const dateFr = (v: unknown) => (typeof v === "string" && v ? new Date(v).toLocaleDateString("fr-FR") : "");
const liste = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[]; points?: unknown[] } | null)?.items ?? (v as { points?: unknown[] } | null)?.points ?? [])) as Brut[];

const STATUT: Record<string, StatutKri> = { green: "normal", orange: "vigilance", red: "alerte", "not-measured": "non-mesure" };
const ORDRE: Record<StatutKri, number> = { alerte: 0, "non-mesure": 1, vigilance: 2, normal: 3 };

const FREQUENCE: Record<string, FrequenceKri> = { daily: "Quotidienne", weekly: "Hebdomadaire", monthly: "Mensuelle", quarterly: "Trimestrielle" };
const FREQUENCE_LONGUE: Record<string, string> = { semiannual: "Semestrielle", annual: "Annuelle" };

const UNITE: Record<string, string> = { percent: "%", days: "j", ratio: "", number: "" };

function unite(u: unknown): string {
  const o = (u ?? {}) as { kind?: string; currency?: string };
  if (o.kind === "amount") return o.currency ?? "";
  return UNITE[o.kind ?? ""] ?? "";
}

/** Seuils en vigueur : `thresholds`, `currentThresholds` ou `thresholdVersion.values`. */
function seuils(k: Brut): { orange: number; rouge: number; version: number | null } {
  const candidats = [k.thresholds, k.currentThresholds, (k.thresholdVersion as Brut | undefined)?.values, (k.activeThresholds as Brut | undefined)?.values, k.activeThresholds] as (Brut | undefined)[];
  const s = candidats.find((c) => c && (c.orange !== undefined || c.red !== undefined)) ?? {};
  const version = num(k.thresholdsVersion ?? (k.thresholdVersion as Brut | undefined)?.version ?? (k.thresholds as Brut | undefined)?.version);
  return { orange: num(s.orange) ?? 0, rouge: num(s.red) ?? 0, version };
}

function versKri(
  k: Brut,
  mesuresBrutes: Brut[],
  ctx: {
    nom: (id: string) => ProprietaireRisque;
    risque: (id: string) => { libelle: string; reference: string; categorie: string; categorieLibelle: string; entite: string } | undefined;
    entite: (id: string) => string;
  },
): KriDetaille {
  const id = texte(k._id ?? k.id);
  const s = seuils(k);
  const riskIds = Array.isArray(k.riskIds) ? (k.riskIds as string[]) : [];
  const risque = riskIds[0] ? ctx.risque(riskIds[0]) : undefined;
  // Mesures de la plus récente à la plus ancienne ; on garde la dernière version de chaque période.
  const mesures: KriApi["mesures"] = mesuresBrutes
    .map((m) => ({
      id: texte(m._id ?? m.id),
      periode: texte(m.period),
      valeur: num(m.value),
      statut: STATUT[texte(m.status)] ?? "non-mesure",
      commentaire: texte(m.comment) || null,
      saisiePar: ctx.nom(texte(m.capturedBy ?? m.createdBy ?? m.enteredBy)).nom,
      version: num(m.version) ?? 1,
    }))
    .sort((a, b) => b.periode.localeCompare(a.periode));
  const mesurees = mesures
    .filter((m) => m.valeur !== null)
    .slice(0, 6)
    .reverse();
  const derniere = mesures[0];
  const valeur = mesurees.at(-1)?.valeur ?? 0;
  const precedente = mesurees.at(-2)?.valeur;
  const frequence = texte(k.frequency);
  const statutKri = derniere ? derniere.statut : "non-mesure";
  const plage = k.range as { min?: number; max?: number } | null | undefined;
  return {
    code: texte(k.code ?? k.reference) || `KRI-${id.slice(-4).toUpperCase()}`,
    libelle: texte(k.name) || "Indicateur",
    risqueId: riskIds[0] ?? "",
    categorie: (risque?.categorie ?? "") as KriDetaille["categorie"],
    proprietaireId: texte(k.ownerId),
    entite: texte(k.entityId) as KriDetaille["entite"],
    frequence: (FREQUENCE[frequence] ?? FREQUENCE_LONGUE[frequence] ?? frequence) as FrequenceKri,
    unite: unite(k.unit),
    sens: texte(k.direction) === "lower-worse" ? "baisse" : "hausse",
    seuilVigilance: s.orange,
    seuilAlerte: s.rouge,
    historique: mesurees.map((m) => m.valeur as number),
    source: texte(k.source) || "Saisie manuelle",
    collecte: "Manuelle",
    derniereMesure: derniere ? dateFr(derniere.periode) : "Aucune mesure",
    // En retard seulement si l’API a constaté une période échue sans mesure (point « not-measured »).
    aTemps: derniere ? derniere.statut !== "non-mesure" : true,
    commentaire: texte(k.formula) || undefined,
    statut: statutKri,
    valeur,
    variation: precedente ? Math.round(((valeur - precedente) / precedente) * 1000) / 10 : 0,
    proprietaire: ctx.nom(texte(k.ownerId)),
    risqueLibelle: risque?.libelle ?? "",
    risqueReference: risque?.reference,
    categorieLibelle: risque?.categorieLibelle ?? "",
    entiteLibelle: ctx.entite(texte(k.entityId)),
    api: {
      id,
      etat: texte(k.status) || "draft",
      versionSeuils: s.version,
      periodes: mesurees.map((m) => dateFr(m.periode)),
      mesures,
      prochainePeriode: texte(k.nextPeriod ?? k.nextDue ?? (k.nextDeadline as Brut | undefined)?.period).slice(0, 10) || null,
      plage: plage && (plage.min !== undefined || plage.max !== undefined) ? plage : null,
      valeurs: { name: texte(k.name), formula: texte(k.formula), source: texte(k.source), ownerId: texte(k.ownerId) },
    },
  };
}

export async function getTableauKriReel(): Promise<TableauKri> {
  const [brut, risques, utilisateurs, referentiels, alertesBrutes] = await Promise.all([
    api("GET /kris") as Promise<unknown>,
    getRisquesReels(),
    api("GET /users").catch(() => [] as UserView[]),
    getReferentielsReels(),
    // Alertes du périmètre (Orange, Rouge, Non mesuré) : source de vérité des compteurs.
    (api("GET /kris/alerts") as Promise<unknown>).then(liste).catch(() => null),
  ]);
  const kris = liste(brut).filter((k) => texte(k.status) !== "archived");
  const mesures = await Promise.all(kris.map((k) => (api("GET /kris/{id}/measures", { params: { id: texte(k._id ?? k.id) } }) as Promise<unknown>).then(liste).catch(() => [] as Brut[])));
  // Un KRI Brouillon n'a pas encore de seuils en vigueur (`thresholds: null`) : on montre la version proposée.
  const proposes = await Promise.all(
    kris.map((k) =>
      k.thresholds
        ? null
        : texte(k.status) === "active"
          ? (api("GET /kris/{id}", { params: { id: texte(k._id ?? k.id) } }) as Promise<unknown>)
              .then((d) => {
                const x = (d ?? {}) as Brut;
                const s = (x.thresholds ?? x.currentThresholds ?? null) as Brut | null;
                return s ? { values: s, version: Number(x.thresholdsVersion ?? s.version ?? 0) } : null;
              })
              .catch(() => null)
          : api("GET /parameter-sets/{key}/versions", { params: { key: `kri-thresholds.${texte(k._id ?? k.id)}` } })
              .then((v) => [...v].sort((a, b) => b.version - a.version)[0] ?? null)
              .catch(() => null),
    ),
  );
  kris.forEach((k, i) => {
    const p = proposes[i];
    if (p) Object.assign(k, { thresholds: p.values, thresholdsVersion: p.version });
  });
  const nom = (id: string): ProprietaireRisque => {
    const connu = referentiels.proprietaires.find((p) => p.utilisateurId === id);
    if (connu) return connu;
    const u = utilisateurs.find((x) => x._id === id);
    const n = u?.name ?? "–";
    const initiales = n
      .split(/\s+/)
      .map((m) => m[0] ?? "")
      .join("")
      .slice(0, 2)
      .toUpperCase();
    return { utilisateurId: id, initiales, nom: n, fonction: "", libelleFiltre: n } as ProprietaireRisque;
  };
  const risque = (id: string) => {
    const r = risques.find((x) => x.id === id);
    return r ? { libelle: r.libelle, reference: r.reference ?? r.id, categorie: r.categorie, categorieLibelle: r.categorieLibelle, entite: r.entites[0] } : undefined;
  };
  const entite = (id: string) => referentiels.entitesParId.get(id) ?? "";
  const detailles = kris.map((k, i) => versKri(k, mesures[i], { nom, risque, entite })).sort((a, b) => ORDRE[a.statut] - ORDRE[b.statut] || a.code.localeCompare(b.code));
  const aTemps = detailles.filter((k) => k.aTemps).length;
  const niveauAlerte = (a: Brut) => texte(a.level ?? a.status ?? a.color ?? a.state).toLowerCase();
  const compteAlertes = (...valeurs: string[]) => alertesBrutes?.filter((a) => valeurs.includes(niveauAlerte(a))).length ?? 0;
  return {
    kris: detailles,
    responsables: utilisateurs.filter((u) => u.status === "active").map((u) => ({ value: u._id, label: u.name })),
    periodes: [],
    synthese: {
      total: detailles.length,
      automatiques: 0,
      alertes: alertesBrutes ? compteAlertes("red", "rouge") : detailles.filter((k) => k.statut === "alerte").length,
      vigilances: alertesBrutes ? compteAlertes("orange", "amber") : detailles.filter((k) => k.statut === "vigilance").length,
      nonMesures: alertesBrutes
        ? compteAlertes("unmeasured", "not-measured", "missing", "non-mesure") + detailles.filter((k) => k.api?.etat === "draft").length
        : detailles.filter((k) => k.statut === "non-mesure").length,
      aTemps,
      tauxCollecte: detailles.length ? Math.round((aTemps / detailles.length) * 100) : 0,
    },
  };
}

/** Choix de la modale « Nouvel indicateur » : risques du registre et responsables actifs. */
export async function getChoixNouveauKri() {
  const [risques, utilisateurs] = await Promise.all([getRisquesReels(), api("GET /users").catch(() => [] as UserView[])]);
  return {
    risques: risques.map((r) => ({ id: r.id, libelle: `${r.reference ?? r.id} · ${r.libelle}`, entityId: r.entites[0] })),
    responsables: utilisateurs.filter((u) => u.status === "active").map((u) => ({ id: u._id, nom: u.name })),
  };
}

/** Version des seuils d’un KRI (`kri-thresholds.<id>`), pour l’onglet Seuils de sa page. */
export type VersionSeuilsKri = {
  version: number;
  orange: number | null;
  rouge: number | null;
  statut: "draft" | "awaiting-approval" | "scheduled" | "active" | "superseded" | "rejected";
  effet: string;
  auteur: string;
  approbateurs: string;
  le: string;
  motifRefus: string;
};

/** Versions des seuils d’un KRI, de la plus récente à la plus ancienne (liste vide si la lecture est refusée). */
export async function getVersionsSeuilsKri(id: string): Promise<VersionSeuilsKri[]> {
  const [versions, utilisateurs] = await Promise.all([
    api("GET /parameter-sets/{key}/versions", { params: { key: `kri-thresholds.${id}` } }).catch(() => []),
    api("GET /users").catch(() => [] as UserView[]),
  ]);
  const nom = (u: string) => utilisateurs.find((x) => x._id === u)?.name ?? "–";
  return [...versions]
    .sort((a, b) => b.version - a.version)
    .map((v) => ({
      version: v.version,
      orange: num(v.values.orange),
      rouge: num(v.values.red),
      statut: v.status,
      effet: v.effectiveFrom ? dateFr(v.effectiveFrom) : "",
      auteur: nom(v.authorId),
      approbateurs: v.approvals.map((a) => nom(a.by)).join(", "),
      le: dateFr(v.approvedAt ?? v.createdAt),
      motifRefus: v.rejectionReason ?? "",
    }));
}
