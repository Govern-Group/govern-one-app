"use server";

import { unstable_rethrow } from "next/navigation";
import { api, libelleErreur } from "@/lib/server/backend";

const v = (form: FormData, n: string) => String(form.get(n) ?? "").trim();

export type EtatCanal = {
  erreur?: string;
  /** Identifiants de suivi remis une seule fois après le dépôt. */
  depot?: { code: string; secret: string };
  suivi?: { statut: string; messages: { de: string; texte: string; date: string }[]; code: string; secret: string };
  ok?: string;
};

/** Dépôt d’un signalement sur le canal public (sans compte). */
export async function deposerSignalement(_: EtatCanal, form: FormData): Promise<EtatCanal> {
  const description = v(form, "description");
  if (description.length < 20) return { erreur: "Décrivez les faits en 20 caractères au moins." };
  const anonyme = form.get("anonymous") === "on";
  const body = {
    category: v(form, "category"),
    description,
    anonymous: anonyme,
    ...(v(form, "factsDate") ? { factsDate: v(form, "factsDate") } : {}),
    ...(!anonyme && (v(form, "name") || v(form, "email")) ? { identity: { ...(v(form, "name") ? { name: v(form, "name") } : {}), ...(v(form, "email") ? { email: v(form, "email") } : {}) } } : {}),
    lang: "fr",
  };
  try {
    const r = (await api("POST /whistleblowing/{tenantId}/reports", { authentifie: false, params: { tenantId: v(form, "tenantId") }, body } as never)) as Record<string, unknown>;
    return { depot: { code: String(r.code ?? r.reference ?? ""), secret: String(r.secret ?? r.password ?? "") } };
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: libelleErreur(e) };
  }
}

async function suivre(tenantId: string, code: string, secret: string): Promise<EtatCanal> {
  const r = (await api("POST /whistleblowing/{tenantId}/follow", { authentifie: false, params: { tenantId }, body: { code, secret } } as never)) as Record<string, unknown>;
  const messages = (Array.isArray(r.messages) ? r.messages : []) as Record<string, unknown>[];
  return {
    suivi: {
      statut: String(r.status ?? ""),
      code,
      secret,
      messages: messages.map((m) => ({ de: String(m.from ?? m.author ?? ""), texte: String(m.body ?? ""), date: String(m.at ?? m.createdAt ?? "") })),
    },
  };
}

/** Suivi d’un signalement avec son code et son secret. */
export async function suivreSignalement(_: EtatCanal, form: FormData): Promise<EtatCanal> {
  try {
    return await suivre(v(form, "tenantId"), v(form, "code"), v(form, "secret"));
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: (e as { statut?: number }).statut === 404 || (e as { statut?: number }).statut === 401 ? "Code ou secret incorrect." : libelleErreur(e) };
  }
}

/** Message du lanceur d’alerte (éventuellement signalement de représailles). */
export async function ecrireSignalement(etat: EtatCanal, form: FormData): Promise<EtatCanal> {
  const tenantId = v(form, "tenantId");
  const code = v(form, "code");
  const secret = v(form, "secret");
  const body = v(form, "body");
  if (!body) return { ...etat, erreur: "Écrivez votre message." };
  try {
    await api("POST /whistleblowing/{tenantId}/messages", {
      authentifie: false,
      params: { tenantId },
      body: { code, secret, body, ...(form.get("retaliation") === "on" ? { retaliation: true } : {}) },
    } as never);
    return { ...(await suivre(tenantId, code, secret)), ok: "Message transmis." };
  } catch (e) {
    unstable_rethrow(e);
    return { ...etat, erreur: libelleErreur(e) };
  }
}
