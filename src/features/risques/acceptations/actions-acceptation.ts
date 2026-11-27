"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";

export type EtatAcceptation = { erreur?: string; ok?: string; envoi?: number };

const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

const MESSAGES: Record<string, string> = {
  JUSTIFICATION_REQUISE: "Justification : 100 caractères au moins.",
  DUREE_INVALIDE: "Date de fin invalide : elle doit être future et à 12 mois au plus.",
  COTATION_ABSENTE: "Cotez d’abord le risque : l’acceptation porte sur son résiduel officiel.",
  RISK_STATUS_INVALID: "Le statut du risque ne permet pas de demander son acceptation (un plan est peut-être en cours).",
  SOD_VIOLATION: "Séparation des tâches : l’approbateur doit être une autre personne que le demandeur.",
  DECISION_REQUISE: "Niveau Critique : l’acceptation exige une décision d’instance (Gouvernance).",
  ACCEPTATION_FIGEE: "Une acceptation approuvée ne se modifie ni ne se prolonge : révoquez-la puis faites une nouvelle demande.",
  PERMISSION_DENIED: "Vous n’avez pas le rôle requis pour cette opération (propriétaire ou valideur selon le niveau).",
};

function echec(e: unknown, envoi?: number): EtatAcceptation {
  unstable_rethrow(e);
  const code = e instanceof ErreurApi ? e.code : undefined;
  return { erreur: (code && MESSAGES[code]) || libelleErreur(e), envoi };
}

const rafraichir = (riskId: string) => {
  revalidatePath(`/risques/${riskId}`);
  revalidatePath("/risques");
};

/** Demande d'acceptation : justification (100 caractères) et date de fin à 12 mois au plus. */
export async function demanderAcceptation(etat: EtatAcceptation, form: FormData): Promise<EtatAcceptation> {
  const riskId = champ(form, "riskId");
  const justification = champ(form, "justification");
  const endDate = champ(form, "endDate");
  if (justification.length < 100) return { erreur: `Justification : 100 caractères au moins (${justification.length} saisis).`, envoi: etat.envoi };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(endDate)) return { erreur: "Choisissez la date de fin de l’acceptation.", envoi: etat.envoi };
  try {
    await api("POST /risks/{id}/acceptances", { params: { id: riskId }, body: { justification, endDate } });
    rafraichir(riskId);
    return { ok: "Demande d’acceptation envoyée : elle attend l’approbation d’une autre personne.", envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Approuver (autre personne que le demandeur) ou révoquer (motif de 20 caractères) une acceptation. */
export async function deciderAcceptation(etat: EtatAcceptation, form: FormData): Promise<EtatAcceptation> {
  const riskId = champ(form, "riskId");
  const acceptanceId = champ(form, "acceptanceId");
  try {
    if (champ(form, "operation") === "approuver") {
      const decisionId = champ(form, "decisionId");
      await api("POST /risks/{id}/acceptances/{acceptanceId}/approve", { params: { id: riskId, acceptanceId }, body: decisionId ? { decisionId } : {} });
      rafraichir(riskId);
      return { ok: "Acceptation approuvée : le risque passe Accepté jusqu’à la date de fin.", envoi: (etat.envoi ?? 0) + 1 };
    }
    const reason = champ(form, "reason");
    if (reason.length < 20) return { erreur: "Motif de révocation : 20 caractères au moins.", envoi: etat.envoi };
    await api("POST /risks/{id}/acceptances/{acceptanceId}/revoke", { params: { id: riskId, acceptanceId }, body: { reason } });
    rafraichir(riskId);
    return { ok: "Acceptation révoquée : le risque est à réexaminer.", envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    return echec(e, etat.envoi);
  }
}
