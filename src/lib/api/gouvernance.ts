import { cacheLife } from "next/cache";
import { espacePolitiques, espaceReunions, sousSections } from "@/mocks/data/gouvernance";

/** Sous-sections du module Gouvernance (onglets et compteurs). */
export async function getSousSectionsGouvernance() {
  "use cache";
  cacheLife("hours");
  return sousSections;
}

/** Séances des instances délibérantes, ordres du jour et décisions. */
export async function getEspaceReunions() {
  "use cache";
  cacheLife("hours");
  return espaceReunions;
}

/** Référentiel des politiques, chartes et procédures, avec circuits de validation et attestations. */
export async function getEspacePolitiques() {
  "use cache";
  cacheLife("hours");
  return espacePolitiques;
}
