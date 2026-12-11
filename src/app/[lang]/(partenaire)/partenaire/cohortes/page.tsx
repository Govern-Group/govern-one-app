import type { Metadata } from "next";
import { PageBand, PageBody, PageMain } from "@/components/layout/page";
import { getCohorte } from "@/lib/api/partenaire";
import { DistributionMaturite, EnTeteCohorte, EvolutionMaturite, KpisCohorte, PolitiqueSouverainete } from "@/features/partenaire/cohorte-sections";
import { TableauStartups } from "@/features/partenaire/tableau-startups";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Partenaire · pilotage de cohorte") };
}

export default async function Page() {
  const cohorte = await getCohorte();
  return (
    <PageMain>
      <PageBand className="bg-surface-container-lowest py-space-xl">
        <EnTeteCohorte cohorte={cohorte} />
      </PageBand>
      <PageBody>
        <KpisCohorte cohorte={cohorte} />
        <div className="grid grid-cols-1 gap-space-xl lg:grid-cols-12">
          <DistributionMaturite cohorte={cohorte} />
          <EvolutionMaturite cohorte={cohorte} />
        </div>
        <TableauStartups startups={cohorte.startups} />
        <PolitiqueSouverainete />
      </PageBody>
    </PageMain>
  );
}
