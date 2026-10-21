import { cacheLife } from "next/cache";
import { planConformite } from "@/mocks/data/plan-conformite";

/** Plan de conformité de l'entité courante (pack BCEAO Gouvernance, Filiale Sénégal). */
export async function getPlanConformite() {
  "use cache";
  cacheLife("hours");
  return planConformite;
}
