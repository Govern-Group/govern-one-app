"use server";

import { api } from "@/lib/server/backend";
import { executerSpec, lecture, type SpecOperation } from "@/lib/server/operations";
import type { EtatOperation } from "@/features/risques/operation";

const v = (form: FormData, n: string) => String(form.get(n) ?? "").trim();
const liste = (s: string) =>
  s
    .split(/[,;\n]/)
    .map((x) => x.trim())
    .filter(Boolean);

/** Corps d’un modèle : champs simples, plus le JSON avancé (indicateurs, période, responsables) fusionné tel quel. */
const modele = (form: FormData) => {
  let avance: Record<string, unknown> = {};
  try {
    avance = v(form, "avance") ? (JSON.parse(v(form, "avance")) as Record<string, unknown>) : {};
  } catch {
    return "Paramètres avancés : JSON illisible.";
  }
  // Une valeur par case cochée (ou une liste séparée par des virgules).
  const entites = form.getAll("entityIds").flatMap((x) => liste(String(x)));
  if (entites.length < 2) return "Choisissez au moins deux entités.";
  const [kind, from, to] = [v(form, "periodKind"), v(form, "periodFrom"), v(form, "periodTo")];
  return {
    ...(v(form, "name") ? { name: v(form, "name") } : {}),
    ...(entites.length ? { scope: { entityIds: entites, includeChildren: form.get("includeChildren") === "on" } } : {}),
    ...(v(form, "presentationCurrency") ? { presentationCurrency: v(form, "presentationCurrency") } : {}),
    ...(v(form, "rateRule") ? { rateRule: v(form, "rateRule") } : {}),
    // Exigés par l’API (MODELE_INVALIDE sinon), bien que la documentation les donne pour facultatifs.
    ...(kind && from && to ? { period: { kind, from, to } } : {}),
    rounding: "iso4217-half-up",
    ...(v(form, "methodMismatch") ? { methodMismatch: v(form, "methodMismatch") } : {}),
    ...avance,
  };
};

const SPECS: Record<string, SpecOperation> = {
  creer: { route: "POST /consolidation/models", calcul: modele, ok: "Modèle créé en brouillon (version 1)." },
  modifier: {
    route: "PUT /consolidation/models/{id}",
    params: ["id"],
    calcul: modele,
    ok: "Brouillon du modèle modifié.",
    erreurs: { MODEL_FROZEN: "Ce modèle est approuvé : ouvrez une nouvelle version." },
  },
  "nouvelle-version": { route: "POST /consolidation/models/{id}/versions", params: ["id"], ok: "Nouvelle version ouverte en brouillon." },
  "demander-approbation": {
    route: "POST /consolidation/models/{id}/request-approval",
    params: ["id"],
    ok: "Approbation demandée.",
    erreurs: { RATE_MISSING: "Un taux de change manque pour une paire de devises du périmètre." },
  },
  approuver: {
    route: "POST /consolidation/models/{id}/approve",
    params: ["id"],
    ok: "Modèle approuvé.",
    erreurs: { SOD_VIOLATION: "Vous êtes l’auteur du modèle : une autre personne doit l’approuver." },
  },
  attestation: {
    route: "POST /consolidation/models/{id}/versions/{v}/attestation",
    params: ["id", "v"],
    corps: { reference: "s", firm: "s", date: "s" },
    requis: ["reference", "firm", "date"],
    ok: "Attestation déclarée (non vérifiée par Govern One).",
  },
  executer: {
    route: "POST /consolidation/models/{id}/runs",
    params: ["id"],
    corps: { asOf: "s", entityIds: "l" },
    ok: "Exécution lancée : son résultat est immuable.",
    erreurs: { METHOD_MISMATCH: "Les méthodes des entités ne concordent pas : l’exécution est bloquée par le modèle." },
  },
};

export async function operationConsolidation(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  return executerSpec(SPECS[v(form, "op")], etat, form, "/consolidation");
}

export async function lireModeleConsolidation(id: string) {
  return lecture(async () => {
    const [detail, executions] = await Promise.all([
      api("GET /consolidation/models/{id}", { params: { id } } as never),
      api("GET /consolidation/models/{id}/runs", { params: { id } } as never).catch(() => []),
    ]);
    return { detail, executions } as Record<string, unknown>;
  });
}

export async function lireExecution(id: string) {
  return lecture(async () => (await api("GET /consolidation/runs/{id}", { params: { id } } as never)) as unknown);
}
