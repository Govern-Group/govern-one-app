"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";

export type EtatSession = { erreur?: string; ok?: string };

/** Fermer une autre de mes sessions (la session courante se ferme par la déconnexion). */
export async function fermerSession(_: EtatSession, form: FormData): Promise<EtatSession> {
  const sid = String(form.get("sid") ?? "");
  const toutes = form.get("toutes") === "1";
  try {
    if (toutes) await api("DELETE /users/me/sessions");
    else await api("DELETE /users/me/sessions/{sid}", { params: { sid } });
    revalidatePath("/profil");
    return { ok: toutes ? "Toutes vos autres sessions sont fermées." : "Session fermée." };
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: libelleErreur(e) };
  }
}

export type EtatMfa = { erreur?: string; etape?: "enrolement" | "codes"; secret?: string; otpauthUri?: string; codes?: string[] };

/** Étape 1 : nouveau secret TOTP et URI `otpauth://` ; étape 2 : activation avec le code de l’application. */
export async function configurerMfa(etat: EtatMfa, form: FormData): Promise<EtatMfa> {
  if (form.get("etape") !== "activer") {
    try {
      const e = (await api("POST /users/me/mfa/enroll")) as unknown as { secret?: string; otpauthUri?: string };
      return { etape: "enrolement", secret: e.secret ?? "", otpauthUri: e.otpauthUri ?? "" };
    } catch (e) {
      unstable_rethrow(e);
      if (e instanceof ErreurApi && e.code === "MFA_ALREADY_ENABLED") return { erreur: "La vérification en deux étapes est déjà active." };
      return { erreur: libelleErreur(e) };
    }
  }
  const code = String(form.get("code") ?? "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(code)) return { ...etat, erreur: "Saisissez les 6 chiffres affichés par l’application." };
  try {
    const r = (await api("POST /users/me/mfa/activate", { body: { code } })) as unknown as { recoveryCodes?: string[] };
    revalidatePath("/profil");
    return { etape: "codes", codes: r.recoveryCodes ?? [] };
  } catch (e) {
    unstable_rethrow(e);
    const code = e instanceof ErreurApi ? e.code : undefined;
    return { ...etat, erreur: code === "MFA_CODE_INVALID" ? "Code incorrect ou expiré : réessayez avec le code suivant." : libelleErreur(e) };
  }
}
