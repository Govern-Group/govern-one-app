"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";

export type EtatInvitation = { erreur?: string; ok?: string; envoi?: number };

const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

function message(e: unknown) {
  if (e instanceof ErreurApi && e.code === "PRIVILEGE_ESCALATION") return "Vous ne pouvez pas attribuer un rôle plus large que vos propres droits.";
  if (e instanceof ErreurApi && e.code === "QUOTA_EXCEEDED") return "Le quota d’utilisateurs de votre Édition est atteint.";
  return libelleErreur(e);
}

/** Ajoute une personne avec un rôle sur une entité (ou toute l'organisation). Sans mot de passe : invitation. */
export async function inviterUtilisateur(etat: EtatInvitation, form: FormData): Promise<EtatInvitation> {
  const name = champ(form, "name");
  const email = champ(form, "email");
  const roleId = champ(form, "roleId");
  const entite = champ(form, "entityId");
  if (name.length < 2) return { erreur: "Nom : 2 caractères au moins.", envoi: etat.envoi };
  if (!email.includes("@")) return { erreur: "Adresse e-mail invalide.", envoi: etat.envoi };
  if (!roleId) return { erreur: "Choisissez un rôle : sans affectation, la personne n’a aucun droit.", envoi: etat.envoi };
  try {
    const u = await api("POST /users", {
      body: {
        name,
        email,
        assignments: [{ roleId, entityId: entite === "organisation" ? null : entite, inherit: form.get("inherit") === "on" }],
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
