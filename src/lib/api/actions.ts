import { cacheLife } from "next/cache";
import { actions, totalActionsPlan } from "@/mocks/data/actions";

/** Actions prioritaires (non terminées), triées par échéance. */
export async function getActionsPrioritaires(limite = 5) {
  "use cache";
  cacheLife("hours");
  return { actions: actions.filter((a) => a.statut !== "termine").slice(0, limite), total: totalActionsPlan };
}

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
