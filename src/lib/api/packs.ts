import { cacheLife } from "next/cache";
import { cataloguePacks } from "@/mocks/data/packs";

/** Catalogue des packs réglementaires et indicateurs de synthèse. */
export async function getCataloguePacks() {
  "use cache";
  cacheLife("hours");
  const { packs, obligationsCouvertes, derniereCirculaire } = cataloguePacks;
  return {
    packs,
    indicateurs: {
      disponibles: packs.length,
      actives: packs.filter((p) => p.suiviGroupe).length,
      obligationsCouvertes,
      derniereCirculaire,
    },
  };
}
