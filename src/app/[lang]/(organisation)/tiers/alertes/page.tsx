import type { Metadata } from "next";
import { PageMain } from "@/components/layout/page";
import { ModuleTiers, ONGLETS_TIERS } from "@/features/tiers/module-tiers";
import { AlertesTiers } from "@/features/tiers/onglets-tiers";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Tiers · Alertes") };
}

export default function Page() {
  return (
    <PageMain>
      <ModuleTiers actif={ONGLETS_TIERS.alertes}>{({ onglets }) => <AlertesTiers donnees={onglets} />}</ModuleTiers>
    </PageMain>
  );
}
