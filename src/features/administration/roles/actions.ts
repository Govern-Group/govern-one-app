"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";

export type ResultatRole = { ok: true; id: string; ajoutees?: string[] } | { ok: false; erreur: string };

function message(e: unknown) {
  if (e instanceof ErreurApi && e.code === "NOT_IN_EDITION") return "Votre Édition ne permet pas les rôles personnalisés : utilisez les rôles par défaut.";
  if (e instanceof ErreurApi && e.code === "PRIVILEGE_ESCALATION") return "Vous ne pouvez pas accorder une permission que vous n’avez pas vous-même.";
  if (e instanceof ErreurApi && e.statut === 409) return "Un rôle porte déjà ce nom.";
  return libelleErreur(e);
}

/** Crée un rôle personnalisé (`POST /roles`) ; l'API ajoute d'office les permissions requises. */
export async function creerRole(nom: string, description: string, permissions: string[]): Promise<ResultatRole> {
  try {
    const r = await api("POST /roles", { body: { name: nom.trim(), ...(description.trim() ? { description: description.trim() } : {}), permissions } });
    revalidatePath("/administration/roles");
    return { ok: true, id: r._id };
  } catch (e) {
    unstable_rethrow(e);
    return { ok: false, erreur: message(e) };
  }
}

/**
 * Remplace les permissions d'un rôle personnalisé (`PATCH /roles/{id}`), puis relit le rôle (`GET /roles/{id}`)
 * pour signaler les permissions requises que l'API a ajoutées d'office.
 */
export async function modifierRole(id: string, permissions: string[]): Promise<ResultatRole> {
  try {
    await api("PATCH /roles/{id}", { params: { id }, body: { permissions } });
    revalidatePath("/administration/roles");
    const enregistre = await api("GET /roles/{id}", { params: { id } }).catch(() => null);
    const demandees = new Set(permissions);
    return { ok: true, id, ajoutees: enregistre ? enregistre.permissions.filter((x) => !demandees.has(x)) : undefined };
  } catch (e) {
    unstable_rethrow(e);
    return { ok: false, erreur: message(e) };
  }
}

/** Supprime un rôle personnalisé (`DELETE /roles/{id}`) ; refusé s'il est encore affecté. */
export async function supprimerRole(id: string): Promise<ResultatRole> {
  try {
    await api("DELETE /roles/{id}", { params: { id } });
    revalidatePath("/administration/roles");
    return { ok: true, id };
  } catch (e) {
    unstable_rethrow(e);
    if (e instanceof ErreurApi && e.statut === 409) return { ok: false, erreur: "Ce rôle est encore affecté : retirez-le des utilisateurs d’abord." };
    return { ok: false, erreur: message(e) };
  }
}
