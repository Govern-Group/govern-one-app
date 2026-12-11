import type { Metadata } from "next";
import { PageMain } from "@/components/layout/page";
import { ModuleViePrivee, ONGLETS_VIE_PRIVEE } from "@/features/vie-privee/module-vie-privee";
import { SousTraitants } from "@/features/vie-privee/onglets-vie-privee";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Vie privée · Sous-traitants & transferts") };
}

export default function Page() {
  return (
    <PageMain>
      <ModuleViePrivee actif={ONGLETS_VIE_PRIVEE.sousTraitants}>{({ onglets }) => <SousTraitants donnees={onglets} />}</ModuleViePrivee>
    </PageMain>
  );
}
