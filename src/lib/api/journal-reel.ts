import "server-only";
import { api } from "@/lib/server/backend";
import type { AuditLogView, UserView } from "@/types/api.gen";

/*
 * Journal d’audit de l’organisation (`GET /audit-logs`) : entrées chaînées, de la plus récente à la plus ancienne.
 * L’API ne filtre pas : elle pagine seulement (`limit`, `beforeSeq`). Le journal est donc lu en entier (plafonné),
 * puis filtré et paginé dans l’interface.
 */

export const TAILLE_PAGE_JOURNAL = 100;
/** Au-delà, seules les entrées les plus récentes sont affichées (l’export CSV reste complet jusqu’à 10 000). */
export const MAX_ENTREES_JOURNAL = 5000;

export type EntreeJournal = {
  seq: number;
  /** Horodatage ISO (UTC). */
  date: string;
  acteur: string;
  acteurType: "user" | "system" | "platform" | "autre";
  action: string;
  objet: string | null;
  reference: string | null;
  refuse: boolean;
  motif: string | null;
  ip: string | null;
  requete: string | null;
  empreinte: string;
  precedente: string;
};

export type PageJournal = {
  entrees: EntreeJournal[];
  /** `beforeSeq` de la page suivante ; `null` quand le début du journal est atteint. */
  suivant: number | null;
};

const texte = (v: unknown) => (typeof v === "string" && v ? v : null);

function versEntree(e: AuditLogView, nom: (id: string) => string | null): EntreeJournal {
  const acteur = e.actor ?? {};
  const type = acteur.type === "user" || acteur.type === "system" || acteur.type === "platform" ? acteur.type : "autre";
  const idUtilisateur = texte(acteur.userId);
  const cible = e.target ?? {};
  return {
    seq: e.seq,
    date: e.at,
    acteur: idUtilisateur ? (nom(idUtilisateur) ?? idUtilisateur) : type === "system" ? "Système" : type === "platform" ? "Équipe Govern One" : "–",
    acteurType: type,
    action: e.action || "–",
    objet: texte(cible.type),
    reference: texte(cible.reference) ?? texte(cible.id),
    refuse: e.outcome === "denied",
    motif: e.reason ?? null,
    ip: e.sourceIp ? e.sourceIp.replace(/^::ffff:/, "") : null,
    requete: e.requestId ?? null,
    empreinte: e.hash,
    precedente: e.prevHash,
  };
}

/** Noms des comptes de l’organisation, pour afficher l’auteur de chaque entrée. */
async function nomsUtilisateurs() {
  const utilisateurs = await api("GET /users").catch(() => [] as UserView[]);
  return new Map(utilisateurs.map((u) => [u._id, u.name]));
}

async function lirePage(avant: number | undefined, noms: Map<string, string>): Promise<PageJournal> {
  const lot = await api("GET /audit-logs", { query: { limit: TAILLE_PAGE_JOURNAL, ...(avant ? { beforeSeq: avant } : {}) } });
  const entrees = (Array.isArray(lot) ? lot : []).map((e) => versEntree(e, (id) => noms.get(id) ?? null));
  const plusPetit = entrees.length ? Math.min(...entrees.map((e) => e.seq)) : 0;
  return { entrees, suivant: entrees.length >= TAILLE_PAGE_JOURNAL && plusPetit > 1 ? plusPetit : null };
}

/** Journal complet, de la plus récente à la plus ancienne, jusqu’à `MAX_ENTREES_JOURNAL` entrées. */
export async function getJournalComplet(): Promise<{ entrees: EntreeJournal[]; tronque: boolean }> {
  const noms = await nomsUtilisateurs();
  const entrees: EntreeJournal[] = [];
  let avant: number | undefined;
  while (entrees.length < MAX_ENTREES_JOURNAL) {
    const page = await lirePage(avant, noms);
    entrees.push(...page.entrees);
    if (!page.suivant) return { entrees, tronque: false };
    avant = page.suivant;
  }
  return { entrees, tronque: true };
}

/** Nombre d’entrées parcourues au plus pour retrouver l’activité d’une personne (l’API ne filtre pas). */
const MAX_PARCOURUES_ACTIVITE = 500;

/**
 * Dernières entrées du journal faites par une personne, ou qui la visent (changement de rôle, MFA…).
 * Lit les pages les plus récentes jusqu’à en trouver `nombre`, sans dépasser `MAX_PARCOURUES_ACTIVITE`.
 */
export async function getActiviteUtilisateur(userId: string, nombre = 12): Promise<{ entrees: EntreeJournal[]; partiel: boolean }> {
  const noms = await nomsUtilisateurs();
  const trouvees: EntreeJournal[] = [];
  let avant: number | undefined;
  let parcourues = 0;
  while (trouvees.length < nombre && parcourues < MAX_PARCOURUES_ACTIVITE) {
    const lot = await api("GET /audit-logs", { query: { limit: TAILLE_PAGE_JOURNAL, ...(avant ? { beforeSeq: avant } : {}) } });
    const brutes = Array.isArray(lot) ? lot : [];
    parcourues += brutes.length;
    for (const e of brutes) {
      if (e.actor?.userId === userId || (e.target?.type === "user" && e.target?.id === userId)) trouvees.push(versEntree(e, (id) => noms.get(id) ?? null));
    }
    const plusPetit = brutes.length ? Math.min(...brutes.map((e) => e.seq)) : 0;
    if (brutes.length < TAILLE_PAGE_JOURNAL || plusPetit <= 1) return { entrees: trouvees.slice(0, nombre), partiel: false };
    avant = plusPetit;
  }
  return { entrees: trouvees.slice(0, nombre), partiel: trouvees.length < nombre };
}
