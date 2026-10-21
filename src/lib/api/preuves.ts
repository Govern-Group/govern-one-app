import { cacheLife } from "next/cache";
import { bibliothequePreuves } from "@/mocks/data/preuves";

/** Bibliothèque des preuves : indicateurs, plan de classement, pièces et options de versement. */
export async function getBibliothequePreuves() {
  "use cache";
  cacheLife("hours");
  return bibliothequePreuves;
}
