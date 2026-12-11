import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageMain } from "@/components/layout/page";
import { modeApi } from "@/lib/server/backend";
import { ModuleControleInterne } from "@/features/controle-interne/cadre-api";
import { ActionsRecommandations, RecommandationsApi } from "@/features/controle-interne/vue-recommandations";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Contrôle interne · recommandations des packs") };
}

export default async function Page({ searchParams }: PageProps<"/[lang]/controle-interne/recommandations">) {
  // Les données fictives n’ont que la matrice et le plan de tests.
  if (!modeApi()) redirect("/controle-interne/matrice");
  return (
    <PageMain>
      <ModuleControleInterne actif="/controle-interne/recommandations" recherche={searchParams} rendu={(d) => <RecommandationsApi donnees={d} />} actions={() => <ActionsRecommandations />} />
    </PageMain>
  );
}
