import type { Metadata } from "next";
import { PageMain } from "@/components/layout/page";
import { ModuleTiers, ONGLETS_TIERS } from "@/features/tiers/module-tiers";
import { ContratsSla } from "@/features/tiers/onglets-tiers";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Tiers · Contrats & SLA") };
}

export default function Page() {
  return (
    <PageMain>
      <ModuleTiers actif={ONGLETS_TIERS.contrats}>{({ onglets }) => <ContratsSla donnees={onglets} />}</ModuleTiers>
    </PageMain>
  );
}
