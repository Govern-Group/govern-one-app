import { cacheLife } from "next/cache";
import { viePrivee } from "@/mocks/data/vie-privee";

/** Registre DPO : traitements, AIPD, exercice des droits et violations de données. */
export async function getViePrivee() {
  "use cache";
  cacheLife("hours");
  return viePrivee;
}

/** Activité de traitement du registre, par référence (ex. « TRT-004 »). */
export async function getTraitement(id: string) {
  "use cache";
  cacheLife("hours");
  return viePrivee.traitements.find((t) => t.id === id) ?? null;
}
