import type { Metadata } from "next";
import { PageMain } from "@/components/layout/page";
import { ModuleViePrivee, ONGLETS_VIE_PRIVEE } from "@/features/vie-privee/module-vie-privee";
import { AnalysesImpact } from "@/features/vie-privee/onglets-vie-privee";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Vie privée · Analyses d’impact") };
}

export default function Page() {
  return (
    <PageMain>
      <ModuleViePrivee actif={ONGLETS_VIE_PRIVEE.analyses}>{({ onglets }) => <AnalysesImpact donnees={onglets} />}</ModuleViePrivee>
    </PageMain>
  );
}
