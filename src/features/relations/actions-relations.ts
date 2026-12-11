"use server";

import { api } from "@/lib/server/backend";
import { executerSpec, lecture, type SpecOperation } from "@/lib/server/operations";
import type { EtatOperation } from "@/features/risques/operation";

const v = (form: FormData, n: string) => String(form.get(n) ?? "").trim();

const SPECS: Record<string, SpecOperation> = {
  "regle-proposer": {
    route: "POST /chain-rules",
    corps: { key: "s", label: "s", types: "l", reason: "s" },
    requis: ["key", "types"],
    motifs: ["reason"],
    ok: "Règle de chaîne proposée : elle doit être approuvée par une autre personne.",
    erreurs: { CHAIN_RULE_INVALID: "Règle invalide : vérifiez la suite des types d’objets." },
  },
  "regle-approuver": {
    route: "POST /chain-rules/{key}/approve",
    params: ["key"],
    ok: "Règle de chaîne approuvée.",
    erreurs: { SOD_VIOLATION: "Vous avez proposé cette règle : une autre personne doit l’approuver." },
  },
};

export async function operationRelations(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  return executerSpec(SPECS[v(form, "op")], etat, form, "/relations");
}

/** Carte centrée sur un objet (`type:id`), avec sa liste indentée. */
export async function lireCarte(centre: string, profondeur: string) {
  return lecture(async () => (await api("GET /relations-map", { query: { center: centre, depth: Number(profondeur) || 2 } } as never)) as unknown);
}
