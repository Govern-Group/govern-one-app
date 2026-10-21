import type { Metadata } from "next";
import { getCataloguePacks } from "@/lib/api/packs";
import { CatalogueInteractif } from "@/features/packs/catalogue";
import { ClauseCatalogue, EnTeteCatalogue, IndicateursCatalogue } from "@/features/packs/en-tete";

export const metadata: Metadata = { title: "Packs réglementaires" };

export default async function Page() {
  const { packs, indicateurs } = await getCataloguePacks();
  return (
    <main className="min-h-screen w-full bg-background px-space-xl py-space-xl pt-16">
      <div className="flex w-full flex-col space-y-space-xl">
        <EnTeteCatalogue />
        <IndicateursCatalogue indicateurs={indicateurs} />
        <CatalogueInteractif packs={packs} />
        <ClauseCatalogue />
      </div>
    </main>
  );
}
