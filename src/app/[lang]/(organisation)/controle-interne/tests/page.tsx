import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { modeApi } from "@/lib/server/backend";
import { ModuleControleInterne } from "@/features/controle-interne/cadre-api";
import { TestsApi, ActionsTests } from "@/features/controle-interne/vue-tests";
import { getCompteursControleInterne, getPlanTests } from "@/lib/api/controle-interne";
import { getUtilisateurs } from "@/lib/api/organisation";
import { ConclusionTest } from "@/features/controle-interne/conclusion-test";
import { ListeTests } from "@/features/controle-interne/liste-tests";
import { OngletsControleInterne } from "@/features/controle-interne/onglets";
import { CarteConstats, DescriptionProcedure, EnTeteExecution, EnTetePlanTests, PiedPlanTests } from "@/features/controle-interne/plan-tests";
import { TableEchantillon } from "@/features/controle-interne/table-echantillon";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Contrôle interne · plan de tests") };
}

export default async function Page({ searchParams }: PageProps<"/[lang]/controle-interne/tests">) {
  if (modeApi())
    return (
      <PageMain>
        <ModuleControleInterne actif="/controle-interne/tests" recherche={searchParams} rendu={(d) => <TestsApi donnees={d} />} actions={(d) => <ActionsTests donnees={d} />} />
      </PageMain>
    );
  const [plan, compteurs, utilisateurs] = await Promise.all([getPlanTests(), getCompteursControleInterne(), getUtilisateurs()]);
  const testeurs = Object.fromEntries(utilisateurs.map((u) => [u.id, { nom: `${u.prenom} ${u.nom}`, initiales: u.initiales }]));
  const { execution } = plan;
  return (
    <PageMain>
      <PageBody>
        <EnTetePlanTests reference={execution.reference} />
        <OngletsControleInterne actif="tests" compteurs={compteurs} />
        <div className="grid grid-cols-1 items-start gap-space-xl lg:grid-cols-12">
          <div className="flex flex-col gap-space-xl lg:col-span-4">
            <ListeTests tests={plan.tests} testActif={plan.testActif} avancement={plan.avancement} testeurs={testeurs} />
            <CarteConstats constats={plan.constats} />
          </div>
          <div className="flex flex-col gap-space-xl lg:col-span-8">
            <EnTeteExecution execution={execution} />
            <DescriptionProcedure execution={execution} />
            <TableEchantillon echantillon={execution.echantillon} />
            <ConclusionTest execution={execution} />
          </div>
        </div>
        <PiedPlanTests pied={execution.pied} />
      </PageBody>
    </PageMain>
  );
}
