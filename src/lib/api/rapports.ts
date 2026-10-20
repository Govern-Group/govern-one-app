import { cacheLife } from "next/cache";
import { apercuRapport } from "@/mocks/data/rapports";

/** Générateur de rapports : bibliothèque de modèles, périmètre et aperçu consolidé. */
export async function getApercuRapport() {
  "use cache";
  cacheLife("hours");
  return apercuRapport;
}
