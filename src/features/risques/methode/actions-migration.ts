"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";
import type { EtatOperation } from "../operation";

/*
 * Migration de méthode d’évaluation : aperçu (table de correspondance des niveaux), confirmation par un approbateur
 * distinct, retrait par le demandeur, confirmation des cotations proposées (par lot ou une à une), reconversion d’un montant.
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");
const liste = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[] } | null)?.items ?? [])) as Brut[];
const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();
const NIVEAU: Record<string, string> = { low: "Faible", moderate: "Modéré", high: "Élevé", critical: "Critique" };
const SENS: Record<string, string> = { up: "Hausse", raised: "Hausse", down: "Baisse", lowered: "Baisse", stable: "Stable", unchanged: "Stable" };

const MESSAGES: Record<string, string> = {
  MAPPING_INVALID: "La table de correspondance est invalide : chaque niveau source doit recevoir un niveau cible, dans l’ordre.",
  SOD_VIOLATION: "La migration doit être confirmée par un approbateur distinct du demandeur.",
  APERCU_PERIME: "L’aperçu a plus de 7 jours ou la méthode cible a été remplacée : préparez un nouvel aperçu.",
  VALIDATION_DISTINCTE_REQUISE: "Une cotation critique ne se confirme pas par lot : elle demande une validation distincte.",
  MFA_REQUIRED: "Une authentification forte récente est requise : reconnectez-vous avec votre second facteur.",
  MFA_RECENTE_REQUISE: "Une authentification forte récente est requise : reconnectez-vous avec votre second facteur.",
  TAUX_MANQUANT: "Aucun taux de change utilisable à la date d’origine : le montant ne peut pas être reconverti.",
  NOT_OFFICIAL: "Seule la cotation officielle peut être reconvertie.",
  NO_AMOUNT: "Cette cotation ne porte aucun montant.",
  REASON_REQUIRED: "Motif de 20 caractères au moins.",
};
const erreur = (e: unknown) => {
  const code = e instanceof ErreurApi ? e.code : undefined;
  return (code && MESSAGES[code]) || libelleErreur(e);
};
const suivant = (etat: EtatOperation, ok: string): EtatOperation => {
  revalidatePath("/risques/methode");
  return { ok, envoi: (etat.envoi ?? 0) + 1 };
};

const couple = (v: unknown) => {
  const c = (v ?? null) as Brut | null;
  if (!c) return "–";
  return `P${c.likelihood ?? "–"} × I${c.impact ?? "–"}${c.level ? ` • ${NIVEAU[texte(c.level)] ?? texte(c.level)}` : ""}`;
};

/** Préparer l’aperçu : `p0…pn` et `i0…in` portent le niveau cible de chaque niveau source. */
export async function previsualiserMigration(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const [fromKey, version] = champ(form, "source").split("@");
  const niveaux = (prefixe: string) =>
    [...form.keys()]
      .filter((k) => new RegExp(`^${prefixe}\\d+$`).test(k))
      .sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
      .map((k) => champ(form, k));
  const likelihood = niveaux("p");
  const impact = niveaux("i");
  if (!fromKey || !version) return { erreur: "Choisissez la version source.", envoi: etat.envoi };
  if ([...likelihood, ...impact].some((n) => !n)) return { erreur: "Chaque niveau source doit recevoir un niveau cible.", envoi: etat.envoi };
  try {
    await api("POST /risks/method-migrations", { body: { entityId: champ(form, "entityId"), fromKey, fromVersion: Number(version), mapping: { likelihood, impact } } });
    return suivant(etat, "Aperçu préparé, valable 7 jours. Aucune cotation n’est modifiée tant que la migration n’est pas confirmée.");
  } catch (e) {
    unstable_rethrow(e);
    const details = e instanceof ErreurApi && e.code === "MAPPING_INVALID" && e.details ? ` (${JSON.stringify(e.details)})` : "";
    return { erreur: erreur(e) + details, envoi: etat.envoi };
  }
}

export type LigneApercu = { riskId: string; reference: string; titre: string; avant: string; apres: string; sens: string };
export type CotationProposee = { id: string; riskId: string; reference: string; titre: string; couple: string; critique: boolean; enRetard: boolean; statut: string };
export type DetailMigration = { erreur?: string; apercu: LigneApercu[]; proposees: CotationProposee[]; brut?: string };

/** Détail : aperçu par risque et cotations proposées en attente (en retard au-delà de 90 jours, critiques à part). */
export async function lireMigration(migrationId: string): Promise<DetailMigration> {
  try {
    const m = ((await api("GET /risks/method-migrations/{migrationId}", { params: { migrationId } })) ?? {}) as Brut;
    const risque = (x: Brut) => ((x.risk ?? {}) as Brut) || {};
    const apercu = liste(m.preview ?? m.items ?? m.risks).map((x) => ({
      riskId: texte(x.riskId ?? risque(x).id),
      reference: texte(x.reference ?? risque(x).reference),
      titre: texte(x.title ?? risque(x).title),
      avant: couple(x.before ?? x.old ?? x.from),
      apres: couple(x.after ?? x.new ?? x.to),
      sens: SENS[texte(x.direction ?? x.trend ?? x.change)] ?? texte(x.direction ?? x.trend ?? x.change),
    }));
    const proposees = liste(m.proposed ?? m.assessments ?? m.proposedAssessments).map((x) => ({
      id: texte(x.id ?? x._id ?? x.assessmentId),
      riskId: texte(x.riskId ?? risque(x).id),
      reference: texte(x.reference ?? risque(x).reference),
      titre: texte(x.title ?? risque(x).title),
      couple: couple(x.inherent ?? x.after ?? x),
      critique: Boolean(x.critical ?? x.distinctValidation) || texte((x.inherent as Brut | undefined)?.level ?? x.level) === "critical",
      enRetard: Boolean(x.late ?? x.overdue),
      statut: texte(x.status),
    }));
    return { apercu, proposees };
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: libelleErreur(e), apercu: [], proposees: [] };
  }
}

export async function confirmerMigration(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  try {
    await api("POST /risks/method-migrations/{migrationId}/confirm", { params: { migrationId: champ(form, "migrationId") } });
    return suivant(etat, "Migration confirmée : une cotation proposée est créée par risque ; la cotation officielle reste celle de l’ancienne méthode jusqu’à confirmation.");
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: erreur(e), envoi: etat.envoi };
  }
}

export async function retirerMigration(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const reason = champ(form, "reason");
  if (reason.length < 20) return { erreur: MESSAGES.REASON_REQUIRED, envoi: etat.envoi };
  try {
    await api("POST /risks/method-migrations/{migrationId}/withdraw", { params: { migrationId: champ(form, "migrationId") }, body: { reason } });
    return suivant(etat, "Migration retirée : les cotations proposées sont retirées, les cotations officielles sont inchangées.");
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: erreur(e), envoi: etat.envoi };
  }
}

/** Confirmer par lot (1 à 200, jamais une cotation critique). */
export async function confirmerCotations(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const assessmentIds = form.getAll("assessmentIds").map(String).filter(Boolean);
  if (assessmentIds.length === 0 || assessmentIds.length > 200) return { erreur: "Sélectionnez de 1 à 200 cotations proposées.", envoi: etat.envoi };
  try {
    await api("POST /risks/method-migrations/{migrationId}/confirm-assessments", { params: { migrationId: champ(form, "migrationId") }, body: { assessmentIds } });
    return suivant(
      etat,
      `${assessmentIds.length} cotation${assessmentIds.length > 1 ? "s" : ""} confirmée${assessmentIds.length > 1 ? "s" : ""} : elle${assessmentIds.length > 1 ? "s deviennent" : " devient"} officielle${assessmentIds.length > 1 ? "s" : ""}.`,
    );
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: erreur(e), envoi: etat.envoi };
  }
}

/** Confirmer une cotation proposée depuis la fiche du risque. */
export async function confirmerCotation(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const id = champ(form, "riskId");
  try {
    await api("POST /risks/{id}/assessments/{assessmentId}/confirm", { params: { id, assessmentId: champ(form, "assessmentId") } });
    revalidatePath(`/risques/${id}`);
    return suivant(etat, "Cotation proposée confirmée : elle devient la cotation officielle.");
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: erreur(e), envoi: etat.envoi };
  }
}

/** Reconvertir le montant de la cotation officielle avec la table de taux en vigueur à la date d’origine. */
export async function reconvertirMontant(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const id = champ(form, "riskId");
  const reason = champ(form, "reason");
  if (reason.length < 20) return { erreur: MESSAGES.REASON_REQUIRED, envoi: etat.envoi };
  try {
    await api("POST /risks/{id}/assessments/{assessmentId}/restate", { params: { id, assessmentId: champ(form, "assessmentId") }, body: { reason } });
    revalidatePath(`/risques/${id}`);
    return { ok: "Montant reconverti : un nouvel instantané est créé avec les mêmes niveaux.", envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: erreur(e), envoi: etat.envoi };
  }
}
