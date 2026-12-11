import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { api } from "@/lib/server/backend";
import type { UserView } from "@/types/api.gen";
import { getOptionsCreationRisque, getRisquesReels } from "./risques-reels";

/*
 * Campagnes de revue des risques (`/risk-campaigns`, E04).
 * Lecture tolérante : les réponses de ces routes ne sont pas typées dans l'OpenAPI.
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown): number | null => (typeof v === "number" ? v : null);
const dateFr = (v: unknown) => (typeof v === "string" && v ? new Date(v).toLocaleDateString("fr-FR") : "");
const liste = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[] } | null)?.items ?? [])) as Brut[];

export type ElementRevue = {
  id: string;
  riskId: string;
  risque: string;
  proprietaire: string;
  proprietaireId: string;
  /** pending, reconfirmed, reassessed, not-reviewed… */
  statut: string;
  commentaire: string | null;
  revuLe: string;
};

export type CampagneReelle = {
  id: string;
  nom: string;
  /** draft, active, closed, cancelled. */
  statut: string;
  debut: string;
  fin: string;
  /** Dates brutes (AAAA-MM-JJ) pour la modification. */
  debutIso: string;
  finIso: string;
  entites: string[];
  categories: string[];
  /** Taux de complétion (0-100), si connu. */
  completion: number | null;
  total: number | null;
  revus: number | null;
  empreinte: string | null;
  elements: ElementRevue[];
};

export type CampagnesReelles = {
  campagnes: CampagneReelle[];
  options: { entites: { id: string; libelle: string }[]; categories: { id: string; libelle: string }[]; responsables: { id: string; nom: string }[] };
  /** Date du jour (AAAA-MM-JJ) pour les bornes des champs date. */
  aujourdHui: string;
  /** Identifiant de la personne connectée (pour proposer la reconfirmation de ses éléments). */
  moi: string | null;
};

function versCampagne(
  c: Brut,
  elements: Brut[],
  nomRisque: (id: string) => string,
  nom: (id: string) => string,
  nomEntite: (id: string) => string,
  nomCategorie: (id: string) => string,
): CampagneReelle {
  const stats = (c.stats ?? c.progress ?? c.completion ?? {}) as Brut;
  const total = num(stats.total ?? c.itemCount ?? c.total);
  const revus = num(stats.reviewed ?? stats.done ?? c.reviewedCount);
  const taux = num(typeof c.completion === "number" ? c.completion : (stats.rate ?? stats.percent ?? c.completionRate));
  const snapshot = (c.snapshot ?? {}) as Brut;
  return {
    id: texte(c._id ?? c.id),
    nom: texte(c.name),
    statut: texte(c.status) || "draft",
    debut: dateFr(c.startDate),
    fin: dateFr(c.endDate),
    debutIso: texte(c.startDate).slice(0, 10),
    finIso: texte(c.endDate).slice(0, 10),
    entites: (Array.isArray(c.entityIds) ? (c.entityIds as string[]) : []).map(nomEntite),
    categories: (Array.isArray(c.categoryCodes) ? (c.categoryCodes as string[]) : []).map(nomCategorie),
    completion: taux !== null ? Math.round(taux <= 1 && taux > 0 && !Number.isInteger(taux) ? taux * 100 : taux) : total ? Math.round(((revus ?? 0) / total) * 100) : null,
    total,
    revus,
    empreinte: texte(snapshot.hash ?? snapshot.fingerprint ?? c.snapshotHash) || null,
    elements: elements.map((e) => ({
      id: texte(e._id ?? e.id),
      riskId: texte(e.riskId),
      risque: nomRisque(texte(e.riskId)),
      proprietaireId: texte(e.ownerId),
      proprietaire: texte(e.ownerId) ? nom(texte(e.ownerId)) : "Sans propriétaire",
      statut: texte(e.status) || "pending",
      commentaire: texte(e.comment) || null,
      revuLe: dateFr(e.actedAt ?? e.reviewedAt ?? e.reconfirmedAt),
    })),
  };
}

/** Lue une fois par requête (bouton d’en-tête et liste). */
export const getCampagnesReelles = cache(async (): Promise<CampagnesReelles> => {
  await connection(); // bornes de dates calculées au jour de la requête
  const [brut, options, risques, utilisateurs, moi] = await Promise.all([
    api("GET /risk-campaigns") as Promise<unknown>,
    getOptionsCreationRisque(),
    getRisquesReels(),
    api("GET /users").catch(() => [] as UserView[]),
    api("GET /users/me").catch(() => null),
  ]);
  const campagnes = liste(brut);
  const [details, elements] = await Promise.all([
    Promise.all(campagnes.map((c) => (api("GET /risk-campaigns/{id}", { params: { id: texte(c._id ?? c.id) } }) as Promise<unknown>).catch(() => c))),
    Promise.all(campagnes.map((c) => (api("GET /risk-campaigns/{id}/items", { params: { id: texte(c._id ?? c.id) } }) as Promise<unknown>).then(liste).catch(() => [] as Brut[]))),
  ]);
  const nom = (id: string) => utilisateurs.find((u) => u._id === id)?.name ?? "–";
  const nomRisque = (id: string) => {
    const r = risques.find((x) => x.id === id);
    return r ? `${r.reference ?? r.id} · ${r.libelle}` : id;
  };
  const nomEntite = (id: string) => options.entites.find((e) => e.id === id)?.libelle ?? id;
  const nomCategorie = (id: string) => options.categories.find((c) => c.id === id)?.libelle ?? id;
  return {
    campagnes: campagnes.map((c, i) => versCampagne({ ...c, ...(details[i] as Brut) }, elements[i], nomRisque, nom, nomEntite, nomCategorie)),
    options: {
      entites: options.entites,
      categories: options.categories,
      responsables: utilisateurs.filter((u) => u.status === "active").map((u) => ({ id: u._id, nom: u.name })),
    },
    aujourdHui: new Date().toISOString().slice(0, 10),
    moi: (moi as { _id?: string; id?: string } | null)?._id ?? (moi as { id?: string } | null)?.id ?? null,
  };
});
