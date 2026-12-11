import { cacheLife } from "next/cache";
import { modeApi } from "@/lib/server/backend";
import { actions, mesActions, suiviActions, totalActionsPlan } from "@/mocks/data/actions";
import { getMesActionsReelles } from "./actions-reelles";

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
  return modeApi() ? getMesActionsReelles() : getMesActionsMock();
}

async function getMesActionsMock() {
  "use cache";
  cacheLife("hours");
  return mesActions;
}

/** Onglets « Reports demandés » et « Suivies par moi » (données de démonstration). */
export async function getSuiviActions() {
  "use cache";
  cacheLife("hours");
  return suiviActions;
}
