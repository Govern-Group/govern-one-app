"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";
import { memoriserLangue } from "@/lib/server/langue";
import type { EtatOperation } from "@/features/risques/operation";

/*
 * Réglages de l’organisation : accès exceptionnels du support, langue, IA, sous-traitants, sortie du service.
 */

const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

const MESSAGES: Record<string, string> = {
  ACCESS_REQUEST_CLOSED: "La demande est close ou a expiré (24 heures) : elle ne peut plus être décidée.",
  LANGUAGE_NOT_SUPPORTED: "Langues admises : français et anglais.",
  RECENT_MFA_REQUIRED: "Confirmez d’abord votre second facteur (action sensible).",
  POLICY_NOT_ACCEPTED: "Acceptez la version en vigueur de la politique d’usage des données par l’IA.",
  PROVIDER_NOT_APPROVED: "Ce fournisseur n’est pas approuvé pour cette région.",
};

function echec(e: unknown, etat: EtatOperation): EtatOperation {
  unstable_rethrow(e);
  const code = e instanceof ErreurApi ? e.code : undefined;
  return { erreur: (code && MESSAGES[code]) || libelleErreur(e), envoi: etat.envoi };
}
const reussite = (etat: EtatOperation, ok: string, ...chemins: string[]): EtatOperation => {
  for (const c of chemins) revalidatePath(c);
  return { ok, envoi: (etat.envoi ?? 0) + 1 };
};
const motif = (form: FormData, nom = "reason") => champ(form, nom);

/* ------------------------------------------------ Accès exceptionnels du support */

export async function deciderAcces(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const id = champ(form, "id");
  const decision = champ(form, "decision");
  try {
    if (decision === "approve") {
      await api("POST /access-requests/{id}/approve", { params: { id } });
      return reussite(etat, "Accès approuvé : il s’ouvre pour la durée et le périmètre demandés.", "/administration/securite");
    }
    if (decision === "deny") {
      const reason = motif(form);
      if (reason.length < 10) return { erreur: "Motif de refus : 10 caractères au moins.", envoi: etat.envoi };
      await api("POST /access-requests/{id}/deny", { params: { id }, body: { reason } });
      return reussite(etat, "Accès refusé.", "/administration/securite");
    }
    await api("POST /access-requests/{id}/revoke", { params: { id } });
    return reussite(etat, "Accès révoqué : les sessions du support sont fermées immédiatement.", "/administration/securite");
  } catch (e) {
    return echec(e, etat);
  }
}

/* ------------------------------------------------ Langue */

export async function changerLangue(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const language = champ(form, "language") as "fr" | "en";
  const portee = champ(form, "portee");
  try {
    if (portee === "organisation") await api("PUT /organization/language", { body: { language } });
    else {
      await api("PUT /preferences/language", { body: { language } });
      await memoriserLangue(language);
    }
    return reussite(
      etat,
      portee === "organisation" ? "Langue par défaut de l’organisation enregistrée." : "Langue enregistrée : messages et envois suivent ce choix.",
      "/profil",
      "/administration/securite",
    );
  } catch (e) {
    return echec(e, etat);
  }
}

/* ------------------------------------------------ IA */

export async function activerIa(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const providerKey = champ(form, "providerKey");
  const region = champ(form, "region");
  const retention = champ(form, "retention");
  const acceptPolicyVersion = Number(champ(form, "acceptPolicyVersion"));
  const functions = form.getAll("functions").map(String).filter(Boolean);
  if (!providerKey || !region || !retention) return { erreur: "Choisissez le fournisseur, la région et la rétention.", envoi: etat.envoi };
  if (form.get("accepte") !== "on") return { erreur: MESSAGES.POLICY_NOT_ACCEPTED, envoi: etat.envoi };
  try {
    await api("POST /ai/enable", { body: { providerKey, region, retention, acceptPolicyVersion, ...(functions.length ? { functions } : {}) } });
    return reussite(etat, "IA activée pour l’organisation.", "/administration/ia");
  } catch (e) {
    return echec(e, etat);
  }
}

export async function desactiverIa(etat: EtatOperation): Promise<EtatOperation> {
  try {
    await api("POST /ai/disable");
    return reussite(etat, "IA désactivée : plus aucune donnée n’est transmise au fournisseur.", "/administration/ia");
  } catch (e) {
    return echec(e, etat);
  }
}

export async function approuverEntrainement(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const reference = champ(form, "reference");
  const version = champ(form, "version");
  if (!reference || !version) return { erreur: "Référence et version de l’engagement sont obligatoires.", envoi: etat.envoi };
  try {
    await api("POST /ai/training", { body: { reference, version } });
    return reussite(etat, "Engagement approuvé côté client ; la levée exige aussi l’approbation de Govern One.", "/administration/ia");
  } catch (e) {
    return echec(e, etat);
  }
}

/* ------------------------------------------------ Sous-traitants */

export async function repondrePreavis(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const text = champ(form, "text");
  if (text.length < 10) return { erreur: "Réponse : 10 caractères au moins.", envoi: etat.envoi };
  try {
    await api("POST /subprocessors/{id}/versions/{v}/responses", { params: { id: champ(form, "id"), v: champ(form, "version") }, body: { text } });
    return reussite(etat, "Réponse enregistrée et transmise à Govern One.", "/administration/offre");
  } catch (e) {
    return echec(e, etat);
  }
}

/* ------------------------------------------------ Sortie du service */

export async function accuserExport(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const exportId = champ(form, "exportId");
  const waiver = champ(form, "waiver");
  if (!exportId && waiver.length < 20) return { erreur: "Pour renoncer à l’export, écrivez votre renonciation (20 caractères au moins).", envoi: etat.envoi };
  try {
    // L’OpenAPI donne à cette route le corps homonyme du moteur réglementaire (AckDto) ; l’API attend { exportId } ou { waiver }.
    await api("POST /exit/acknowledge", { body: (exportId ? { exportId } : { waiver }) as never });
    return reussite(etat, exportId ? "Réception de l’export accusée." : "Renonciation à l’export enregistrée.", "/administration/offre");
  } catch (e) {
    return echec(e, etat);
  }
}

export async function confirmerDestruction(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const text = champ(form, "text");
  if (text.length < 20) return { erreur: "Confirmation écrite : 20 caractères au moins.", envoi: etat.envoi };
  try {
    await api("POST /exit/confirm", { body: { text } });
    return reussite(etat, "Destruction des données confirmée par écrit.", "/administration/offre");
  } catch (e) {
    return echec(e, etat);
  }
}
