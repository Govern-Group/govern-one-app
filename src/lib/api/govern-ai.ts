import { cacheLife } from "next/cache";
import { espaceGovernAI } from "@/mocks/data/govern-ai";

/** Espace Govern AI : historique, conversation en cours, sources citées et réponses simulées. */
export async function getEspaceGovernAI() {
  "use cache";
  cacheLife("hours");
  return espaceGovernAI;
}
