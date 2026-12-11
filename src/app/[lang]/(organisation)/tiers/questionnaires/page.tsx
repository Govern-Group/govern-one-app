import type { Metadata } from "next";
import { PageMain } from "@/components/layout/page";
import { ModuleTiers, ONGLETS_TIERS } from "@/features/tiers/module-tiers";
import { Questionnaires } from "@/features/tiers/onglets-tiers";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Tiers · Questionnaires") };
}

export default function Page() {
  return (
    <PageMain>
      <ModuleTiers actif={ONGLETS_TIERS.questionnaires}>{({ onglets }) => <Questionnaires donnees={onglets} />}</ModuleTiers>
    </PageMain>
  );
}
