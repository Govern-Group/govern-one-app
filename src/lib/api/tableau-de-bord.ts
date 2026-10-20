import { cacheLife } from "next/cache";
import { cockpit } from "@/mocks/data/tableau-de-bord";

/** Données du cockpit prudentiel consolidé (page d'accueil). */
export async function getCockpit() {
  "use cache";
  cacheLife("hours");
  return cockpit;
}
