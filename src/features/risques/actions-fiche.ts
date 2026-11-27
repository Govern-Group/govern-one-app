"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";
import type { RiskStatusDto, UpdateRiskDto } from "@/types/api.gen";

export type EtatFiche = { erreur?: string; ok?: string; envoi?: number };

const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

const MESSAGES: Record<string, string> = {
  RISK_STATUS_INVALID: "Ce changement de statut n’est pas autorisé depuis le statut actuel.",
  TRANSITION_INVALIDE: "Ce changement de statut n’est pas autorisé depuis le statut actuel.",
  MOTIF_REQUIS: "Motif requis : 20 caractères au moins.",
  SOD_VIOLATION: "Séparation des tâches : la validation doit venir d’une autre personne que l’auteur de la cotation.",
  NOT_RISK_OWNER: "Seul le propriétaire du risque ou un valideur de son périmètre peut faire cette opération.",
  PERMISSION_DENIED: "Vous n’avez pas le droit requis pour cette opération.",
  RISK_DUPLICATE: "Un risque identique existe déjà.",
  LIEN_EXISTANT: "Ce lien existe déjà.",
};

function echec(e: unknown, envoi?: number): EtatFiche {
  unstable_rethrow(e);
  const code = e instanceof ErreurApi ? e.code : undefined;
  return { erreur: (code && MESSAGES[code]) || libelleErreur(e), envoi };
}

function reussite(riskId: string, ok: string, etat: EtatFiche): EtatFiche {
  revalidatePath(`/risques/${riskId}`);
  revalidatePath("/risques");
  return { ok, envoi: (etat.envoi ?? 0) + 1 };
}

/** Modifie la description du risque : seuls les champs changés sont envoyés (nouvelle version). */
export async function modifierRisque(etat: EtatFiche, form: FormData): Promise<EtatFiche> {
  const riskId = champ(form, "riskId");
  const champs = ["title", "cause", "event", "consequence", "categoryCode", "processId", "ownerId"] as const;
  const body: UpdateRiskDto = {};
  for (const c of champs) {
    const v = champ(form, c);
    if (v && v !== champ(form, `avant-${c}`)) body[c] = v;
  }
  if (!Object.keys(body).length) return { erreur: "Aucune modification à enregistrer.", envoi: etat.envoi };
  if (body.title !== undefined && body.title.length < 5) return { erreur: "Intitulé : 5 caractères au moins.", envoi: etat.envoi };
  for (const [c, libelle] of [
    ["cause", "Cause"],
    ["event", "Événement"],
    ["consequence", "Conséquence"],
  ] as const) {
    const v = body[c];
    if (v !== undefined && v.length < 10) return { erreur: `${libelle} : 10 caractères au moins.`, envoi: etat.envoi };
  }
  try {
    await api("PATCH /risks/{id}", { params: { id: riskId }, body });
    return reussite(riskId, "Risque modifié : une nouvelle version est tracée dans l’historique.", etat);
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Change le statut ; motif de 20 caractères pour clore ou rouvrir. */
export async function changerStatut(etat: EtatFiche, form: FormData): Promise<EtatFiche> {
  const riskId = champ(form, "riskId");
  const status = champ(form, "status") as RiskStatusDto["status"];
  const reason = champ(form, "reason");
  if (!status) return { erreur: "Choisissez le nouveau statut.", envoi: etat.envoi };
  if ((status === "closed" || champ(form, "statutActuel") === "closed") && reason.length < 20) return { erreur: "Motif : 20 caractères au moins pour clore ou rouvrir.", envoi: etat.envoi };
  try {
    await api("POST /risks/{id}/status", { params: { id: riskId }, body: { status, ...(reason ? { reason } : {}) } });
    return reussite(riskId, "Statut du risque mis à jour.", etat);
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Valide (autre personne que l’auteur) ou refuse (motif de 20 caractères) une cotation en attente. */
export async function deciderCotation(etat: EtatFiche, form: FormData): Promise<EtatFiche> {
  const riskId = champ(form, "riskId");
  const assessmentId = champ(form, "assessmentId");
  try {
    if (champ(form, "operation") === "valider") {
      await api("POST /risks/{id}/assessments/{assessmentId}/validate", { params: { id: riskId, assessmentId } });
      return reussite(riskId, "Cotation validée : elle devient la cotation officielle du risque.", etat);
    }
    const reason = champ(form, "reason");
    if (reason.length < 20) return { erreur: "Motif du refus : 20 caractères au moins.", envoi: etat.envoi };
    await api("POST /risks/{id}/assessments/{assessmentId}/refuse", { params: { id: riskId, assessmentId }, body: { reason } });
    return reussite(riskId, "Cotation refusée : la cotation officielle précédente reste en vigueur.", etat);
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Écarte un signal de réévaluation (motif de 20 caractères). */
export async function ecarterSignal(etat: EtatFiche, form: FormData): Promise<EtatFiche> {
  const riskId = champ(form, "riskId");
  const signalId = champ(form, "signalId");
  const reason = champ(form, "reason");
  if (reason.length < 20) return { erreur: "Motif : 20 caractères au moins.", envoi: etat.envoi };
  try {
    await api("POST /risks/{id}/signals/{signalId}/dismiss", { params: { id: riskId, signalId }, body: { reason } });
    return reussite(riskId, "Signal écarté : le motif est conservé dans l’historique.", etat);
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Rattache une obligation réglementaire au risque. */
export async function lierObligation(etat: EtatFiche, form: FormData): Promise<EtatFiche> {
  const riskId = champ(form, "riskId");
  const targetId = champ(form, "targetId");
  if (!targetId) return { erreur: "Choisissez une obligation.", envoi: etat.envoi };
  try {
    await api("POST /risks/{id}/links", { params: { id: riskId }, body: { targetType: "obligation", targetId } });
    return reussite(riskId, "Obligation rattachée au risque.", etat);
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Retire un lien (motif de 20 caractères). */
export async function retirerLien(etat: EtatFiche, form: FormData): Promise<EtatFiche> {
  const riskId = champ(form, "riskId");
  const linkId = champ(form, "linkId");
  const reason = champ(form, "reason");
  if (reason.length < 20) return { erreur: "Motif : 20 caractères au moins.", envoi: etat.envoi };
  try {
    await api("POST /risks/{id}/links/{linkId}/remove", { params: { id: riskId, linkId }, body: { reason } });
    return reussite(riskId, "Lien retiré.", etat);
  } catch (e) {
    return echec(e, etat.envoi);
  }
}
