"use server";

import { estLangue } from "@/i18n/langues";
import { api, modeApi } from "@/lib/server/backend";
import { memoriserLangue } from "@/lib/server/langue";

/**
 * Change la langue de l’interface depuis la barre du haut : préférence du compte (mode API),
 * puis cookie lu par le proxy pour servir les pages dans cette langue.
 */
export async function basculerLangue(langue: string): Promise<{ ok: boolean }> {
  if (!estLangue(langue)) return { ok: false };
  if (modeApi()) {
    try {
      await api("PUT /preferences/language", { body: { language: langue } });
    } catch {
      // La préférence du compte n’a pas pu être enregistrée : la langue s’applique quand même à ce navigateur.
    }
  }
  await memoriserLangue(langue);
  return { ok: true };
}
