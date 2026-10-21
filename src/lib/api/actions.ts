import { cacheLife } from "next/cache";
import { actions, mesActions, totalActionsPlan } from "@/mocks/data/actions";

/** Actions prioritaires (non terminées), triées par échéance. */
export async function getActionsPrioritaires(limite = 5) {
  "use cache";
  cacheLife("hours");
  return { actions: actions.filter((a) => a.statut !== "termine").slice(0, limite), total: totalActionsPlan };
}

/** Toutes les actions du plan suivies au tableau de bord. */
export async function getActions() {
  "use cache";
  cacheLife("hours");
  return actions;
}

export async function getAction(id: string) {
  "use cache";
  cacheLife("hours");
  return actions.find((a) => a.id === id) ?? null;
}

/** File de travail de l'écran « Mes actions » : indicateurs, compteurs d'onglets, actions et détails. */
export async function getMesActions() {
  "use cache";
  cacheLife("hours");
  return mesActions;
}
