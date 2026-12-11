import { cacheLife } from "next/cache";
import { apercuRapport } from "@/mocks/data/rapports";
import { ongletsRapports } from "@/mocks/data/rapports-onglets";

/** Générateur de rapports : bibliothèque de modèles, périmètre et aperçu consolidé. */
export async function getApercuRapport() {
  "use cache";
  cacheLife("hours");
  return apercuRapport;
}

/** Onglets Générés, À valider & signer, Envois planifiés et Journal des exports (démonstration). */
export async function getOngletsRapports() {
  "use cache";
  cacheLife("hours");
  return ongletsRapports;
}
