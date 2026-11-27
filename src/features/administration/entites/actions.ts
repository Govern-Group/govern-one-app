"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";

export type EtatEntite = { erreur?: string; ok?: string; envoi?: number };

const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

/** Crée une entité (filiale, pays ou direction) sous un parent du périmètre. */
export async function creerEntite(etat: EtatEntite, form: FormData): Promise<EtatEntite> {
  const name = champ(form, "name");
  const parentId = champ(form, "parentId");
  const jurisdiction = champ(form, "jurisdiction").toUpperCase();
  const currency = champ(form, "currency").toUpperCase();
  const timezone = champ(form, "timezone");
  if (name.length < 2) return { erreur: "Nom : 2 caractères au moins.", envoi: etat.envoi };
  if (!parentId) return { erreur: "Choisissez l’entité parente.", envoi: etat.envoi };
  if (!/^[A-Z]{2}$/.test(jurisdiction)) return { erreur: "Pays : code ISO à 2 lettres (ex. BJ).", envoi: etat.envoi };
  if (currency && !/^[A-Z]{3}$/.test(currency)) return { erreur: "Devise : code ISO à 3 lettres (ex. XOF).", envoi: etat.envoi };
  try {
    const e = await api("POST /entities", { body: { name, parentId, jurisdiction, ...(currency ? { currency } : {}), ...(timezone ? { timezone } : {}) } });
    revalidatePath("/administration/entites");
    return { ok: `${e.name} a été créée.`, envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    unstable_rethrow(e);
    // Message de l’API : il précise la limite de l’Édition (ex. « Limite de 1 entités atteinte pour l’Édition Essential »).
    if (e instanceof ErreurApi && e.code === "QUOTA_EXCEEDED") return { erreur: e.message || "Le quota d’entités de votre Édition est atteint.", envoi: etat.envoi };
    if (e instanceof ErreurApi && e.statut === 409) return { erreur: "Une entité de ce nom existe déjà sous ce parent.", envoi: etat.envoi };
    return { erreur: libelleErreur(e), envoi: etat.envoi };
  }
}

export type EtatArchivage = { erreur?: string };

/** Archive une entité (refusé pour la racine et pour une entité qui a encore des filles actives). */
export async function archiverEntite(_: EtatArchivage, form: FormData): Promise<EtatArchivage> {
  const id = champ(form, "entityId");
  try {
    await api("POST /entities/{id}/archive", { params: { id } });
    revalidatePath("/administration/entites");
    return {};
  } catch (e) {
    unstable_rethrow(e);
    if (e instanceof ErreurApi && e.statut === 409) return { erreur: "Archivez d’abord ses entités filles actives." };
    if (e instanceof ErreurApi && e.statut === 400) return { erreur: "L’entité racine ne peut pas être archivée." };
    return { erreur: libelleErreur(e) };
  }
}

export type EtatDeplacement = { erreur?: string; ok?: string; envoi?: number; apercu?: { parentId: string; lignes: { libelle: string; valeur: string }[] } };

const LIBELLES_IMPACT: Record<string, string> = {
  users: "Utilisateurs concernés",
  assignments: "Affectations",
  inheritedAssignments: "Affectations héritées",
  descendants: "Entités filles déplacées avec elle",
  risks: "Risques",
  actions: "Actions",
  evidence: "Preuves",
  packs: "Packs activés",
  obligations: "Obligations",
};

/** Aplatit l’aperçu d’impact (`dryRun`) en lignes lisibles, quelle que soit sa forme exacte. */
function lignesImpact(brut: unknown, prefixe = ""): { libelle: string; valeur: string }[] {
  if (!brut || typeof brut !== "object") return [];
  return Object.entries(brut as Record<string, unknown>).flatMap(([cle, v]) => {
    if (["dryRun", "id", "_id", "entityId", "parentId"].includes(cle)) return [];
    const libelle = LIBELLES_IMPACT[cle] ?? (prefixe ? `${prefixe} · ${cle}` : cle);
    if (typeof v === "number" || typeof v === "boolean") return [{ libelle, valeur: typeof v === "boolean" ? (v ? "Oui" : "Non") : String(v) }];
    if (typeof v === "string") return [{ libelle, valeur: v }];
    if (Array.isArray(v)) return [{ libelle, valeur: String(v.length) }];
    return lignesImpact(v, libelle);
  });
}

/** Déplacer une entité : 1) aperçu d’impact (`dryRun`), 2) confirmation motivée (20 caractères). */
export async function deplacerEntite(etat: EtatDeplacement, form: FormData): Promise<EtatDeplacement> {
  const id = champ(form, "entityId");
  const parentId = champ(form, "parentId");
  const reason = champ(form, "reason");
  const confirmer = champ(form, "etape") === "confirmer";
  if (!parentId) return { erreur: "Choisissez le nouveau parent.", envoi: etat.envoi, apercu: etat.apercu };
  if (confirmer && reason.length < 20) return { erreur: "Motif : 20 caractères au moins.", envoi: etat.envoi, apercu: etat.apercu };
  try {
    if (!confirmer) {
      const impact = await api("POST /entities/{id}/move", { params: { id }, body: { parentId, dryRun: true } });
      return { envoi: etat.envoi, apercu: { parentId, lignes: lignesImpact(impact) } };
    }
    await api("POST /entities/{id}/move", { params: { id }, body: { parentId, dryRun: false, reason } });
    revalidatePath("/administration/entites");
    return { ok: "Entité déplacée : affectations et périmètres recalculés, déplacement tracé.", envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: libelleErreur(e), envoi: etat.envoi, apercu: confirmer ? etat.apercu : undefined };
  }
}
