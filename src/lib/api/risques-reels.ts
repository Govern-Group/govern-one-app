import "server-only";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { niveauDepuisScore } from "@/components/ui";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";
import { ongletsRisques } from "@/mocks/data/risques";
import type { RiskView, UserView } from "@/types/api.gen";
import type {
  CarteThermique,
  Cartographie,
  CategorieRisque,
  CategorieRisqueId,
  Cotation,
  RepartitionCarte,
  TonCase,
  EntiteFiltre,
  FicheRisque,
  ProprietaireRisque,
  Risque,
  RisqueDetaille,
  SyntheseRegistre,
  TonPlan,
} from "@/types/risques";
import type { FilialeId } from "@/types/commun";
import type { DimensionImpact, FormulaireCotation, NiveauMethode } from "@/types/risques-methode";
import { getTRequete } from "@/i18n/serveur";

/*
 * Registre des risques lu dans l'API (`/risks`).
 * Le modèle d'écran vient des maquettes : les champs que l'API ne fournit pas encore
 * (risque résiduel, contrôles, KRI, tendance) prennent une valeur neutre.
 * Les codes d'entité et de catégorie de l'organisation remplacent les identifiants mockés
 * (simples chaînes pour l'écran : filtres et libellés).
 */

type StatutRisque = RiskView["status"];

export const STATUTS_RISQUE: Record<StatutRisque, { libelle: string; ton: TonPlan }> = {
  draft: { libelle: "Brouillon", ton: "neutre" },
  identified: { libelle: "Identifié · à coter", ton: "neutre" },
  assessed: { libelle: "Évalué", ton: "conforme" },
  treating: { libelle: "En traitement", ton: "alerte" },
  accepted: { libelle: "Accepté", ton: "conforme" },
  review: { libelle: "À réexaminer", ton: "alerte" },
  closed: { libelle: "Clos", ton: "neutre" },
};

type CategorieApi = { code: string; label?: string; name?: string; active?: boolean; status?: string };

const SANS_PROPRIETAIRE: ProprietaireRisque = {
  utilisateurId: "aucun",
  initiales: "–",
  nom: "Sans propriétaire",
  fonction: "À désigner",
  libelleFiltre: "Sans propriétaire",
  role: "–",
};

function initiales(nom: string) {
  return (
    nom
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((m) => m[0]!.toUpperCase())
      .join("") || "?"
  );
}

function proprietaireDepuis(u: UserView): ProprietaireRisque {
  return { utilisateurId: u._id, initiales: initiales(u.name), nom: u.name, fonction: u.email, libelleFiltre: u.name, role: "" };
}

const NIVEAU_API: Record<NiveauMethode, Cotation["niveau"]> = { low: "faible", moderate: "modere", high: "eleve", critical: "critique" };

function cotation(probabilite: number | null, impact: number | null, niveau?: NiveauMethode | null): Cotation {
  const p = probabilite ?? 0;
  const i = impact ?? 0;
  const score = p * i;
  // Le niveau vient de la matrice de la méthode (cotation officielle) ; à défaut, du score.
  return { probabilite: p, impact: i, score, niveau: niveau ? NIVEAU_API[niveau] : niveauDepuisScore(score) };
}

type CoupleApi = { likelihood: number; impact: number; level: NiveauMethode };
/** Cotation officielle portée par le risque (absente du type généré). */
export type CotationOfficielle = { id: string; methodKey: string; methodVersion: number; inherent: CoupleApi; residual: CoupleApi; dimension: string; validatedAt: string | null };
const officielle = (r: RiskView) => (r as RiskView & { assessment?: CotationOfficielle | null }).assessment ?? null;

const dateCourte = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("fr-FR") : "");

/** Référentiels de l'organisation, lus une fois par requête. */
const referentiels = cache(async () => {
  const [categoriesBrutes, entites, utilisateurs] = await Promise.all([
    (api("GET /risks/categories") as Promise<unknown>).catch(() => []),
    api("GET /entities").catch(() => []),
    api("GET /users").catch(() => [] as UserView[]),
  ]);
  const liste = (Array.isArray(categoriesBrutes) ? categoriesBrutes : ((categoriesBrutes as { categories?: CategorieApi[] })?.categories ?? [])) as CategorieApi[];
  const categories: CategorieRisque[] = liste.map((c) => ({ id: c.code as CategorieRisqueId, libelle: c.label ?? c.name ?? c.code }));
  const filtreEntites: EntiteFiltre[] = [
    { id: "groupe", libelle: "Toute l’organisation" },
    ...entites.filter((e) => e.status === "active" && e.parentId !== null).map((e) => ({ id: e._id as FilialeId, libelle: e.name })),
  ];
  const proprietaires = utilisateurs.filter((u) => u.status === "active").map(proprietaireDepuis);
  const categoriesActives = liste.filter((c) => c.active !== false && c.status !== "disabled" && c.status !== "inactive").map((c) => ({ id: c.code, libelle: c.label ?? c.name ?? c.code }));
  // Entités où créer un risque : toutes les actives, racine (l'organisation) en premier.
  const entitesCreation = entites
    .filter((e) => e.status === "active")
    .sort((a, b) => a.ancestors.length - b.ancestors.length)
    .map((e) => ({ id: e._id, libelle: e.parentId === null ? `${e.name} (organisation)` : e.name }));
  return { categories, categoriesActives, entites: filtreEntites, entitesCreation, proprietaires, entitesParId: new Map(entites.map((e) => [e._id, e.name])) };
});

export type OptionsCreationRisque = {
  entites: { id: string; libelle: string }[];
  processus: { id: string; libelle: string }[];
  categories: { id: string; libelle: string }[];
  proprietaires: { id: string; libelle: string }[];
};

/** Listes du formulaire « Nouveau risque ». */
export async function getOptionsCreationRisque(): Promise<OptionsCreationRisque> {
  const [ref, processusBruts] = await Promise.all([referentiels(), (api("GET /risks/processes") as Promise<unknown>).catch(() => [])]);
  const processus = (Array.isArray(processusBruts) ? processusBruts : ((processusBruts as { processes?: unknown[] })?.processes ?? [])) as {
    _id?: string;
    id?: string;
    name?: string;
    label?: string;
  }[];
  return {
    entites: ref.entitesCreation,
    processus: processus.map((x) => ({ id: String(x._id ?? x.id ?? ""), libelle: x.name ?? x.label ?? "" })).filter((x) => x.id),
    categories: ref.categoriesActives,
    proprietaires: ref.proprietaires.map((p) => ({ id: p.utilisateurId, libelle: p.nom })),
  };
}

async function versRisque(r: RiskView): Promise<RisqueDetaille> {
  const ref = await referentiels();
  const off = officielle(r);
  const inherent = off ? cotation(off.inherent.likelihood, off.inherent.impact, off.inherent.level) : cotation(r.likelihood, r.impact);
  const residuel = off ? cotation(off.residual.likelihood, off.residual.impact, off.residual.level) : inherent;
  const statut = STATUTS_RISQUE[r.status];
  const risque: Risque = {
    id: r._id,
    reference: r.reference,
    libelle: r.title,
    description: [r.cause, r.event, r.consequence].filter(Boolean).join(" · "),
    categorie: (r.categoryCode ?? "") as CategorieRisqueId,
    categorieLibelle: ref.categories.find((c) => c.id === r.categoryCode)?.libelle ?? r.categoryCode ?? "Non classé",
    proprietaireId: r.ownerId ?? SANS_PROPRIETAIRE.utilisateurId,
    entites: [r.entityId as FilialeId],
    // Cotation officielle (méthode en vigueur) ; sinon la cotation provisoire éventuelle sert de brut et de résiduel.
    inherent,
    residuel,
    tendance: "stable",
    controles: 0,
    controlesEfficaces: 0,
    plan: { libelle: statut.libelle, ton: statut.ton },
    derniereRevue: dateCourte(r.updatedAt),
    prochaineRevue: "",
  };
  const proprietaire = ref.proprietaires.find((p) => p.utilisateurId === r.ownerId) ?? SANS_PROPRIETAIRE;
  return { ...risque, proprietaire };
}

/** Registre complet du périmètre (pages de 200). */
export async function getRisquesReels(): Promise<RisqueDetaille[]> {
  const tous: RiskView[] = [];
  for (let page = 1; page <= 10; page++) {
    const lot = await api("GET /risks", { query: { page, limit: 200 } });
    tous.push(...lot);
    if (lot.length < 200) break;
  }
  return Promise.all(tous.filter((r) => r.status !== "closed").map(versRisque));
}

export async function getRisqueReel(id: string): Promise<RisqueDetaille | null> {
  try {
    return await versRisque(await api("GET /risks/{id}", { params: { id } }));
  } catch (e) {
    if (e instanceof ErreurApi && (e.statut === 404 || e.statut === 400)) return null;
    throw e;
  }
}

export async function getReferentielsReels() {
  const { categories, entites, proprietaires, entitesParId } = await referentiels();
  return { categories, entites, proprietaires, entitesParId, onglets: ongletsRisques.map((o) => ({ ...o, compteur: undefined })) };
}

export async function getSyntheseReelle(): Promise<SyntheseRegistre> {
  await connection(); // horodatage de synchronisation : rendu à la requête
  const resume = await api("GET /risks/summary");
  return {
    totalPrecedent: resume.total,
    seuilCritiques: 0,
    couverture: { taux: "–", variation: "", risquesCouverts: 0 },
    campagne: { libelle: "Aucune campagne", taux: "–", cloture: "", revuesEnCours: resume.byStatus.review ?? 0, echeance: "" },
    synchronisation: "en temps réel (API)",
    session: "",
  };
}

/** Fiche d'un risque de l'API : cotation officielle et historique des cotations ; sections non encore servies laissées vides. */
export async function getFicheReelle(id: string): Promise<FicheRisque | null> {
  const tr = await getTRequete();
  const risque = await getRisqueReel(id);
  if (!risque) return null;
  const ref = await referentiels();
  const [brut, historique, versions] = await Promise.all([
    api("GET /risks/{id}", { params: { id } }),
    (api("GET /risks/{id}/assessments", { params: { id } }) as Promise<HistoriqueCotations>).catch(() => ({ items: [] }) as unknown as HistoriqueCotations),
    (api("GET /risks/{id}/history", { params: { id } }) as Promise<VersionApi[]>).catch(() => [] as VersionApi[]),
  ]);
  const off = officielle(brut);
  const derniere = historique.items.find((c) => c.official) ?? historique.items[0];
  // Libellés des échelons : version de la méthode qui a servi à la cotation officielle.
  const methode = off ? await api("GET /parameter-sets/{key}/versions/{version}", { params: { key: off.methodKey, version: String(off.methodVersion) } }).catch(() => null) : null;
  const echelon = (liste: string, n: number) => {
    const v = (methode?.values as Record<string, { label?: string; definition?: string }[]> | undefined)?.[liste]?.[n - 1];
    return v ? `${v.label} · ${v.definition}` : "";
  };
  const DIMENSION: Record<string, string> = {
    financial: "financière",
    operational: "opérationnelle",
    regulatory: "réglementaire",
    reputational: "réputation",
    human: "humaine",
    continuity: "continuité",
  };
  const NIVEAU_LIBELLE: Record<NiveauMethode, string> = { low: "Faible", moderate: "Modéré", high: "Élevé", critical: "Critique" };
  const ecartNiveaux = off ? ["low", "moderate", "high", "critical"].indexOf(off.inherent.level) - ["low", "moderate", "high", "critical"].indexOf(off.residual.level) : 0;
  const nom = (uid: string | null) => ref.proprietaires.find((p) => p.utilisateurId === uid)?.nom ?? "–";

  return {
    risque,
    entite: ref.entitesParId.get(brut.entityId) ?? "",
    secteur: risque.categorieLibelle,
    titre: risque.libelle,
    inherentTexte: {
      qualification: off ? `Niveau ${NIVEAU_LIBELLE[off.inherent.level]}` : "Non coté",
      probabiliteNote: off ? `${off.inherent.likelihood}/5` : "–",
      probabilite: off ? echelon("likelihood", off.inherent.likelihood) : (brut.cause ?? "Cause non renseignée."),
      impactNote: off ? `${off.inherent.impact}/5` : "–",
      impact: off ? `${echelon("impact", off.inherent.impact)} (dimension ${DIMENSION[off.dimension] ?? off.dimension})` : (brut.consequence ?? "Conséquence non renseignée."),
      argumentaire: [brut.cause, brut.event, brut.consequence].filter(Boolean).join(" → "),
    },
    residuelTexte: {
      qualification: off ? `Niveau ${NIVEAU_LIBELLE[off.residual.level]}` : "Non coté",
      attenuation: off ? (ecartNiveaux > 0 ? `-${ecartNiveaux} niveau${ecartNiveaux > 1 ? "x" : ""}` : "Sans atténuation") : "–",
      impactAffiche: off ? String(off.residual.impact) : "–",
      impactUnite: off ? "/5" : "",
      probabiliteNote: off ? `${off.residual.likelihood}/5` : "–",
      probabilite: off ? echelon("likelihood", off.residual.likelihood) : "Aucun contrôle rattaché pour l’instant.",
      impactNote: off ? `${off.residual.impact}/5` : "–",
      impact: off ? echelon("impact", off.residual.impact) : "",
      argumentaire: derniere?.justification ?? (off ? "Aucune justification saisie." : `Statut : ${STATUTS_RISQUE[brut.status].libelle}.`),
    },
    kris: [],
    plan: { objectif: "Aucun plan de traitement", avancement: 0, dateCible: "", budget: "–", actions: [] },
    controlesDescription: "Contrôles clés atténuant la probabilité ou l'impact du risque.",
    controlesLies: [],
    exigences: [],
    // Cotations et versions du risque, de la plus récente à la plus ancienne.
    journal: [
      ...historique.items.map((c) => ({
        t: new Date(c.createdAt).getTime(),
        horodatage: new Date(c.createdAt).toLocaleString("fr-FR", { timeZone: historique.timezone }),
        ton: (c.status === "refused" ? "error" : c.official ? "secondary" : "outline") as "error" | "secondary" | "outline",
        texte: `Cotation n° ${c.seq} (${c.status === "validated" ? "validée" : c.status === "pending" ? "en attente de validation" : "refusée"}) : résiduel`,
        valeur: `${c.residual.likelihood}×${c.residual.impact} ${NIVEAU_LIBELLE[c.residual.level]}`,
        auteur: nom(c.createdBy),
      })),
      ...versions.map((v) => {
        const statut = typeof v.values?.status === "string" ? STATUTS_RISQUE[v.values.status as StatutRisque]?.libelle : undefined;
        const modifies = Object.keys(v.values ?? {}).filter((k) => !["status", "assessmentId"].includes(k));
        return {
          t: new Date(v.createdAt).getTime(),
          horodatage: new Date(v.createdAt).toLocaleString("fr-FR", { timeZone: historique.timezone }),
          ton: "outline" as const,
          texte: `Version ${v.version} · ${v.change ?? "modification"}${v.change !== "création" && modifies.length ? ` (${modifies.map((k) => CHAMPS_RISQUE[k] ?? k).join(", ")})` : ""}${statut ? " :" : ""}`,
          valeur: statut,
          auteur: nom(v.changedBy),
        };
      }),
    ]
      .sort((a, b) => b.t - a.t)
      .map(({ t: _t, ...e }) => e),
    sceau: "",
    methode: off ? tr("Méthode version {v}", { v: String(off.methodVersion) }) : tr("Non coté"),
  };
}

type VersionApi = { version: number; values?: Record<string, unknown>; change?: string; changedBy: string; createdAt: string };
const CHAMPS_RISQUE: Record<string, string> = {
  title: "intitulé",
  cause: "cause",
  event: "événement",
  consequence: "conséquence",
  categoryCode: "catégorie",
  processId: "processus",
  ownerId: "propriétaire",
};

type HistoriqueCotations = {
  timezone?: string;
  currentAssessmentId: string | null;
  items: {
    id: string;
    seq: number;
    status: "validated" | "pending" | "refused";
    official: boolean;
    inherent: CoupleApi;
    residual: CoupleApi;
    dimension: string;
    justification: string | null;
    createdBy: string;
    createdAt: string;
  }[];
};

type FormulaireApi = {
  riskId: string;
  method: { key: string; version: number; likelihood: unknown; impact: unknown; matrix: NiveauMethode[][]; criteria: Partial<Record<DimensionImpact, string[]>> };
  controls: Record<string, unknown>[];
  proposal: { likelihood?: number; impact?: number; residualLikelihood?: number; residualImpact?: number } | null;
  currentAssessmentId: string | null;
  pendingAssessmentId: string | null;
};

const echelonsApi = (v: unknown) => (Array.isArray(v) ? v.map((e: { label?: string; definition?: string }) => ({ libelle: e.label ?? "", definition: e.definition ?? "" })) : []);

/** Formulaire de cotation : méthode en vigueur, contrôles liés, proposition de résiduel. */
export async function getFormulaireCotation(id: string): Promise<FormulaireCotation> {
  try {
    const [f, risque, entites] = await Promise.all([
      api("GET /risks/{id}/assessments/form", { params: { id } }) as Promise<FormulaireApi>,
      api("GET /risks/{id}", { params: { id } }),
      api("GET /entities"),
    ]);
    const p = f.proposal;
    const texte = (v: unknown) => (typeof v === "string" ? v : "");
    return {
      disponible: true,
      riskId: f.riskId,
      methode: {
        cle: f.method.key,
        version: f.method.version,
        probabilite: echelonsApi(f.method.likelihood),
        impact: echelonsApi(f.method.impact),
        matrice: f.method.matrix,
        criteres: f.method.criteria ?? {},
      },
      controles: (f.controls ?? []).map((c, i) => ({
        id: texte(c._id ?? c.id) || String(i),
        libelle: texte(c.title ?? c.name ?? c.label ?? c.reference) || "Contrôle",
        etat: texte(c.status ?? c.state ?? c.effectiveness),
      })),
      proposition:
        p && (p.residualLikelihood ?? p.likelihood) && (p.residualImpact ?? p.impact) ? { probabilite: (p.residualLikelihood ?? p.likelihood)!, impact: (p.residualImpact ?? p.impact)! } : null,
      cotationCourante: f.currentAssessmentId,
      cotationEnAttente: f.pendingAssessmentId,
      devise: entites.find((e) => e._id === risque.entityId)?.currency ?? "XOF",
    };
  } catch (e) {
    unstable_rethrow(e);
    if (e instanceof ErreurApi && e.code === "METHODE_NON_ACTIVE")
      return { disponible: false, motif: "Aucune méthode d’évaluation n’est en vigueur pour l’entité de ce risque : faites approuver la méthode (onglet Méthode d’évaluation)." };
    if (e instanceof ErreurApi && e.statut === 403) return { disponible: false, motif: "Vous n’avez pas le droit de coter ce risque." };
    return { disponible: false, motif: libelleErreur(e) };
  }
}

type CaseApi = { likelihood: number; impact: number; level: NiveauMethode; label: string; count: number };
type HeatmapApi = {
  total: number;
  counters: { unassessed: number; toMigrate: number; drafts: number };
  maps: { method: { key: string; version: number; entityId: string }; likelihood: string[]; impact: string[]; assessed: number; inherent: CaseApi[]; residual: CaseApi[] }[];
  notice: string | null;
  fingerprint: string;
};
type AppetitApi = { version: number | null; covered: number; total: number };

const TON_CASE: Record<NiveauMethode, [TonCase, TonCase]> = {
  low: ["gris-clair", "gris"],
  moderate: ["vert", "vert-fort"],
  high: ["rose", "alerte"],
  critical: ["critique-contour", "critique"],
};
const CLE_NIVEAU: Record<NiveauMethode, keyof RepartitionCarte> = { low: "faible", moderate: "modere", high: "eleve", critical: "critique" };

function carte(cases: CaseApi[]): CarteThermique {
  const lignes = [5, 4, 3, 2, 1].map((p) =>
    [1, 2, 3, 4, 5].map((i) => {
      const c = cases.find((x) => x.likelihood === p && x.impact === i);
      return { nombre: c?.count ?? 0, ton: c ? TON_CASE[c.level][c.count > 0 ? 1 : 0] : ("blanc" as TonCase) };
    }),
  );
  const repartition: RepartitionCarte = { critique: 0, eleve: 0, modere: 0, faible: 0 };
  for (const c of cases) repartition[CLE_NIVEAU[c.level]] += c.count;
  return { lignes, repartition };
}

const pourcentage = (n: number, d: number) => (d ? `${((n / d) * 100).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %` : "–");

/** Cartographie inhérente / résiduelle de la méthode en vigueur (`GET /risks/heatmap`). */
export async function getCartographieReelle(): Promise<Cartographie> {
  const tr = await getTRequete();
  const [h, appetit, ref] = await Promise.all([api("GET /risks/heatmap") as Promise<HeatmapApi>, (api("GET /risks/appetite") as Promise<AppetitApi>).catch(() => null), referentiels()]);
  const m = h.maps[0];
  const vide: CaseApi[] = [];
  const inherent = carte(m?.inherent ?? vide);
  const residuel = carte(m?.residual ?? vide);
  residuel.ecarts = {
    critique: residuel.repartition.critique - inherent.repartition.critique,
    eleve: residuel.repartition.eleve - inherent.repartition.eleve,
    modere: residuel.repartition.modere - inherent.repartition.modere,
    faible: residuel.repartition.faible - inherent.repartition.faible,
  };
  const somme = (cases: CaseApi[]) => cases.reduce((s, c) => s + c.likelihood * c.impact * c.count, 0);
  const brut = somme(m?.inherent ?? vide);
  const net = somme(m?.residual ?? vide);
  // Case sélectionnée par défaut : la case résiduelle occupée de plus haut niveau.
  const rang: Record<NiveauMethode, number> = { low: 0, moderate: 1, high: 2, critical: 3 };
  const occupee = [...(m?.residual ?? vide)].filter((c) => c.count > 0).sort((a, b) => rang[b.level] - rang[a.level] || b.likelihood * b.impact - a.likelihood * a.impact)[0];
  const niveauxCases = [1, 2, 3, 4, 5].map((p) => [1, 2, 3, 4, 5].map((i) => m?.residual.find((c) => c.likelihood === p && c.impact === i)?.label ?? "–"));
  const evalues = m?.assessed ?? 0;

  return {
    referentiel: m ? `Méthode d’évaluation, version ${m.method.version}` : "Aucune méthode en vigueur",
    periode: "En temps réel",
    perimetre: (m && ref.entitesParId.get(m.method.entityId)) ?? "Toute l’organisation",
    categorie: "Toutes les catégories",
    seuilAppetence: 25,
    kpis: {
      inherentsCritiques: inherent.repartition.critique,
      total: h.total,
      partCritiques: pourcentage(inherent.repartition.critique, evalues),
      residuelsCritiques: residuel.repartition.critique,
      attenuationCritiques: inherent.repartition.critique ? pourcentage(residuel.repartition.critique - inherent.repartition.critique, inherent.repartition.critique) : "–",
      efficaciteControles: "–",
      controlesEvalues: 0,
      depassements: 0,
    },
    attenuationBrute: brut ? pourcentage(net - brut, brut) : "–",
    inherent,
    residuel,
    selection: occupee ? { probabilite: occupee.likelihood, impact: occupee.impact } : { probabilite: 3, impact: 3 },
    methodologie:
      h.notice ??
      (m ? tr("{n} risque(s) évalué(s) selon la méthode version {v}", { n: evalues, v: String(m.method.version) }) : tr("Faites approuver une méthode d’évaluation pour produire la cartographie.")),
    horodatage: tr("Empreinte {e}", { e: h.fingerprint.slice(0, 16) }),
    niveauxCases,
    axes: m ? { probabilite: m.likelihood, impact: m.impact } : undefined,
    appetence: appetit
      ? {
          libelle: appetit.covered
            ? tr("Appétit au risque : {c}/{t} catégories avec seuil", { c: appetit.covered, t: appetit.total })
            : tr("Appétit au risque : aucun seuil défini ({t} catégories)", { t: appetit.total }),
          actif: appetit.covered > 0,
        }
      : { libelle: "Appétit au risque non lu", actif: false },
    compteurs: { nonEvalues: h.counters.unassessed, aMigrer: h.counters.toMigrate, brouillons: h.counters.drafts },
    methodeCarte: m ? { cle: m.method.key, version: m.method.version } : undefined,
    niveauxResiduels: [5, 4, 3, 2, 1].map((p) => [1, 2, 3, 4, 5].map((i) => CLE_NIVEAU[m?.residual.find((c) => c.likelihood === p && c.impact === i)?.level ?? "low"])),
  };
}
