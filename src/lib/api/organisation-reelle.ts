import "server-only";
import { connection } from "next/server";
import { api } from "@/lib/server/backend";
import type { EntityView } from "@/types/api.gen";
import { MODULES } from "./offre-reelle";

/*
 * Réglages de l’organisation hors sécurité de base : accès exceptionnels du support (`/access-requests`),
 * IA (`/ai`), sous-traitants de la plateforme (`/subprocessors`), sortie du service (`/exit`), langue.
 * Chaque lecture est indépendante : un droit manquant masque seulement son bloc (`null`).
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");
const liste = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[] } | null)?.items ?? [])) as Brut[];
const dateHeure = (v: unknown) => (texte(v) ? new Date(texte(v)).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : "");
const jour = (v: unknown) => (texte(v) ? new Date(texte(v)).toLocaleDateString("fr-FR") : "");
const lire = <T>(p: Promise<unknown>, f: (v: unknown) => T) => p.then(f).catch(() => null);

export type AccesExceptionnel = {
  id: string;
  statut: string;
  demandeur: string;
  motif: string;
  perimetre: string;
  /** Référence du ticket de support. */
  ticket: string;
  /** Lecture seule (par défaut) ou écriture. */
  ecriture: boolean;
  /** Justification exigée pour un accès en écriture. */
  justificationEcriture: string;
  /** Modules demandés, en libellés. */
  modules: string[];
  /** Entités ouvertes, en noms ; vide = toute l’organisation. */
  entites: string[];
  duree: string;
  demandeLe: string;
  expire: string;
  debut: string;
  fin: string;
  decision: string;
};

export type ReglagesIa = {
  active: boolean;
  fournisseur: string;
  region: string;
  retention: string;
  fonctions: string[];
  entrainement: string;
  politique: { version: number; texte: string; publieeLe: string } | null;
  fournisseurs: { cle: string; libelle: string; regions: string[] }[];
  retentions: string[];
  fonctionsDisponibles: string[];
};

export type SousTraitant = {
  id: string;
  nom: string;
  role: string;
  pays: string;
  donnees: string;
  version: string;
  preavis: { version: string; resume: string; effet: string; reponse: string } | null;
};

export type SortieService = { statut: string; finGrace: string; exportId: string; accuse: boolean; detail: string } | null;

export type ReglagesOrganisation = {
  acces: AccesExceptionnel[] | null;
  ia: ReglagesIa | null;
  sousTraitants: SousTraitant[] | null;
  sortie: SortieService | undefined;
  langue: { organisation: string; moi: string; heritee: boolean } | null;
};

const STATUT_ACCES: Record<string, string> = {
  pending: "En attente",
  requested: "En attente",
  approved: "Approuvé",
  active: "En cours",
  open: "En cours",
  denied: "Refusé",
  revoked: "Révoqué",
  expired: "Expiré",
  closed: "Clos",
};

/** Durée lisible : `durationMinutes` (API), à défaut les anciennes formes en heures. */
function dureeAcces(a: Brut) {
  const minutes = typeof a.durationMinutes === "number" ? a.durationMinutes : typeof a.durationHours === "number" ? a.durationHours * 60 : null;
  if (minutes === null) return texte(a.duration);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h && m ? `${h} h ${String(m).padStart(2, "0")}` : h ? `${h} h` : `${m} min`;
}

const libelleModule = (cle: string) => MODULES.find((m) => m.cle === cle)?.libelle ?? cle;

function versAcces(a: Brut, nomsEntites: Map<string, string>): AccesExceptionnel {
  const statut = texte(a.status);
  const modules = (Array.isArray(a.modules) ? a.modules : []).map(texte).filter(Boolean);
  const entites = (Array.isArray(a.entityIds) ? a.entityIds : []).map(texte).filter(Boolean);
  const justification = a.writeJustification;
  return {
    id: texte(a.id ?? a._id),
    statut,
    demandeur: texte(a.requesterName ?? (a.requester as Brut | undefined)?.name ?? a.requestedBy ?? a.agent) || "Support Govern One",
    motif: texte(a.reason ?? a.justification),
    perimetre: texte(a.scope ?? a.perimeter),
    ticket: texte(a.ticket),
    ecriture: a.mode === "write",
    justificationEcriture: typeof justification === "string" ? justification : texte((justification as Brut | null)?.text ?? (justification as Brut | null)?.reason),
    modules: modules.map(libelleModule),
    entites: entites.map((id) => nomsEntites.get(id) ?? id),
    duree: dureeAcces(a),
    demandeLe: dateHeure(a.createdAt ?? a.requestedAt),
    expire: dateHeure(a.expiresAt),
    debut: dateHeure(a.startsAt ?? a.openedAt ?? a.approvedAt),
    fin: dateHeure(a.endsAt ?? a.closesAt),
    decision: texte(a.decisionReason ?? a.denyReason),
  };
}

/** Demandes d’accès du support, avec le nom des entités ouvertes (lues seulement si une demande en cible). */
async function lireAcces(): Promise<AccesExceptionnel[]> {
  const demandes = liste(await api("GET /access-requests"));
  const avecEntites = demandes.some((d) => Array.isArray(d.entityIds) && d.entityIds.length > 0);
  const entites = avecEntites ? await api("GET /entities").catch(() => [] as EntityView[]) : [];
  const noms = new Map(entites.map((e) => [e._id, e.name]));
  return demandes.map((d) => versAcces(d, noms));
}
export const libelleStatutAcces = (s: string) => STATUT_ACCES[s] ?? s;

function versIa(reglages: unknown, politique: unknown): ReglagesIa {
  const r = (reglages ?? {}) as Brut;
  // La politique en vigueur vient de `/ai/policy` (chaîne vide si aucune) ou de `currentPolicy`.
  const p = ((politique && typeof politique === "object" ? politique : null) ?? r.currentPolicy ?? null) as Brut | null;
  const fournisseur = (r.provider && typeof r.provider === "object" ? r.provider : {}) as Brut;
  const fournisseurs = liste(r.providers ?? r.approvedProviders).map((f) => ({
    cle: texte(f.key ?? f.id),
    libelle: texte(f.name ?? f.label ?? f.key),
    regions: (Array.isArray(f.regions) ? f.regions : []).map(texte),
  }));
  return {
    active: r.enabled === true || r.status === "enabled",
    fournisseur: texte(r.providerKey ?? fournisseur.key ?? r.provider),
    region: texte(r.region ?? fournisseur.region),
    retention: texte(r.retention ?? fournisseur.retention),
    fonctions: (Array.isArray(r.functions) ? r.functions : []).map(texte),
    entrainement:
      r.trainingForbidden === false || r.trainingAllowed === true
        ? "Levée de l’interdiction approuvée"
        : r.trainingCommitment
          ? "Engagement de levée approuvé par l’organisation, en attente de Govern One"
          : "Entraînement des modèles interdit",
    politique: p ? { version: Number(p.version) || 0, texte: texte(p.text ?? p.content ?? p.summary), publieeLe: jour(p.publishedAt ?? p.effectiveFrom) } : null,
    fournisseurs,
    retentions: (Array.isArray(r.retentionOptions) ? r.retentionOptions : ["none", "30d"]).map(texte),
    fonctionsDisponibles: (Array.isArray(r.availableFunctions) ? r.availableFunctions : []).map(texte),
  };
}

function versSousTraitants(v: unknown): SousTraitant[] {
  return liste(v).map((s) => {
    const p = (s.pendingChange ?? s.notice ?? s.pending ?? null) as Brut | null;
    return {
      id: texte(s.id ?? s._id),
      nom: texte(s.name),
      role: texte(s.purpose ?? s.role ?? s.service),
      pays: texte(s.country ?? s.location ?? (Array.isArray(s.countries) ? (s.countries as string[]).join(", ") : "")),
      donnees: texte(s.dataCategories ?? s.data ?? (Array.isArray(s.categories) ? (s.categories as string[]).join(", ") : "")),
      version: texte(s.version ?? s.currentVersion),
      preavis: p
        ? { version: texte(p.version ?? p.v), resume: texte(p.summary ?? p.description ?? p.change), effet: jour(p.effectiveFrom ?? p.effectiveAt), reponse: texte(p.response ?? p.myResponse) }
        : null,
    };
  });
}

export async function getReglagesOrganisation(): Promise<ReglagesOrganisation> {
  await connection();
  const [acces, ia, politique, sousTraitants, sortie, langueMoi] = await Promise.all([
    lireAcces().catch(() => null),
    (api("GET /ai") as Promise<unknown>).catch(() => undefined),
    (api("GET /ai/policy") as Promise<unknown>).catch(() => null),
    lire(api("GET /subprocessors") as Promise<unknown>, versSousTraitants),
    (api("GET /exit") as Promise<unknown>).catch((e: unknown) => ((e as { statut?: number }).statut === 404 ? null : undefined)),
    (api("GET /preferences/language") as Promise<unknown>).catch(() => null),
  ]);
  const s = (sortie ?? null) as Brut | null;
  const l = (langueMoi ?? null) as Brut | null;
  return {
    acces,
    ia: ia === undefined ? null : versIa(ia, politique),
    sousTraitants,
    sortie:
      sortie === undefined
        ? undefined
        : s && Object.keys(s).length
          ? {
              statut: texte(s.status),
              finGrace: jour(s.graceEndsAt ?? s.gracePeriodEnd ?? s.endsAt),
              exportId: texte(s.exportId ?? (s.export as Brut | undefined)?.id),
              accuse: Boolean(s.acknowledgedAt ?? s.acknowledged),
              detail: texte(s.message ?? s.reason),
            }
          : null,
    langue: l ? { organisation: texte(l.organizationDefault ?? l.organizationLanguage) || "fr", moi: texte(l.language) || "fr", heritee: l.inherited === true } : null,
  };
}
