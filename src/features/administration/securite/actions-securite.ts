"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";

export type EtatSecurite = { erreur?: string; ok?: string; envoi?: number };

const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

function echec(e: unknown, envoi?: number): EtatSecurite {
  unstable_rethrow(e);
  // SMTP_INVALIDE nomme chaque champ refusé.
  if (e instanceof ErreurApi && e.code === "SMTP_INVALIDE") {
    const erreurs = (e.details as { errors?: { field?: string; rule?: string }[] } | undefined)?.errors ?? [];
    if (erreurs.length) return { erreur: `Messagerie refusée : ${erreurs.map((x) => `${x.field} (${x.rule})`).join(", ")}.`, envoi };
  }
  return { erreur: libelleErreur(e), envoi };
}

const reussite = (etat: EtatSecurite, ok: string): EtatSecurite => {
  revalidatePath("/administration/securite");
  return { ok, envoi: (etat.envoi ?? 0) + 1 };
};

/** Séparation des tâches et périmètre du MFA obligatoire (motif requis pour désactiver la séparation). */
export async function modifierRegles(etat: EtatSecurite, form: FormData): Promise<EtatSecurite> {
  const segregationOfDuties = form.get("segregationOfDuties") === "on";
  const mfaPolicy = champ(form, "mfaPolicy") === "admins" ? "admins" : "all";
  const reason = champ(form, "reason");
  const desactive = !segregationOfDuties && form.get("sodAvant") === "1";
  if (desactive && reason.length < 20) return { erreur: "Désactiver la séparation des tâches exige un motif de 20 caractères au moins.", envoi: etat.envoi };
  try {
    await api("PATCH /settings", { body: { segregationOfDuties, mfaPolicy, ...(reason ? { reason } : {}) } });
    return reussite(etat, "Règles de sécurité enregistrées (modification journalisée).");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Messagerie propre de l’organisation (SMTP). Mot de passe : vide = conservé ; case « supprimer » = effacé. */
export async function enregistrerMessagerie(etat: EtatSecurite, form: FormData): Promise<EtatSecurite> {
  const host = champ(form, "host");
  const port = Number(champ(form, "port"));
  const fromAddress = champ(form, "fromAddress");
  const password = String(form.get("password") ?? "");
  const effacer = form.get("effacerMotDePasse") === "on";
  if (!host || !fromAddress) return { erreur: "Serveur et adresse d’expédition sont requis.", envoi: etat.envoi };
  if (!Number.isInteger(port) || port < 1 || port > 65535) return { erreur: "Port invalide.", envoi: etat.envoi };
  try {
    await api("PUT /settings/mail", {
      body: {
        enabled: form.get("enabled") === "on",
        host,
        port,
        secure: form.get("secure") === "on",
        username: champ(form, "username") || undefined,
        // Absent : conservé ; null : supprimé.
        ...(effacer ? { password: null } : password ? { password: password as unknown as { [cle: string]: unknown } } : {}),
        fromAddress,
        fromName: champ(form, "fromName") || undefined,
      },
    });
    return reussite(etat, "Messagerie enregistrée.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Revenir au serveur de la plateforme. */
export async function supprimerMessagerie(etat: EtatSecurite): Promise<EtatSecurite> {
  try {
    await api("DELETE /settings/mail");
    return reussite(etat, "Messagerie propre supprimée : les courriels repartent par la plateforme.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Courriel d’essai par la messagerie de l’organisation. */
export async function testerMessagerie(etat: EtatSecurite, form: FormData): Promise<EtatSecurite> {
  const to = champ(form, "to");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return { erreur: "Adresse de destination invalide.", envoi: etat.envoi };
  try {
    const r = (await api("POST /settings/mail/test", { body: { to } })) as unknown as { ok?: boolean; error?: string };
    if (r && r.ok === false) return { erreur: `Échec de l’envoi : ${r.error ?? "erreur inconnue"}.`, envoi: etat.envoi };
    return { ok: `Courriel d’essai envoyé à ${to}.`, envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    return echec(e, etat.envoi);
  }
}
