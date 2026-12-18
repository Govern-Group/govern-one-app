"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";
import { type EntreeJournal, getActiviteUtilisateur } from "@/lib/api/journal-reel";

export type EtatInvitation = { erreur?: string; ok?: string; envoi?: number };

const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

function message(e: unknown) {
  if (e instanceof ErreurApi && e.code === "PRIVILEGE_ESCALATION") return "Vous ne pouvez pas attribuer un rôle plus large que vos propres droits.";
  if (e instanceof ErreurApi && e.code === "QUOTA_EXCEEDED") return "Le quota d’utilisateurs de votre Édition est atteint.";
  return libelleErreur(e);
}

/** Ajoute une personne avec un rôle sur une entité (ou toute l'organisation). Sans mot de passe : invitation ; avec : compte créé directement. */
export async function inviterUtilisateur(etat: EtatInvitation, form: FormData): Promise<EtatInvitation> {
  const name = champ(form, "name");
  const email = champ(form, "email");
  const roleId = champ(form, "roleId");
  const entite = champ(form, "entityId");
  if (name.length < 2) return { erreur: "Nom : 2 caractères au moins.", envoi: etat.envoi };
  if (!email.includes("@")) return { erreur: "Adresse e-mail invalide.", envoi: etat.envoi };
  if (!roleId) return { erreur: "Choisissez un rôle : sans affectation, la personne n’a aucun droit.", envoi: etat.envoi };
  // Mot de passe facultatif, saisi par l’administrateur : sans lui, l’API crée une identité « pending » et envoie une invitation.
  const password = String(form.get("password") ?? "");
  if (password && password.length < 12) return { erreur: "Mot de passe : 12 caractères au moins.", envoi: etat.envoi };
  try {
    const u = await api("POST /users", {
      body: {
        name,
        email,
        assignments: [{ roleId, entityId: entite === "organisation" ? null : entite, inherit: form.get("inherit") === "on" }],
        ...(password ? { password } : {}),
      },
    });
    revalidatePath("/administration/utilisateurs");
    return { ok: `${u.name} a été ajouté(e) à l’organisation.`, envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: message(e), envoi: etat.envoi };
  }
}

export type EtatAffectation = { erreur?: string; ok?: string };

/** Remplace les affectations d'un utilisateur par un seul rôle sur une entité. */
export async function changerAffectation(_: EtatAffectation, form: FormData): Promise<EtatAffectation> {
  const id = champ(form, "userId");
  const roleId = champ(form, "roleId");
  const entite = champ(form, "entityId");
  if (!id || !roleId) return { erreur: "Choisissez un rôle." };
  try {
    await api("PUT /users/{id}/assignments", {
      params: { id },
      body: { assignments: [{ roleId, entityId: entite === "organisation" ? null : entite, inherit: form.get("inherit") === "on" }] },
    });
    revalidatePath("/administration/utilisateurs");
    return { ok: "Affectation mise à jour." };
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: message(e) };
  }
}

export type EtatRetrait = { erreur?: string };

/** Retire la personne de l'organisation (ses autres clients ne sont pas touchés). */
export async function retirerUtilisateur(_: EtatRetrait, form: FormData): Promise<EtatRetrait> {
  const id = champ(form, "userId");
  try {
    await api("DELETE /users/{id}", { params: { id } });
    revalidatePath("/administration/utilisateurs");
    return {};
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: message(e) };
  }
}

export type EtatCompte = { erreur?: string; ok?: string; envoi?: number };

const MESSAGES_COMPTE: Record<string, string> = {
  INVITATION_NOT_PENDING: "Le compte est déjà activé : aucune invitation à renvoyer.",
  MFA_RESET_MULTI_TENANT: "Cette personne travaille aussi pour d’autres clients : son MFA ne peut pas être réinitialisé ici.",
  RECENT_MFA_REQUIRED: "Confirmez d’abord votre second facteur (action sensible).",
};
const echecCompte = (e: unknown, envoi?: number): EtatCompte => {
  unstable_rethrow(e);
  const code = e instanceof ErreurApi ? e.code : undefined;
  return { erreur: (code && MESSAGES_COMPTE[code]) || message(e), envoi };
};

/** Actions sensibles sur un compte : renvoyer l’invitation, réinitialiser le MFA, fermer toutes les sessions. */
export async function operationCompte(etat: EtatCompte, form: FormData): Promise<EtatCompte> {
  const id = champ(form, "userId");
  const operation = champ(form, "operation");
  const ok = (texte: string): EtatCompte => ({ ok: texte, envoi: (etat.envoi ?? 0) + 1 });
  try {
    if (operation === "invitation") {
      await api("POST /users/{id}/invitation", { params: { id } });
      return ok("Invitation renvoyée : nouveau lien valable 72 heures, le précédent est annulé.");
    }
    if (operation === "mfa") {
      await api("POST /users/{id}/mfa/reset", { params: { id } });
      return ok("MFA réinitialisé : la personne devra le réactiver à sa prochaine connexion.");
    }
    if (operation === "sessions") {
      await api("DELETE /users/{id}/sessions", { params: { id } });
      return ok("Toutes les sessions de la personne sont fermées immédiatement.");
    }
    return { erreur: "Opération inconnue.", envoi: etat.envoi };
  } catch (e) {
    return echecCompte(e, etat.envoi);
  }
}

const MESSAGES_SUSPENSION: Record<string, string> = {
  SELF_SUSPENSION: "Vous ne pouvez pas suspendre votre propre compte.",
  LAST_ORG_ADMIN: "C’est le dernier Admin organisation actif : il ne peut pas être suspendu.",
  USER_ALREADY_SUSPENDED: "Cette personne est déjà suspendue.",
  USER_NOT_SUSPENDED: "Cette personne n’est pas suspendue.",
  QUOTA_EXCEEDED: "Le quota d’utilisateurs de votre Édition est atteint : réactivation impossible.",
  RECENT_MFA_REQUIRED: "Confirmez d’abord votre second facteur (action sensible).",
};
const raisonSuspension = (e: unknown) => {
  unstable_rethrow(e);
  const code = e instanceof ErreurApi ? e.code : undefined;
  return (code && MESSAGES_SUSPENSION[code]) || message(e);
};

/**
 * Suspend une ou plusieurs personnes (`POST /users/{id}/suspension`, un appel par personne) :
 * accès gelé à cette organisation, réversible ; le motif reste visible des seuls administrateurs.
 */
export async function suspendreUtilisateurs(etat: EtatCompte, form: FormData): Promise<EtatCompte> {
  const ids = champ(form, "userIds").split(",").filter(Boolean);
  const noms = champ(form, "noms").split("|");
  const reason = champ(form, "reason");
  if (!ids.length) return { erreur: "Aucune personne à suspendre.", envoi: etat.envoi };
  const echecs: string[] = [];
  let faites = 0;
  for (const [i, id] of ids.entries()) {
    try {
      await api("POST /users/{id}/suspension", { params: { id }, body: reason ? { reason } : {} });
      faites++;
    } catch (e) {
      echecs.push(ids.length > 1 ? `${noms[i] ?? id} : ${raisonSuspension(e)}` : raisonSuspension(e));
      // Second facteur à confirmer : les suivantes échoueraient de même (la boîte relance tout après le code).
      if (e instanceof ErreurApi && e.code === "RECENT_MFA_REQUIRED") {
        if (!faites) return { erreur: raisonSuspension(e), envoi: etat.envoi };
        break;
      }
    }
  }
  if (faites) revalidatePath("/administration/utilisateurs");
  if (echecs.length) return { erreur: (faites ? `${faites} suspension(s) faite(s). ` : "") + echecs.join(" "), envoi: etat.envoi };
  return { ok: ids.length > 1 ? `${faites} personnes suspendues : elles sont prévenues par courriel.` : "Accès suspendu : la personne est prévenue par courriel.", envoi: (etat.envoi ?? 0) + 1 };
}

/** Réactive une personne suspendue avec ses affectations d’avant (`DELETE /users/{id}/suspension`). */
export async function reactiverUtilisateur(etat: EtatCompte, form: FormData): Promise<EtatCompte> {
  const id = champ(form, "userId");
  try {
    await api("DELETE /users/{id}/suspension", { params: { id } });
    revalidatePath("/administration/utilisateurs");
    return { ok: "Accès rétabli : la personne est prévenue par courriel.", envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    return { erreur: raisonSuspension(e), envoi: etat.envoi };
  }
}

/** Réactive plusieurs personnes suspendues (un `DELETE /users/{id}/suspension` par personne) ; s’arrête au premier quota atteint. */
export async function reactiverUtilisateurs(etat: EtatCompte, form: FormData): Promise<EtatCompte> {
  const ids = champ(form, "userIds").split(",").filter(Boolean);
  const noms = champ(form, "noms").split("|");
  if (!ids.length) return { erreur: "Aucune personne à réactiver.", envoi: etat.envoi };
  const echecs: string[] = [];
  let faites = 0;
  for (const [i, id] of ids.entries()) {
    try {
      await api("DELETE /users/{id}/suspension", { params: { id } });
      faites++;
    } catch (e) {
      const raison = raisonSuspension(e);
      echecs.push(`${noms[i] ?? id} : ${raison}`);
      // Quota atteint ou second facteur à confirmer : les suivantes échoueraient de même.
      if (e instanceof ErreurApi && (e.code === "QUOTA_EXCEEDED" || e.code === "RECENT_MFA_REQUIRED")) break;
    }
  }
  if (faites) revalidatePath("/administration/utilisateurs");
  if (echecs.length) return { erreur: (faites ? `${faites} réactivation(s) faite(s). ` : "") + echecs.join(" "), envoi: etat.envoi };
  return { ok: `${faites} personne(s) réactivée(s) : elles sont prévenues par courriel.`, envoi: (etat.envoi ?? 0) + 1 };
}

/** Responsable hiérarchique (destinataire des escalades), actif et distinct de la personne ; vide pour retirer. */
export async function definirResponsable(etat: EtatCompte, form: FormData): Promise<EtatCompte> {
  const id = champ(form, "userId");
  const managerId = champ(form, "managerId");
  if (managerId === id) return { erreur: "Le responsable doit être une autre personne.", envoi: etat.envoi };
  try {
    await api("PUT /users/{id}/manager", { params: { id }, body: { managerId: (managerId || null) as never } });
    revalidatePath("/administration/utilisateurs");
    return { ok: managerId ? "Responsable hiérarchique enregistré." : "Responsable hiérarchique retiré.", envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    return echecCompte(e, etat.envoi);
  }
}

/**
 * Onglet « Accès » du profil : enregistre en une fois l’affectation (rôle, périmètre, héritage)
 * et le responsable hiérarchique, en n’appelant l’API que pour ce qui a changé.
 */
export async function enregistrerAcces(precedent: EtatAffectation, form: FormData): Promise<EtatAffectation> {
  const affectation = [champ(form, "roleId"), champ(form, "entityId"), form.get("inherit") === "on" ? "1" : "0"].join("|");
  const changeAffectation = affectation !== champ(form, "affectationInitiale");
  const changeResponsable = champ(form, "managerId") !== champ(form, "managerInitial");
  if (!changeAffectation && !changeResponsable) return { ok: "Aucune modification à enregistrer." };
  if (changeAffectation) {
    const r = await changerAffectation(precedent, form);
    if (r.erreur) return r;
  }
  if (changeResponsable) {
    const r = await definirResponsable({}, form);
    if (r.erreur) return { erreur: changeAffectation ? `Affectation mise à jour, mais pas le responsable : ${r.erreur}` : r.erreur };
  }
  return { ok: "Accès mis à jour et tracés au journal d’audit." };
}

export type ActiviteUtilisateur = { entrees?: EntreeJournal[]; partiel?: boolean; erreur?: string };

/** Dernières actions d’une personne, lues dans le journal d’audit (droit de lecture du journal requis). */
export async function lireActivite(userId: string): Promise<ActiviteUtilisateur> {
  try {
    return await getActiviteUtilisateur(userId);
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: message(e) };
  }
}
