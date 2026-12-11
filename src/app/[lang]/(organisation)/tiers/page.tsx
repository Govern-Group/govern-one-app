import type { Metadata } from "next";
import { PageMain } from "@/components/layout/page";
import { IndicateursTiers, ModuleTiers, ONGLETS_TIERS } from "@/features/tiers/module-tiers";
import { RegistreTiersInteractif } from "@/features/tiers/registre-tiers";
import { CertificationRegistre } from "@/features/tiers/sections";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Tiers") };
}

export default function Page() {
  return (
    <PageMain>
      <ModuleTiers actif={ONGLETS_TIERS.registre}>
        {({ registre }) => (
          <>
            <IndicateursTiers kpis={registre.kpis} />
            <RegistreTiersInteractif registre={registre} />
            <CertificationRegistre certification={registre.certification} />
          </>
        )}
      </ModuleTiers>
    </PageMain>
  );
}
