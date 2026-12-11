import type { Metadata } from "next";
import { PageMain } from "@/components/layout/page";
import { ModuleTiers, ONGLETS_TIERS } from "@/features/tiers/module-tiers";
import { DueDiligences } from "@/features/tiers/onglets-tiers";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Tiers · Due diligences") };
}

export default function Page() {
  return (
    <PageMain>
      <ModuleTiers actif={ONGLETS_TIERS.diligences}>{({ onglets }) => <DueDiligences donnees={onglets} />}</ModuleTiers>
    </PageMain>
  );
}
