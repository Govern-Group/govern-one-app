"use server";

import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";
import { PAYS_INSCRIPTION } from "./pays";

export type EtatInscription = { erreur?: string; envoye?: boolean; cree?: boolean };

const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

/** Demander un espace Startup : rien n’est créé, un lien à usage unique (24 h) part à l’adresse saisie. */
export async function demanderInscription(_: EtatInscription, form: FormData): Promise<EtatInscription> {
  const pays = PAYS_INSCRIPTION.find((p) => p.code === champ(form, "pays"));
  const companyName = champ(form, "companyName");
  const name = champ(form, "name");
  const email = champ(form, "email");
  if (companyName.length < 2 || name.length < 2) return { erreur: "Nom de l’organisation et votre nom : 2 caractères au moins." };
  if (!email.includes("@")) return { erreur: "Adresse e-mail invalide." };
  if (!pays) return { erreur: "Choisissez le pays de l’organisation." };
  if (form.get("acceptTerms") !== "on") return { erreur: "Acceptez les conditions d’utilisation." };
  try {
    await api("POST /signup", {
      authentifie: false,
      body: { companyName, name, email, acceptTerms: true, location: { jurisdiction: pays.code, currency: pays.devise, timezone: pays.fuseau }, website: champ(form, "website") || undefined },
    });
    return { envoye: true };
  } catch (e) {
    unstable_rethrow(e);
    if (e instanceof ErreurApi && e.code === "SIGNUP_DISABLED") return { erreur: "L’inscription en libre-service n’est pas ouverte : contactez Govern One." };
    if (e instanceof ErreurApi && e.statut === 429) return { erreur: "Trop de demandes : réessayez dans une heure." };
    return { erreur: libelleErreur(e) };
  }
}

/** Confirmer l’inscription : crée l’espace Startup. Compte existant : son mot de passe actuel est exigé et reste inchangé. */
export async function confirmerInscription(_: EtatInscription, form: FormData): Promise<EtatInscription> {
  const token = champ(form, "jeton");
  const password = String(form.get("password") ?? "");
  if (password.length < 12) return { erreur: "Mot de passe : 12 caractères au moins." };
  if (form.get("nouveau") === "on" && password !== String(form.get("confirmation") ?? "")) return { erreur: "Les deux mots de passe ne sont pas identiques." };
  try {
    await api("POST /signup/confirm", { authentifie: false, body: { token, password } });
    return { cree: true };
  } catch (e) {
    unstable_rethrow(e);
    if (e instanceof ErreurApi && e.code === "TOKEN_INVALID") return { erreur: "Ce lien a expiré (24 heures) ou a déjà été utilisé : refaites une demande." };
    if (e instanceof ErreurApi && e.statut === 401) return { erreur: "Mot de passe incorrect pour ce compte existant." };
    return { erreur: libelleErreur(e) };
  }
}
