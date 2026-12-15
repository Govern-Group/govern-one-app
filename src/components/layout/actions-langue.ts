"use server";

import { estLangue } from "@/i18n/langues";
import { api, modeApi } from "@/lib/server/backend";
import { memoriserLangue } from "@/lib/server/langue";
import { lireSession } from "@/lib/server/session";

/**
 * Change la langue de l’interface (barre du haut, pages de connexion) : préférence du compte si une session est ouverte,
 * puis cookie lu par le proxy pour servir les pages dans cette langue.
 */
export async function basculerLangue(langue: string): Promise<{ ok: boolean }> {
  if (!estLangue(langue)) return { ok: false };
  // Avant la connexion (page de connexion), pas de compte : seule la langue du navigateur change.
  if (modeApi() && (await lireSession())) {
    try {
      await api("PUT /preferences/language", { body: { language: langue } });
    } catch {
      // La préférence du compte n’a pas pu être enregistrée : la langue s’applique quand même à ce navigateur.
    }
  }
  await memoriserLangue(langue);
  return { ok: true };
}
