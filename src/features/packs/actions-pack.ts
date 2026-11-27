"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";

export type EtatPack = { erreur?: string; ok?: string; envoi?: number };

const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

const MESSAGES: Record<string, string> = {
  JURIDICTION_HORS_PACK: "La juridiction d’une des entités ne relève pas de ce pack.",
  NOT_IN_EDITION: "Cet objet relève d’un module absent de votre Édition.",
};

function echec(e: unknown, envoi?: number): EtatPack {
  unstable_rethrow(e);
  const code = e instanceof ErreurApi ? e.code : undefined;
  return { erreur: (code && MESSAGES[code]) || libelleErreur(e), envoi };
}

const reussite = (etat: EtatPack, ok: string): EtatPack => {
  revalidatePath("/packs");
  revalidatePath("/accueil");
  return { ok, envoi: (etat.envoi ?? 0) + 1 };
};

const refus = (etat: EtatPack, erreur: string): EtatPack => ({ erreur, envoi: etat.envoi });

/** Activer un pack pour des entités dont la juridiction relève du pack. */
export async function activerPack(etat: EtatPack, form: FormData): Promise<EtatPack> {
  const cle = champ(form, "pack");
  const entityIds = form.getAll("entityIds").map(String).filter(Boolean);
  if (!entityIds.length) return refus(etat, "Choisissez au moins une entité.");
  try {
    await api("POST /regulatory/packs/{key}/activate", { params: { key: cle }, body: { entityIds } });
    return reussite(etat, "Pack activé : ses obligations s’appliquent désormais aux entités choisies.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Désactiver un pack (motif de 20 caractères). */
export async function desactiverPack(etat: EtatPack, form: FormData): Promise<EtatPack> {
  const cle = champ(form, "pack");
  const reason = champ(form, "reason");
  if (reason.length < 20) return refus(etat, "Motif : 20 caractères au moins.");
  try {
    await api("POST /regulatory/packs/{key}/deactivate", { params: { key: cle }, body: { reason } });
    return reussite(etat, "Pack désactivé : ses obligations ne s’appliquent plus (historique conservé).");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Relier un objet (risque, action, preuve) à une obligation applicable, ou retirer le lien (motivé). */
export async function lierObligation(etat: EtatPack, form: FormData): Promise<EtatPack> {
  const cle = champ(form, "obligation");
  const entityId = champ(form, "entityId");
  const [objectType, objectId] = champ(form, "objet").split(":");
  const retirer = champ(form, "operation") === "retirer";
  const reason = champ(form, "reason");
  if (!objectId || !["risk", "action", "evidence"].includes(objectType)) return refus(etat, "Choisissez l’objet à relier.");
  if (retirer && reason.length < 20) return refus(etat, "Motif du retrait : 20 caractères au moins.");
  try {
    await api("POST /regulatory/obligations/{key}/links", {
      params: { key: cle },
      body: { objectType: objectType as "risk" | "action" | "evidence", objectId, entityId, ...(retirer ? { remove: true, reason } : {}) },
    });
    return reussite(etat, retirer ? "Lien retiré (motif tracé)." : "Objet relié à l’obligation.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}
