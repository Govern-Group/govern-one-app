"use server";

import { headers } from "next/headers";
import { redirect, RedirectType, unstable_rethrow } from "next/navigation";
import { api, libelleErreur } from "@/lib/server/backend";
import { ecrireEtape, effacerEtape, fermerSession, lireEtape, ouvrirSession } from "@/lib/server/session";
import type { TenantChoice } from "@/types/api.gen";

export type EtatConnexion = {
  etape: "identifiants" | "client" | "mfa" | "mot-de-passe" | "enrolement" | "codes-secours" | "invitation" | "reinitialisation";
  /** Jeton du lien reçu par courriel (invitation, réinitialisation du mot de passe). */
  jeton?: string;
  erreur?: string;
  email?: string;
  clients?: TenantChoice[];
  enrolement?: { secret: string; otpauthUri: string };
  codesSecours?: string[];
  suite?: string;
};

/** Destination après connexion : chemin interne uniquement (pas de redirection ouverte). */
function destination(suite: FormDataEntryValue | null | undefined) {
  const s = typeof suite === "string" ? suite : "";
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/connexion") ? s : "/accueil";
}

async function agentUtilisateur() {
  return { "User-Agent": (await headers()).get("user-agent") ?? "Govern One Web" };
}

type ReponseLogin = Record<string, unknown> & { tenantId?: string; flowToken?: string; accessToken?: string };

/** Traite une réponse de connexion : jeton final, ou étape suivante du parcours. */
async function suivre(rep: ReponseLogin, email: string, suite: string): Promise<EtatConnexion> {
  if (rep.accessToken && rep.tenantId) {
    await ouvrirSession({ token: rep.accessToken, tenantId: rep.tenantId });
    // Remplace la page de connexion dans l’historique : « Retour » n’y ramène pas.
    redirect(suite, RedirectType.replace);
  }
  if (rep.requiresTenantSelection) return { etape: "client", email, clients: rep.tenants as TenantChoice[], suite };
  const flowToken = String(rep.flowToken ?? "");
  const tenantId = String(rep.tenantId ?? "");
  if (rep.mfaRequired) {
    await ecrireEtape({ type: "mfa", flowToken, tenantId, email });
    return { etape: "mfa", email, suite };
  }
  if (rep.passwordChangeRequired) {
    await ecrireEtape({ type: "mot-de-passe", flowToken, tenantId, email });
    return { etape: "mot-de-passe", email, suite };
  }
  if (rep.mfaEnrollmentRequired) {
    await ecrireEtape({ type: "enrolement", flowToken, tenantId, email });
    const e = await api("POST /auth/mfa/enroll", { authentifie: false, body: { flowToken } });
    return { etape: "enrolement", email, suite, enrolement: { secret: e.secret, otpauthUri: e.otpauthUri } };
  }
  return { etape: "identifiants", email, suite, erreur: "Réponse de connexion inattendue." };
}

export async function seConnecter(etat: EtatConnexion, form: FormData): Promise<EtatConnexion> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const tenantId = String(form.get("tenantId") ?? "") || undefined;
  const suite = destination(form.get("suite"));
  if (!email || !password) return { etape: "identifiants", email, suite, erreur: "Saisissez votre adresse e-mail et votre mot de passe." };
  try {
    const rep = (await api("POST /auth/login", {
      authentifie: false,
      body: { email, password, tenantId },
      headers: await agentUtilisateur(),
    })) as ReponseLogin;
    return await suivre(rep, email, suite);
  } catch (e) {
    unstable_rethrow(e);
    const s = (e as { statut?: number }).statut;
    return {
      etape: tenantId ? "client" : "identifiants",
      clients: tenantId ? etat.clients : undefined,
      email,
      suite,
      erreur: s === 401 ? "Adresse e-mail ou mot de passe incorrect." : libelleErreur(e),
    };
  }
}

export async function verifierMfa(_: EtatConnexion, form: FormData): Promise<EtatConnexion> {
  const etape = await lireEtape();
  const suite = destination(form.get("suite"));
  if (!etape) return { etape: "identifiants", suite, erreur: "Votre étape de connexion a expiré. Reconnectez-vous." };
  const saisie = String(form.get("code") ?? "").replace(/\s/g, "");
  const secours = saisie.includes("-") || saisie.length > 6;
  try {
    const rep = await api("POST /auth/mfa/verify", {
      authentifie: false,
      body: secours ? { flowToken: etape.flowToken, recoveryCode: saisie.toUpperCase() } : { flowToken: etape.flowToken, code: saisie },
      headers: await agentUtilisateur(),
    });
    await ouvrirSession({ token: rep.accessToken, tenantId: rep.tenantId });
    // Remplace la page de connexion dans l’historique : « Retour » n’y ramène pas.
    redirect(suite, RedirectType.replace);
  } catch (e) {
    unstable_rethrow(e);
    const code = (e as { code?: string }).code;
    return {
      etape: "mfa",
      email: etape.email,
      suite,
      erreur:
        code === "MFA_LOCKED"
          ? "Trop de codes erronés : réessayez dans 15 minutes."
          : code === "FLOW_TOKEN_INVALID"
            ? "Votre étape de connexion a expiré. Reconnectez-vous."
            : "Code incorrect ou déjà utilisé.",
    };
  }
}

export async function changerMotDePasse(_: EtatConnexion, form: FormData): Promise<EtatConnexion> {
  const etape = await lireEtape();
  const suite = destination(form.get("suite"));
  if (!etape) return { etape: "identifiants", suite, erreur: "Votre étape de connexion a expiré. Reconnectez-vous." };
  const nouveau = String(form.get("nouveau") ?? "");
  if (nouveau !== String(form.get("confirmation") ?? "")) return { etape: "mot-de-passe", email: etape.email, suite, erreur: "Les deux mots de passe ne sont pas identiques." };
  if (nouveau.length < 12) return { etape: "mot-de-passe", email: etape.email, suite, erreur: "12 caractères au moins." };
  try {
    const rep = (await api("POST /auth/password/change", {
      authentifie: false,
      body: { flowToken: etape.flowToken, newPassword: nouveau },
      headers: await agentUtilisateur(),
    })) as ReponseLogin;
    if (rep && typeof rep === "object") return await suivre(rep, etape.email, suite);
    await effacerEtape();
    return { etape: "identifiants", email: etape.email, suite, erreur: "Mot de passe changé : connectez-vous avec le nouveau." };
  } catch (e) {
    unstable_rethrow(e);
    const code = (e as { code?: string }).code;
    return {
      etape: "mot-de-passe",
      email: etape.email,
      suite,
      erreur: code === "PASSWORD_REUSED" ? "Choisissez un mot de passe différent de l’actuel." : libelleErreur(e),
    };
  }
}

export async function activerMfa(etat: EtatConnexion, form: FormData): Promise<EtatConnexion> {
  const etape = await lireEtape();
  const suite = destination(form.get("suite"));
  if (!etape) return { etape: "identifiants", suite, erreur: "Votre étape de connexion a expiré. Reconnectez-vous." };
  try {
    const rep = await api("POST /auth/mfa/activate", {
      authentifie: false,
      body: { flowToken: etape.flowToken, code: String(form.get("code") ?? "").replace(/\s/g, "") },
      headers: await agentUtilisateur(),
    });
    await ouvrirSession({ token: rep.accessToken, tenantId: rep.tenantId });
    return { etape: "codes-secours", codesSecours: rep.recoveryCodes, suite };
  } catch (e) {
    return { ...etat, etape: "enrolement", suite, erreur: (e as { code?: string }).code === "MFA_CODE_INVALID" ? "Code incorrect." : libelleErreur(e) };
  }
}

/** Mot de passe choisi deux fois, 12 caractères au moins. */
function motDePasseChoisi(form: FormData): string | { erreur: string } {
  const nouveau = String(form.get("nouveau") ?? "");
  if (nouveau !== String(form.get("confirmation") ?? "")) return { erreur: "Les deux mots de passe ne sont pas identiques." };
  if (nouveau.length < 12) return { erreur: "12 caractères au moins." };
  return nouveau;
}

/** Accepter une invitation (lien de 72 heures, usage unique) : la personne choisit son mot de passe, puis la connexion se poursuit. */
export async function accepterInvitation(_: EtatConnexion, form: FormData): Promise<EtatConnexion> {
  const token = String(form.get("jeton") ?? "");
  const suite = destination(form.get("suite"));
  const choix = motDePasseChoisi(form);
  if (typeof choix !== "string") return { etape: "invitation", jeton: token, suite, erreur: choix.erreur };
  try {
    const rep = (await api("POST /auth/invitation/accept", { authentifie: false, body: { token, password: choix }, headers: await agentUtilisateur() })) as ReponseLogin;
    return await suivre(rep, String(rep.email ?? ""), suite);
  } catch (e) {
    unstable_rethrow(e);
    const code = (e as { code?: string }).code;
    return {
      etape: "invitation",
      jeton: token,
      suite,
      erreur: code === "TOKEN_INVALID" ? "Ce lien d’invitation a expiré ou a déjà été utilisé : demandez à votre administrateur de vous la renvoyer." : libelleErreur(e),
    };
  }
}

/** Choisir un nouveau mot de passe par lien : ferme toutes les sessions ouvertes et lève un verrouillage. */
export async function reinitialiserMotDePasse(_: EtatConnexion, form: FormData): Promise<EtatConnexion> {
  const token = String(form.get("jeton") ?? "");
  const suite = destination(form.get("suite"));
  const choix = motDePasseChoisi(form);
  if (typeof choix !== "string") return { etape: "reinitialisation", jeton: token, suite, erreur: choix.erreur };
  try {
    await api("POST /auth/password/reset", { authentifie: false, body: { token, newPassword: choix } });
    return { etape: "identifiants", suite };
  } catch (e) {
    unstable_rethrow(e);
    const code = (e as { code?: string }).code;
    return {
      etape: "reinitialisation",
      jeton: token,
      suite,
      erreur: code === "TOKEN_INVALID" ? "Ce lien a expiré ou a déjà été utilisé : demandez un nouveau lien depuis la page de connexion." : libelleErreur(e),
    };
  }
}

/** Point d'entrée unique du formulaire : l'étape affichée choisit l'action. */
export async function agir(etat: EtatConnexion, form: FormData): Promise<EtatConnexion> {
  switch (form.get("etape")) {
    case "mfa":
      return verifierMfa(etat, form);
    case "mot-de-passe":
      return changerMotDePasse(etat, form);
    case "enrolement":
      return activerMfa(etat, form);
    case "invitation":
      return accepterInvitation(etat, form);
    case "reinitialisation":
      return reinitialiserMotDePasse(etat, form);
    default:
      return seConnecter(etat, form);
  }
}

export async function demanderReinitialisation(_: unknown, form: FormData): Promise<{ envoye: boolean; erreur?: string }> {
  const email = String(form.get("email") ?? "").trim();
  if (!email) return { envoye: false, erreur: "Saisissez votre adresse e-mail." };
  try {
    await api("POST /auth/password/forgot", { authentifie: false, body: { email } });
  } catch {
    /* même réponse dans tous les cas, pour ne rien révéler */
  }
  return { envoye: true };
}

export async function annulerConnexion() {
  await fermerSession();
  redirect("/connexion");
}
