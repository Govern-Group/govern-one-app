import { cacheLife } from "next/cache";
import { bibliothequePreuves } from "@/mocks/data/preuves";
import { gedEtConservation } from "@/mocks/data/preuves-onglets";

/** Bibliothèque des preuves : indicateurs, plan de classement, pièces et options de versement. */
export async function getBibliothequePreuves() {
  "use cache";
  cacheLife("hours");
  return bibliothequePreuves;
}

/** Onglets Demandes de preuve, Documents, Validité et Conservation (démonstration). */
export async function getGedEtConservation() {
  "use cache";
  cacheLife("hours");
  return gedEtConservation;
}
