"use server";

import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";
import { lireSession, ouvrirSession } from "@/lib/server/session";

export type EtatMfa = { erreur?: string; ok?: boolean };

/**
 * Confirmation récente du second facteur avant une action sensible (après un 403 `RECENT_MFA_REQUIRED`) :
 * le nouveau jeton, valable 10 minutes pour les actions sensibles, remplace celui de la session.
 */
export async function confirmerMfaRecente(_: EtatMfa, form: FormData): Promise<EtatMfa> {
  const code = String(form.get("code") ?? "").replace(/\s+/g, "");
  if (!/^\d{6}$/.test(code)) return { erreur: "Saisissez le code à 6 chiffres de votre application d’authentification." };
  try {
    const r = await api("POST /users/me/mfa/confirm", { body: { code } });
    const session = await lireSession();
    await ouvrirSession({ token: r.accessToken, tenantId: r.tenantId || session?.tenantId || "" });
    return { ok: true };
  } catch (e) {
    unstable_rethrow(e);
    const codeErreur = e instanceof ErreurApi ? e.code : undefined;
    if (codeErreur === "MFA_CODE_INVALID") return { erreur: "Code incorrect." };
    if (codeErreur === "MFA_LOCKED") return { erreur: "Trop d’essais : le second facteur est temporairement verrouillé." };
    return { erreur: libelleErreur(e) };
  }
}
