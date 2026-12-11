"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";
import { deposerFichierPreuve, TAILLE_MAX_PREUVE } from "@/lib/server/depot-preuve";
import type { CreateActionDto } from "@/types/api.gen";

export type EtatOperation = { erreur?: string; ok?: string; envoi?: number };

const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

const MESSAGES: Record<string, string> = {
  SOD_VIOLATION: "Séparation des tâches : vous ne pouvez pas viser la clôture d’une action dont vous êtes responsable ou que vous avez proposée.",
  PERMISSION_DENIED: "Vous n’avez pas le droit requis pour cette opération.",
  ACTION_NOT_ACCEPTED: "Acceptez d’abord l’action avant d’en déclarer l’avancement.",
};

function echec(e: unknown, envoi?: number): EtatOperation {
  unstable_rethrow(e);
  const code = e instanceof ErreurApi ? e.code : undefined;
  return { erreur: (code && MESSAGES[code]) || libelleErreur(e), envoi };
}

const reussite = (etat: EtatOperation, ok: string): EtatOperation => {
  revalidatePath("/actions");
  return { ok, envoi: (etat.envoi ?? 0) + 1 };
};

const refus = (etat: EtatOperation, erreur: string): EtatOperation => ({ erreur, envoi: etat.envoi });

/** Accepter ou refuser une action reçue (motif de refus : 20 caractères). */
export async function repondreAction(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const id = champ(form, "actionId");
  const accept = champ(form, "accept") === "oui";
  const reason = champ(form, "reason");
  if (!accept && reason.length < 20) return refus(etat, "Motif de refus : 20 caractères au moins.");
  try {
    await api("POST /actions/{id}/respond", { params: { id }, body: { accept, reason: accept ? undefined : reason } });
    return reussite(etat, accept ? "Action acceptée : elle est désormais à votre charge." : "Action refusée : son créateur est notifié.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Point d’avancement (statut, pourcentage, commentaire). */
export async function declarerAvancement(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const id = champ(form, "actionId");
  const text = champ(form, "text");
  const statut = champ(form, "status");
  const progression = champ(form, "progress");
  const status = statut === "open" || statut === "in-progress" || statut === "blocked" ? statut : undefined;
  if (!text) return refus(etat, "Saisissez le point d’avancement.");
  if (status === "blocked" && text.length < 20) return refus(etat, "Blocage : décrivez-le en 20 caractères au moins.");
  const progress = progression === "" ? undefined : Number(progression);
  if (progress !== undefined && (!Number.isFinite(progress) || progress < 0 || progress > 100)) return refus(etat, "Avancement : entre 0 et 100 %.");
  try {
    await api("POST /actions/{id}/progress", { params: { id }, body: { status, progress, text } });
    return reussite(etat, "Point d’avancement publié au fil de l’action.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Reporter l’échéance (motif obligatoire, tracé). */
export async function reporterAction(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const id = champ(form, "actionId");
  const dueDate = champ(form, "dueDate");
  const reason = champ(form, "reason");
  if (!dueDate) return refus(etat, "Choisissez la nouvelle échéance.");
  if (reason.length < 10) return refus(etat, "Motif du report : 10 caractères au moins.");
  try {
    await api("POST /actions/{id}/postpone", { params: { id }, body: { dueDate, reason } });
    return reussite(etat, "Échéance reportée : le report est tracé dans l’historique.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Dépose un fichier comme preuve de l’entité et le lie à l’action ; rend l’identifiant de la preuve. */
async function deposerPreuve(fichier: File, entityId: string, actionId: string) {
  const { id } = await deposerFichierPreuve(fichier, entityId);
  await api("POST /evidence/{id}/links", { params: { id }, body: { type: "action", id: actionId } }).catch((e: unknown) => {
    unstable_rethrow(e);
    // Déjà liée (doublon) : la clôture peut tout de même la citer.
    if (!(e instanceof ErreurApi && e.statut === 409)) throw e;
  });
  return id;
}

/** Proposer la clôture : synthèse et au moins une preuve (déposée ici ou déjà liée) ; le visa revient à une autre personne. */
export async function proposerCloture(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const id = champ(form, "actionId");
  const entityId = champ(form, "entityId");
  const summary = champ(form, "summary");
  const existantes = form.getAll("evidenceIds").map(String).filter(Boolean);
  const fichiers = form.getAll("fichiers").filter((f): f is File => f instanceof File && f.size > 0);
  if (summary.length < 20) return refus(etat, "Synthèse de clôture : 20 caractères au moins.");
  if (!existantes.length && !fichiers.length) return refus(etat, "Joignez au moins une preuve (fichier PDF, image, DOCX, XLSX, CSV ou TXT).");
  const tropGros = fichiers.find((f) => f.size > TAILLE_MAX_PREUVE);
  if (tropGros) return refus(etat, `« ${tropGros.name} » dépasse 25 Mo.`);
  try {
    const deposees: string[] = [];
    for (const fichier of fichiers) deposees.push(await deposerPreuve(fichier, entityId, id));
    await api("POST /actions/{id}/closure", { params: { id }, body: { summary, evidenceIds: [...new Set([...existantes, ...deposees])] } });
    return reussite(etat, "Clôture proposée : l’action attend le visa de la conformité.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Viser ou refuser la clôture proposée (séparation des tâches côté API). */
export async function viserCloture(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const id = champ(form, "actionId");
  const accept = champ(form, "accept") === "oui";
  const reason = champ(form, "reason");
  if (!accept && reason.length < 20) return refus(etat, "Motif du refus : 20 caractères au moins.");
  try {
    await api("POST /actions/{id}/validate", { params: { id }, body: { accept, reason: accept ? undefined : reason } });
    return reussite(etat, accept ? "Clôture visée : l’action est clôturée." : "Clôture refusée : l’action revient à son responsable.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Publier un brouillon (notifie le responsable). */
export async function publierAction(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const id = champ(form, "actionId");
  try {
    await api("POST /actions/{id}/publish", { params: { id } });
    return reussite(etat, "Action publiée : son responsable est notifié.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Annuler l’action (motif obligatoire). */
export async function annulerAction(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const id = champ(form, "actionId");
  const reason = champ(form, "reason");
  if (reason.length < 10) return refus(etat, "Motif d’annulation : 10 caractères au moins.");
  try {
    await api("POST /actions/{id}/cancel", { params: { id }, body: { reason } });
    return reussite(etat, "Action annulée.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Créer une action libre (publiée, ou brouillon visible du seul créateur). */
export async function creerAction(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const title = champ(form, "title");
  const entityId = champ(form, "entityId");
  const ownerId = champ(form, "ownerId");
  const dueDate = champ(form, "dueDate");
  const priorite = champ(form, "priority");
  const texte = champ(form, "description");
  const priority = priorite === "low" || priorite === "medium" || priorite === "high" || priorite === "critical" ? priorite : undefined;
  if (texte.length > 5000) return refus(etat, "Description : 5 000 caractères au plus.");
  if (title.length < 5) return refus(etat, "Intitulé : 5 caractères au moins.");
  if (!entityId || !ownerId || !dueDate) return refus(etat, "Entité, responsable et échéance sont obligatoires.");
  try {
    await api("POST /actions", { body: { title, entityId, ownerId, dueDate, priority, draft: form.get("draft") === "on", description: (texte || undefined) as CreateActionDto["description"] } });
    return reussite(etat, form.get("draft") === "on" ? "Brouillon créé : publiez-le pour notifier le responsable." : "Action créée : son responsable est notifié.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Réaffecter l’action à un autre responsable (créateur ou valideur, motif de 20 caractères). */
export async function reaffecterAction(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const id = champ(form, "actionId");
  const ownerId = champ(form, "ownerId");
  const reason = champ(form, "reason");
  if (!ownerId) return refus(etat, "Choisissez le nouveau responsable.");
  if (reason.length < 20) return refus(etat, "Motif de réaffectation : 20 caractères au moins.");
  try {
    await api("POST /actions/{id}/reassign", { params: { id }, body: { ownerId, reason } });
    return reussite(etat, "Action réaffectée : le nouveau responsable doit l’accepter.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Utilisateurs actifs, pour le choix d’un nouveau responsable. */
export async function lireResponsablesActifs(): Promise<{ value: string; label: string }[]> {
  try {
    const utilisateurs = (await api("GET /users")) as { _id: string; name: string; status?: string }[];
    return utilisateurs.filter((u) => u.status === "active").map((u) => ({ value: u._id, label: u.name }));
  } catch (e) {
    unstable_rethrow(e);
    return [];
  }
}
