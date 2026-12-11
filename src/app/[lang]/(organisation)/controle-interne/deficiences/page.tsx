import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageMain } from "@/components/layout/page";
import { modeApi } from "@/lib/server/backend";
import { ModuleControleInterne } from "@/features/controle-interne/cadre-api";
import { ActionsDeficiences, DeficiencesApi } from "@/features/controle-interne/vue-deficiences";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Contrôle interne · déficiences") };
}

export default async function Page({ searchParams }: PageProps<"/[lang]/controle-interne/deficiences">) {
  // Les données fictives n’ont que la matrice et le plan de tests.
  if (!modeApi()) redirect("/controle-interne/tests");
  return (
    <PageMain>
      <ModuleControleInterne actif="/controle-interne/deficiences" recherche={searchParams} rendu={(d) => <DeficiencesApi donnees={d} />} actions={(d) => <ActionsDeficiences donnees={d} />} />
    </PageMain>
  );
}
