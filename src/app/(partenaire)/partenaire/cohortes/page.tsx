import type { Metadata } from "next";
import { getCohorte } from "@/lib/api/partenaire";
import { DistributionMaturite, EnTeteCohorte, EvolutionMaturite, KpisCohorte, PolitiqueSouverainete } from "@/features/partenaire/cohorte-sections";
import { TableauStartups } from "@/features/partenaire/tableau-startups";

export const metadata: Metadata = { title: "Partenaire — pilotage de cohorte" };

export default async function Page() {
  const cohorte = await getCohorte();
  return (
    <main className="min-h-screen w-full bg-surface pt-16">
      <div className="flex w-full flex-col">
        <EnTeteCohorte cohorte={cohorte} />
        <div className="space-y-space-xl px-space-2xl py-space-xl">
          <KpisCohorte cohorte={cohorte} />
          <div className="grid grid-cols-1 gap-space-lg lg:grid-cols-12">
            <DistributionMaturite cohorte={cohorte} />
            <EvolutionMaturite cohorte={cohorte} />
          </div>
          <TableauStartups startups={cohorte.startups} />
          <PolitiqueSouverainete />
        </div>
      </div>
    </main>
  );
}
