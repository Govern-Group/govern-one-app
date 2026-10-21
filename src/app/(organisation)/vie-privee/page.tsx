import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { getViePrivee } from "@/lib/api/vie-privee";
import { EspaceViePrivee } from "@/features/vie-privee/espace-vie-privee";
import { CertificationDpo, EnTeteViePrivee, IncidentViolation, KpisRegistreDpo } from "@/features/vie-privee/sections";

export const metadata: Metadata = { title: "Vie privée" };

export default async function Page() {
  const donnees = await getViePrivee();
  return (
    <PageMain>
      <PageBody>
        <EnTeteViePrivee />
        <KpisRegistreDpo kpis={donnees.kpis} />
        <EspaceViePrivee donnees={donnees} incident={<IncidentViolation violation={donnees.violation} />} />
        <CertificationDpo certification={donnees.certification} />
      </PageBody>
    </PageMain>
  );
}
