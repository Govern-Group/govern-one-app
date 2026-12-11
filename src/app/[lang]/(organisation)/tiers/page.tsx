import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { getRegistreTiers } from "@/lib/api/tiers";
import { RegistreTiersInteractif } from "@/features/tiers/registre-tiers";
import { CertificationRegistre, EnTeteTiers, KpisRegistreTiers, RappelReglementaire } from "@/features/tiers/sections";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Tiers") };
}

export default async function Page() {
  const registre = await getRegistreTiers();
  const destinataire = registre.tiers.find((t) => t.id === registre.tiersSelectionne) ?? registre.tiers[0];
  return (
    <PageMain>
      <PageBody>
        <EnTeteTiers destinataire={destinataire} />
        <KpisRegistreTiers kpis={registre.kpis} />
        <RegistreTiersInteractif registre={registre}>
          <RappelReglementaire rappel={registre.rappel} />
        </RegistreTiersInteractif>
        <CertificationRegistre certification={registre.certification} />
      </PageBody>
    </PageMain>
  );
}
