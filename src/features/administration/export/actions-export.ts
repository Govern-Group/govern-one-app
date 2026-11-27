"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";

export type EtatExport = { erreur?: string; ok?: string; envoi?: number; liens?: { libelle: string; url: string; expire: string }[] };

const MESSAGES: Record<string, string> = {
  MFA_REQUIRED: "Confirmez d’abord votre identité par la double authentification (activez-la dans Mon profil).",
  MFA_RECENT_REQUIRED: "Une vérification récente par la double authentification est requise.",
  EXPORT_IN_PROGRESS: "Un export est déjà en cours de génération.",
};

function echec(e: unknown, envoi?: number): EtatExport {
  unstable_rethrow(e);
  const code = e instanceof ErreurApi ? e.code : undefined;
  return { erreur: (code && MESSAGES[code]) || libelleErreur(e), envoi };
}

/** Demander l’export complet (asynchrone ; la clé de déchiffrement part par courriel). */
export async function demanderExport(etat: EtatExport): Promise<EtatExport> {
  try {
    await api("POST /exports");
    revalidatePath("/administration/export");
    return { ok: "Export demandé : génération en cours. La clé de déchiffrement vous sera envoyée par courriel.", envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Liens signés (15 minutes, régénérables 7 jours) vers les lots de l’archive. */
export async function obtenirLiens(etat: EtatExport, form: FormData): Promise<EtatExport> {
  const id = String(form.get("id") ?? "");
  try {
    const r = (await api("POST /exports/{id}/links", { params: { id } })) as unknown;
    const bruts = (Array.isArray(r) ? r : ((r as { links?: unknown[]; batches?: unknown[] } | null)?.links ?? (r as { batches?: unknown[] } | null)?.batches ?? [])) as Record<string, unknown>[];
    const expire = (v: unknown) => {
      const d = new Date(typeof v === "string" ? v : "");
      return Number.isNaN(d.getTime()) ? "" : d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    };
    const liens = bruts
      .map((l, k) => ({ libelle: `Lot ${String(l.index ?? l.part ?? k + 1)}`, url: String(l.url ?? l.href ?? ""), expire: expire(l.expiresAt) }))
      .filter((l) => /^https?:\/\//.test(l.url));
    if (!liens.length) return { erreur: "Aucun lien de téléchargement renvoyé pour cet export.", envoi: etat.envoi };
    return { liens, envoi: etat.envoi };
  } catch (e) {
    return echec(e, etat.envoi);
  }
}
