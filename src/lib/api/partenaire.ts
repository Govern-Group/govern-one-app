import { cacheLife } from "next/cache";
import { cohorte, partenaire, programmeCommissions } from "@/mocks/data/partenaire";

/** Partenaire connecté (incubateur). */
export async function getPartenaire() {
  "use cache";
  cacheLife("hours");
  return partenaire;
}

/** Cohorte suivie par le partenaire, avec ses startups. */
export async function getCohorte() {
  "use cache";
  cacheLife("hours");
  return cohorte;
}

/** Relevé des commissions et rétributions du partenaire. */
export async function getProgrammeCommissions() {
  "use cache";
  cacheLife("hours");
  return programmeCommissions;
}
