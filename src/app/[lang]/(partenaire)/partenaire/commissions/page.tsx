import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { getProgrammeCommissions } from "@/lib/api/partenaire";
import { CertificationRetributions, EnTeteCommissions, KpisCommissions, PaliersRetribution, RapprochementBancaire } from "@/features/partenaire/commissions-sections";
import { ReleveCommissions } from "@/features/partenaire/releve-commissions";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Partenaire · commissions") };
}

export default async function Page() {
  const programme = await getProgrammeCommissions();
  return (
    <PageMain>
      <PageBody>
        <EnTeteCommissions programme={programme} />
        <KpisCommissions programme={programme} />
        <ReleveCommissions
          periodes={programme.periodes}
          releves={programme.releves}
          commissions={programme.commissions}
          certification={<CertificationRetributions />}
          aside={
            <>
              <PaliersRetribution programme={programme} />
              <RapprochementBancaire programme={programme} />
            </>
          }
        />
      </PageBody>
    </PageMain>
  );
}
