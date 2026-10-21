import { cacheLife } from "next/cache";
import { missionAud202503, ongletsAudit, suiviRecommandations } from "@/mocks/data/audits";

/** Onglets du module Conformité & audits. */
export async function getOngletsAudit() {
  "use cache";
  cacheLife("hours");
  return ongletsAudit;
}

/** Mission d'audit en cours (fiche, programme de travail et constats). */
export async function getMissionAudit(id = "AUD-2025-03") {
  "use cache";
  cacheLife("hours");
  return missionAud202503.id === id ? missionAud202503 : null;
}

/** Suivi des recommandations d'audit (Kanban, accès auditeurs externes, journal). */
export async function getSuiviRecommandations() {
  "use cache";
  cacheLife("hours");
  return suiviRecommandations;
}
