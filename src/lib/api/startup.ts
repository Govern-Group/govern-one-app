import { cacheLife } from "next/cache";
import { accueilStartup, passeportStartup } from "@/mocks/data/startup";

/** Cockpit de gouvernance de la startup (page d'accueil Startup Edition). */
export async function getAccueilStartup() {
  "use cache";
  cacheLife("hours");
  return accueilStartup;
}

/** Passeport de maturité investisseur de la startup. */
export async function getPasseportStartup() {
  "use cache";
  cacheLife("hours");
  return passeportStartup;
}
