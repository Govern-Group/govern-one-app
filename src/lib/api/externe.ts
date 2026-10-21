import { cacheLife } from "next/cache";
import { canauxSignalement, questionnairesTiers } from "@/mocks/data/externe";

/** Identifiants d'organisation disposant d'un canal de signalement publié. */
export async function getOrganisationsSignalement() {
  "use cache";
  cacheLife("hours");
  return canauxSignalement.map((c) => c.organisation);
}

/** Canal de signalement public d'une organisation (null si inconnue). */
export async function getCanalSignalement(organisation: string) {
  "use cache";
  cacheLife("hours");
  return canauxSignalement.find((c) => c.organisation === organisation) ?? null;
}

/** Jetons des questionnaires tiers actifs. */
export async function getTokensQuestionnaire() {
  "use cache";
  cacheLife("hours");
  return questionnairesTiers.map((q) => q.token);
}

/** Questionnaire tiers associé à un jeton d'accès (null si invalide). */
export async function getQuestionnaireTiers(token: string) {
  "use cache";
  cacheLife("hours");
  return questionnairesTiers.find((q) => q.token === token) ?? null;
}
