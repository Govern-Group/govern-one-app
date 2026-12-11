import { cacheLife } from "next/cache";
import { registreTiers } from "@/mocks/data/tiers";
import { ongletsTiers } from "@/mocks/data/tiers-onglets";

/** Registre des tiers et prestataires critiques (TPRM). */
export async function getRegistreTiers() {
  "use cache";
  cacheLife("hours");
  return registreTiers;
}

/** Tiers du registre, par identifiant (ex. « TIER-4092 »). */
export async function getTiers(id: string) {
  "use cache";
  cacheLife("hours");
  return registreTiers.tiers.find((t) => t.id === id) ?? null;
}

/** Onglets Due diligences, Questionnaires, Contrats & SLA et Alertes (démonstration). */
export async function getOngletsTiers() {
  "use cache";
  cacheLife("hours");
  return ongletsTiers;
}
