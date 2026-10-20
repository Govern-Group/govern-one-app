import { cacheLife } from "next/cache";
import { compteurs, matriceRcm, planTests } from "@/mocks/data/controle-interne";

/** Compteurs des onglets du module Contrôle interne. */
export async function getCompteursControleInterne() {
  "use cache";
  cacheLife("hours");
  return compteurs;
}

/** Plan annuel des tests et exécution du test actif. */
export async function getPlanTests() {
  "use cache";
  cacheLife("hours");
  return planTests;
}

/** Matrice risques-contrôles (RCM) et recommandations Govern AI associées. */
export async function getMatriceRcm() {
  "use cache";
  cacheLife("hours");
  return matriceRcm;
}
