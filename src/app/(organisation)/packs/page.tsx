import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { getCataloguePacks } from "@/lib/api/packs";
import { CatalogueInteractif } from "@/features/packs/catalogue";
import { ClauseCatalogue, EnTeteCatalogue, IndicateursCatalogue } from "@/features/packs/en-tete";

export const metadata: Metadata = { title: "Packs réglementaires" };

export default async function Page() {
  const { packs, indicateurs } = await getCataloguePacks();
  return (
    <PageMain>
      <PageBody>
        <EnTeteCatalogue />
        <IndicateursCatalogue indicateurs={indicateurs} />
        <CatalogueInteractif packs={packs} />
        <ClauseCatalogue />
      </PageBody>
    </PageMain>
  );
}
