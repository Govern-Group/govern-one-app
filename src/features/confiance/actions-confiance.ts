"use server";

import { unstable_rethrow } from "next/navigation";
import { api, libelleErreur } from "@/lib/server/backend";

const v = (form: FormData, n: string) => String(form.get(n) ?? "").trim();

export type EtatDemande = { erreur?: string; ok?: boolean };

/** Demande de documents sous accord de confidentialité (évaluateur, sans compte). */
export async function demanderDocuments(_: EtatDemande, form: FormData): Promise<EtatDemande> {
  const documentIds = form.getAll("documentIds").map(String).filter(Boolean);
  if (!v(form, "name") || !v(form, "organization") || !v(form, "email")) return { erreur: "Renseignez votre nom, votre organisation et votre adresse e-mail." };
  if (!documentIds.length) return { erreur: "Choisissez au moins un document." };
  if (v(form, "reason").length < 20) return { erreur: "Précisez le motif de la demande (20 caractères au moins)." };
  if (form.get("acceptNda") !== "on") return { erreur: "L’acceptation de l’accord de confidentialité est obligatoire." };
  try {
    await api("POST /trust/requests", {
      authentifie: false,
      body: {
        name: v(form, "name"),
        organization: v(form, "organization"),
        email: v(form, "email"),
        documentIds,
        reason: v(form, "reason"),
        ndaVersion: Number(v(form, "ndaVersion")),
        acceptNda: true,
      },
    } as never);
    return { ok: true };
  } catch (e) {
    unstable_rethrow(e);
    const code = (e as { code?: string }).code;
    return { erreur: code === "ACCORD_NON_ACCEPTE" ? "L’accord de confidentialité a changé : rechargez la page et acceptez la version en vigueur." : libelleErreur(e) };
  }
}

/**
 * Lien signé de 15 minutes vers un document accordé. L’API rend une adresse `/trust/download?…` :
 * on la ramène sur le relais de l’application (`/confiance/telecharger?…`), qui garde l’adresse de l’API côté serveur.
 */
export async function lienDocument(token: string, id: string): Promise<{ url?: string; erreur?: string }> {
  try {
    const r = (await api("POST /trust/access/{token}/documents/{id}/link", { authentifie: false, params: { token, id } } as never)) as Record<string, unknown>;
    const brut = String(r.url ?? r.link ?? r.href ?? "");
    const requete = brut.includes("?") ? brut.slice(brut.indexOf("?")) : "";
    if (!requete) return { erreur: "Lien de téléchargement inattendu." };
    return { url: `/confiance/telecharger${requete}` };
  } catch (e) {
    unstable_rethrow(e);
    const code = (e as { code?: string }).code;
    return { erreur: code === "ACCES_REFUSE" ? "Accès révoqué ou expiré." : libelleErreur(e) };
  }
}
