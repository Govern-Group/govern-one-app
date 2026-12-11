"use server";

import { api } from "@/lib/server/backend";
import { executerSpec, lecture, type SpecOperation } from "@/lib/server/operations";
import type { EtatOperation } from "@/features/risques/operation";

const v = (form: FormData, n: string) => String(form.get(n) ?? "").trim();
const CHAMPS_SCENARIO = { entityId: "s", title: "s", event: "s", causes: "s", consequences: "s", assumptions: "s", horizonMonths: "n", ownerId: "s", riskIds: "l", controlIds: "l" } as const;

const SPECS: Record<string, SpecOperation> = {
  creer: { route: "POST /risk-scenarios", corps: { ...CHAMPS_SCENARIO }, requis: ["title"], ok: "Scénario créé en brouillon (version 1)." },
  "trame-ia": {
    route: "POST /risk-scenarios/ai-draft",
    corps: { entityId: "s", riskIds: "l", ownerId: "s" },
    requis: ["entityId", "riskIds", "ownerId"],
    ok: "Trame proposée par Govern AI : brouillon sans chiffre, à compléter et valider.",
  },
  modifier: {
    route: "PATCH /risk-scenarios/{id}",
    params: ["id"],
    corps: { ...CHAMPS_SCENARIO },
    ok: "Brouillon modifié.",
    erreurs: { SCENARIO_FIGE: "Ce scénario est validé : ouvrez une nouvelle version." },
  },
  valider: {
    route: "POST /risk-scenarios/{id}/validate",
    params: ["id"],
    ok: "Scénario validé et figé.",
    erreurs: { SOD_VIOLATION: "Vous avez rédigé ce scénario : une autre personne doit le valider." },
  },
  "nouvelle-version": { route: "POST /risk-scenarios/{id}/versions", params: ["id"], ok: "Nouvelle version ouverte en brouillon." },
  archiver: { route: "POST /risk-scenarios/{id}/archive", params: ["id"], corps: { reason: "s" }, motifs: ["reason"], ok: "Scénario archivé." },
  estimer: {
    route: "POST /risk-scenarios/{id}/estimates/{dimension}",
    params: ["id", "dimension"],
    corps: { low: "n", probable: "n", high: "n", source: "s" },
    requis: ["source"],
    ok: "Estimation enregistrée.",
  },
  "variables-perte": { route: "POST /risk-scenarios/{id}/loss-variables", params: ["id"], corps: { variables: "l" }, requis: ["variables"], ok: "Variables de perte enregistrées." },
};

/** Point d’entrée unique des opérations sur les scénarios (champ caché `op`). */
export async function operationScenario(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  return executerSpec(SPECS[v(form, "op")], etat, form, "/risques/scenarios");
}

const p = (id: string) => ({ params: { id } }) as never;

export async function lireScenario(id: string) {
  return lecture(async () => {
    const [detail, quantification] = await Promise.all([api("GET /risk-scenarios/{id}", p(id)), api("GET /risk-scenarios/{id}/quantification", p(id)).catch(() => null)]);
    return { detail, quantification } as Record<string, unknown>;
  });
}

/** Calculs à la demande : sensibilité, Monte-Carlo, stress test, comparaison. */
export async function calculScenario(type: "sensibilite" | "monte-carlo" | "stress" | "comparer", id: string, valeur: string) {
  return lecture(async () => {
    const liste = valeur
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);
    if (type === "sensibilite") return (await api("POST /risk-scenarios/{id}/sensitivity", { params: { id }, body: { params: liste } } as never)) as unknown;
    if (type === "monte-carlo") return (await api("POST /risk-scenarios/{id}/monte-carlo", { params: { id }, body: { iterations: Number(valeur) || 10000 } } as never)) as unknown;
    if (type === "stress") return (await api("POST /risk-scenarios/stress/{shockCode}", { params: { shockCode: valeur }, body: id ? { scenarioId: id } : {} } as never)) as unknown;
    return (await api("POST /risk-scenarios/compare", { body: { ids: liste } } as never)) as unknown;
  });
}
