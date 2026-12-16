import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { api, modeApi } from "@/lib/server/backend";
import { getMesActionsReelles } from "./actions-reelles";

/*
 * Compteurs affichés dans la barre latérale (mode API) : ce qui attend l’utilisateur dans
 * Risques, Contrôle interne et Mes actions. Lus une fois par requête ; une erreur n’affiche rien.
 */

type Brut = Record<string, unknown>;
const liste = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[] } | null)?.items ?? [])) as Brut[];
const p2 = (n: number) => String(n).padStart(2, "0");

/** Risques dont une cotation attend la validation d’une autre personne. */
export const getCotationsEnAttente = cache(async (): Promise<number> => {
  if (!modeApi()) return 0;
  try {
    return liste(await api("GET /risks")).filter((r) => r.pendingAssessmentId).length;
  } catch {
    return 0;
  }
});

/** Tests de contrôle soumis, en attente de revue. */
export const getTestsEnRevue = cache(async (): Promise<number> => {
  if (!modeApi()) return 0;
  try {
    return liste(await api("GET /control-tests")).filter((t) => t.status === "submitted").length;
  } catch {
    return 0;
  }
});

/** Mes actions en cours dont l’échéance tombe dans les 7 jours (ou est dépassée). */
export const getActionsDeLaSemaine = cache(async (): Promise<number> => {
  if (!modeApi()) return 0;
  // La date du jour se lit à la requête, pas au prérendu ; hors du try : l’interruption de Next.js ne doit pas être avalée.
  await connection();
  try {
    const d = new Date(Date.now() + 7 * 86_400_000);
    const limite = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
    const { actions } = await getMesActionsReelles();
    return actions.filter((a) => !a.onglets.includes("cloturees") && !a.api?.aValider && a.api?.echeanceIso && a.api.echeanceIso.slice(0, 10) <= limite).length;
  } catch {
    return 0;
  }
});
