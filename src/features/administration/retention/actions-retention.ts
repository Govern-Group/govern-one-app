"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { lireApercu } from "@/lib/api/retention";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";
import type { EtatOperation } from "@/features/risques/operation";

/*
 * Rétention et purge : proposer et approuver une politique, produire, valider, exclure ou annuler une liste de purge.
 */

const CHEMIN = "/administration/retention";
const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

const MESSAGES: Record<string, string> = {
  RECENT_MFA_REQUIRED: "Confirmez d’abord votre second facteur (action sensible).",
  TYPE_READ_ONLY: "La conservation de ce type est fixée par la plateforme : elle ne se modifie pas.",
  EFFECTIVE_DATE_TOO_SOON: "La date d’effet doit être au moins 30 jours après l’approbation.",
  MOTIF_REQUIS: "Des objets deviennent éligibles : un motif de 20 caractères au moins est requis.",
  SOD_VIOLATION: "Vous ne pouvez pas approuver ou valider ce que vous avez vous-même proposé ou produit : une autre personne doit le faire.",
  LIST_EXPIRED: "Cette liste a plus de 14 jours : elle a expiré. Produisez une nouvelle liste.",
  POLICY_CHANGED: "La politique a changé depuis la production de la liste : produisez une nouvelle liste.",
  POLICY_NOT_CONFIRMED: "La politique n’est pas confirmée par un avis : aucune purge n’est possible.",
};

function echec(e: unknown, etat: EtatOperation): EtatOperation {
  unstable_rethrow(e);
  const code = e instanceof ErreurApi ? e.code : undefined;
  let erreur = (code && MESSAGES[code]) || libelleErreur(e);
  // La date minimale accompagne le refus d’une date d’effet trop proche.
  if (code === "EFFECTIVE_DATE_TOO_SOON" && e instanceof ErreurApi) {
    const d = (e.details as Record<string, unknown> | undefined) ?? {};
    const min = d.minDate ?? d.minimumDate ?? d.earliest ?? d.min;
    if (typeof min === "string") erreur = `${erreur} (au plus tôt le ${min.slice(0, 10)})`;
  }
  return { erreur, envoi: etat.envoi };
}
const reussite = (etat: EtatOperation, ok: string): EtatOperation => {
  revalidatePath(CHEMIN);
  return { ok, envoi: (etat.envoi ?? 0) + 1 };
};

export async function proposerPolitique(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const key = champ(form, "key");
  const value = Number(champ(form, "value"));
  const unit = champ(form, "unit") as "days" | "months" | "years";
  const startEvent = champ(form, "startEvent") as "creation" | "closure" | "end-of-validity" | "last-modification";
  const jours = unit === "years" ? value * 365 : unit === "months" ? value * 30 : value;
  if (!Number.isInteger(value) || value < 1 || jours > 50 * 365) return { erreur: "Durée : de 1 jour à 50 ans.", envoi: etat.envoi };
  if (!startEvent) return { erreur: "Choisissez l’événement de départ.", envoi: etat.envoi };
  const label = champ(form, "adviceLabel");
  const date = champ(form, "adviceDate");
  if (label && !date) return { erreur: "Indiquez la date de l’avis.", envoi: etat.envoi };
  const advice = label ? { kind: (champ(form, "adviceKind") || "counsel") as "counsel" | "internal-decision", label, date } : undefined;
  try {
    await api("POST /retention/types/{key}/policies", { params: { key }, body: { duration: { value, unit }, startEvent, ...(advice ? { advice } : {}) } });
    return reussite(etat, advice ? "Politique proposée : elle attend l’approbation d’une autre personne." : "Politique proposée sans avis : aucune purge ne sera possible tant qu’un avis ne la confirme pas.");
  } catch (e) {
    return echec(e, etat);
  }
}

export async function approuverPolitique(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const key = champ(form, "key");
  const effectiveDate = champ(form, "effectiveDate");
  const reason = champ(form, "reason");
  if (!effectiveDate) return { erreur: "Indiquez la date d’effet.", envoi: etat.envoi };
  if (reason && reason.length < 20) return { erreur: "Motif : 20 caractères au moins.", envoi: etat.envoi };
  try {
    await api("POST /retention/types/{key}/approve", { params: { key }, body: { effectiveDate, ...(reason ? { reason } : {}) } });
    return reussite(etat, "Politique approuvée : elle s’appliquera à la date d’effet.");
  } catch (e) {
    return echec(e, etat);
  }
}

/** Aperçu d’impact à la date d’effet, sans suppression. `null` si l’aperçu n’est pas lisible. */
export async function apercuPolitique(key: string, effectiveDate: string): Promise<{ nombre: number | null; erreur?: string }> {
  try {
    return { nombre: await lireApercu(key, effectiveDate) };
  } catch (e) {
    unstable_rethrow(e);
    return { nombre: null, erreur: libelleErreur(e) };
  }
}

export async function produireListes(etat: EtatOperation): Promise<EtatOperation> {
  try {
    await api("POST /retention/purge-lists");
    return reussite(etat, "Listes de purge produites pour les types en vigueur et confirmés par un avis.");
  } catch (e) {
    return echec(e, etat);
  }
}

export async function validerListe(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  try {
    await api("POST /retention/purge-lists/{id}/validate", { params: { id: champ(form, "id") } });
    return reussite(etat, "Liste validée : la purge aura lieu dans 48 heures, sauf exclusion ou annulation d’ici là.");
  } catch (e) {
    return echec(e, etat);
  }
}

export async function exclureObjet(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const reason = champ(form, "reason");
  if (reason.length < 20) return { erreur: "Motif : 20 caractères au moins.", envoi: etat.envoi };
  try {
    await api("POST /retention/purge-lists/{id}/exclude", { params: { id: champ(form, "id") }, body: { objectId: champ(form, "objectId"), reason } });
    return reussite(etat, "Objet exclu : il ne sera pas purgé.");
  } catch (e) {
    return echec(e, etat);
  }
}

export async function annulerListe(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const reason = champ(form, "reason");
  if (reason.length < 20) return { erreur: "Motif : 20 caractères au moins.", envoi: etat.envoi };
  try {
    await api("POST /retention/purge-lists/{id}/cancel", { params: { id: champ(form, "id") }, body: { reason } });
    return reussite(etat, "Lot annulé : aucun objet de cette liste ne sera purgé.");
  } catch (e) {
    return echec(e, etat);
  }
}
