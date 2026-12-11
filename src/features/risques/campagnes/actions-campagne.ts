"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";

export type EtatCampagne = { erreur?: string; ok?: string; envoi?: number };

const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

const MESSAGES: Record<string, string> = {
  PERIODE_INVALIDE: "Période invalide : la campagne dure 90 jours au plus et se termine après son début.",
  CAMPAGNE_CLOSE: "Cette campagne est close : elle ne peut plus être modifiée.",
  PERMISSION_DENIED: "Vous n’avez pas le droit requis (lancer et clore les campagnes, ou être propriétaire de l’élément).",
};

function echec(e: unknown, envoi?: number): EtatCampagne {
  unstable_rethrow(e);
  const code = e instanceof ErreurApi ? e.code : undefined;
  return { erreur: (code && MESSAGES[code]) || libelleErreur(e), envoi };
}

const reussite = (etat: EtatCampagne, ok: string): EtatCampagne => {
  revalidatePath("/risques/campagnes");
  return { ok, envoi: (etat.envoi ?? 0) + 1 };
};

/** Prépare une campagne Brouillon (périmètre : entités et catégories facultatives). */
export async function preparerCampagne(etat: EtatCampagne, form: FormData): Promise<EtatCampagne> {
  const name = champ(form, "name");
  const entityIds = form.getAll("entityIds").map(String).filter(Boolean);
  const categoryCodes = form.getAll("categoryCodes").map(String).filter(Boolean);
  const startDate = champ(form, "startDate");
  const endDate = champ(form, "endDate");
  if (name.length < 3) return { erreur: "Nom : 3 caractères au moins.", envoi: etat.envoi };
  if (!entityIds.length) return { erreur: "Choisissez au moins une entité.", envoi: etat.envoi };
  if (!startDate || !endDate) return { erreur: "Indiquez les dates de début et de fin.", envoi: etat.envoi };
  try {
    await api("POST /risk-campaigns", { body: { name, entityIds, categoryCodes: categoryCodes.length ? categoryCodes : undefined, startDate, endDate } });
    return reussite(etat, "Campagne préparée en Brouillon : vérifiez son périmètre puis lancez-la.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Lancer, clore ou annuler une campagne. */
export async function changerEtatCampagne(etat: EtatCampagne, form: FormData): Promise<EtatCampagne> {
  const id = champ(form, "campagneId");
  const operation = champ(form, "operation");
  try {
    if (operation === "lancer") {
      await api("POST /risk-campaigns/{id}/launch", { params: { id } });
      return reussite(etat, "Campagne lancée : un élément de revue par risque, propriétaires notifiés.");
    }
    if (operation === "clore") {
      await api("POST /risk-campaigns/{id}/close", { params: { id } });
      return reussite(etat, "Campagne close : les éléments restants sont « non revus » et la cartographie est figée (empreinte).");
    }
    await api("POST /risk-campaigns/{id}/cancel", { params: { id } });
    return reussite(etat, "Campagne annulée.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Reconfirmer un élément (propriétaire) : la cotation validée reste en vigueur. */
export async function reconfirmerElement(etat: EtatCampagne, form: FormData): Promise<EtatCampagne> {
  const id = champ(form, "campagneId");
  const itemId = champ(form, "itemId");
  const comment = champ(form, "comment");
  try {
    await api("POST /risk-campaigns/{id}/items/{itemId}/reconfirm", { params: { id, itemId }, body: { comment: comment || undefined } });
    return reussite(etat, "Cotation reconfirmée pour cette campagne.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Réaffecter un élément « sans propriétaire » (motif obligatoire). */
export async function reaffecterElement(etat: EtatCampagne, form: FormData): Promise<EtatCampagne> {
  const id = champ(form, "campagneId");
  const itemId = champ(form, "itemId");
  const ownerId = champ(form, "ownerId");
  const reason = champ(form, "reason");
  if (!ownerId) return { erreur: "Choisissez le nouveau propriétaire.", envoi: etat.envoi };
  if (reason.length < 10) return { erreur: "Motif : 10 caractères au moins.", envoi: etat.envoi };
  try {
    await api("POST /risk-campaigns/{id}/items/{itemId}/reassign", { params: { id, itemId }, body: { ownerId, reason } });
    return reussite(etat, "Élément réaffecté.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Modifier le nom ou la date de fin d’une campagne non close. */
export async function modifierCampagne(etat: EtatCampagne, form: FormData): Promise<EtatCampagne> {
  const id = champ(form, "campagneId");
  const name = champ(form, "name");
  const endDate = champ(form, "endDate");
  const body: { name?: string; endDate?: string } = {};
  if (name && name !== champ(form, "avant-name")) body.name = name;
  if (endDate && endDate !== champ(form, "avant-endDate")) body.endDate = endDate;
  if (name && name.length < 3) return { erreur: "Nom : 3 caractères au moins.", envoi: etat.envoi };
  if (!Object.keys(body).length) return { erreur: "Aucune modification.", envoi: etat.envoi };
  try {
    await api("PATCH /risk-campaigns/{id}", { params: { id }, body });
    return reussite(etat, "Campagne modifiée.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

export type ApercuCampagne = { erreur?: string; elements: number | null; proprietaires: number | null; sansProprietaire: number | null; recoupements: { nom: string; periode: string }[] };

/** Aperçu avant lancement : éléments et propriétaires concernés, campagnes en cours qui se recoupent. */
export async function apercuCampagne(id: string): Promise<ApercuCampagne> {
  try {
    const r = ((await api("GET /risk-campaigns/{id}/preview", { params: { id } })) ?? {}) as Record<string, unknown>;
    const n = (v: unknown) => (typeof v === "number" ? v : null);
    const t = (v: unknown) => (typeof v === "string" ? v : "");
    const chevauche = (Array.isArray(r.overlaps) ? r.overlaps : Array.isArray(r.overlapping) ? r.overlapping : []) as Record<string, unknown>[];
    return {
      elements: n(r.items ?? r.itemCount ?? r.risks),
      proprietaires: n(r.owners ?? r.ownerCount),
      sansProprietaire: n(r.unowned ?? r.withoutOwner),
      recoupements: chevauche.map((c) => ({ nom: t(c.name), periode: [t(c.startDate).slice(0, 10), t(c.endDate).slice(0, 10)].filter(Boolean).join(" → ") })),
    };
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: libelleErreur(e), elements: null, proprietaires: null, sansProprietaire: null, recoupements: [] };
  }
}
