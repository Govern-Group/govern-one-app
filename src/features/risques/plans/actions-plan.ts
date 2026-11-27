"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";

export type EtatPlan = { erreur?: string; ok?: string; envoi?: number };

const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

const MESSAGES: Record<string, string> = {
  UTILISER_ACCEPTATION: "Pour accepter le risque, utilisez une demande d’acceptation, pas un plan.",
  RISK_STATUS_INVALID: "Le statut du risque ne permet pas cette opération (le risque doit être évalué).",
  PLAN_EXISTANT: "Ce risque a déjà un plan en cours : modifiez-le ou annulez-le.",
  CIBLE_INVALIDE: "Résiduel cible invalide : il doit être inférieur au résiduel actuel.",
  PLAN_INCOMPLET: "Plan incomplet : ajoutez au moins une action avant de l’activer.",
  PLAN_NON_CLOTURABLE: "Le plan ne peut pas être clos tant que ses actions ne sont pas terminées.",
};

/** Détails par champ renvoyés par l'API (422). */
function details(e: unknown): string {
  if (!(e instanceof ErreurApi)) return "";
  const d = e.details as Record<string, unknown> | null;
  const liste = [d?.fields, d?.errors, d?.details].find((x) => x && typeof x === "object");
  if (!liste) return "";
  const lignes = Array.isArray(liste)
    ? liste.map((x) => (typeof x === "string" ? x : [x?.field, x?.message ?? x?.reason].filter(Boolean).join(" : ")))
    : Object.entries(liste as Record<string, unknown>).map(([k, v]) => `${k} : ${String(v)}`);
  return lignes.length ? ` (${lignes.join(" ; ")})` : "";
}

function echec(e: unknown, envoi?: number): EtatPlan {
  unstable_rethrow(e);
  const code = e instanceof ErreurApi ? e.code : undefined;
  return { erreur: ((code && MESSAGES[code]) || libelleErreur(e)) + details(e), envoi };
}

const rafraichir = (riskId: string) => {
  revalidatePath(`/risques/${riskId}`);
  revalidatePath("/risques/plans");
  revalidatePath("/risques");
};

/** Crée un plan Brouillon : réduire (avec résiduel cible), transférer ou éviter. */
export async function creerPlan(etat: EtatPlan, form: FormData): Promise<EtatPlan> {
  const riskId = champ(form, "riskId");
  const option = champ(form, "option") as "reduce" | "transfer" | "avoid";
  const description = champ(form, "description");
  const minimum = option === "reduce" ? 20 : 100;
  if (description.length < minimum) return { erreur: `Description : ${minimum} caractères au moins pour cette stratégie.`, envoi: etat.envoi };
  const target = option === "reduce" ? { likelihood: Number(champ(form, "targetLikelihood")), impact: Number(champ(form, "targetImpact")) } : null;
  try {
    await api("POST /risks/{id}/plans", { params: { id: riskId }, body: { option, description, actionIds: [], target } });
    rafraichir(riskId);
    return { ok: "Plan créé au statut Brouillon : ajoutez ses actions puis activez-le.", envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Crée une action E08 liée au risque, puis l'ajoute au plan Brouillon. */
export async function ajouterActionPlan(etat: EtatPlan, form: FormData): Promise<EtatPlan> {
  const riskId = champ(form, "riskId");
  const planId = champ(form, "planId");
  const existantes = champ(form, "actionIds").split(",").filter(Boolean);
  const title = champ(form, "title");
  const ownerId = champ(form, "ownerId");
  const dueDate = champ(form, "dueDate");
  if (title.length < 5) return { erreur: "Intitulé : 5 caractères au moins.", envoi: etat.envoi };
  if (!ownerId) return { erreur: "Choisissez le responsable de l’action.", envoi: etat.envoi };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) return { erreur: "Choisissez une échéance.", envoi: etat.envoi };
  try {
    const action = (await api("POST /actions", {
      body: {
        entityId: champ(form, "entityId"),
        title,
        ownerId,
        dueDate,
        priority: (champ(form, "priority") || "medium") as "low" | "medium" | "high" | "critical",
        // L'OpenAPI décrit `origin: { kind }` ; l'API attend `origin: { type, id }` (origine risque).
        origin: { type: "risk", id: riskId } as unknown as { kind: "manual" },
      },
    })) as { _id?: string; id?: string };
    const actionId = action._id ?? action.id;
    if (!actionId) return { erreur: "Action créée, mais son identifiant n’a pas été renvoyé : rattachez-la manuellement.", envoi: etat.envoi };
    await api("PATCH /risks/{id}/plans/{planId}", { params: { id: riskId, planId }, body: { actionIds: [...existantes, actionId] } });
    rafraichir(riskId);
    return { ok: `Action « ${title} » créée et ajoutée au plan.`, envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Activer (Brouillon → actif, risque En traitement) ou clore (actif → clos, risque Évalué) un plan. */
export async function changerEtatPlan(etat: EtatPlan, form: FormData): Promise<EtatPlan> {
  const riskId = champ(form, "riskId");
  const planId = champ(form, "planId");
  const operation = champ(form, "operation");
  try {
    if (operation === "activer") {
      await api("POST /risks/{id}/plans/{planId}/activate", { params: { id: riskId, planId } });
      rafraichir(riskId);
      return { ok: "Plan activé : le risque passe En traitement.", envoi: (etat.envoi ?? 0) + 1 };
    }
    if (operation === "clore") {
      await api("POST /risks/{id}/plans/{planId}/close", { params: { id: riskId, planId } });
      rafraichir(riskId);
      return { ok: "Plan clos : le risque revient Évalué ; pensez à réviser sa cotation.", envoi: (etat.envoi ?? 0) + 1 };
    }
    const reason = champ(form, "reason");
    if (reason.length < 20) return { erreur: "Motif d’annulation : 20 caractères au moins.", envoi: etat.envoi };
    await api("POST /risks/{id}/plans/{planId}/cancel", { params: { id: riskId, planId }, body: { reason } });
    rafraichir(riskId);
    return { ok: "Plan annulé.", envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    return echec(e, etat.envoi);
  }
}
