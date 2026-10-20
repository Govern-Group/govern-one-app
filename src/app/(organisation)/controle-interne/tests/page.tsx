import type { Metadata } from "next";
import { getCompteursControleInterne, getPlanTests } from "@/lib/api/controle-interne";
import { getUtilisateurs } from "@/lib/api/organisation";
import { ConclusionTest } from "@/features/controle-interne/conclusion-test";
import { ListeTests } from "@/features/controle-interne/liste-tests";
import {
  CarteConstats,
  DescriptionProcedure,
  EnTeteExecution,
  EnTetePlanTests,
  OngletsPlanTests,
  PiedPlanTests,
} from "@/features/controle-interne/plan-tests";
import { TableEchantillon } from "@/features/controle-interne/table-echantillon";

export const metadata: Metadata = { title: "Contrôle interne — plan de tests" };

export default async function Page() {
  const [plan, compteurs, utilisateurs] = await Promise.all([getPlanTests(), getCompteursControleInterne(), getUtilisateurs()]);
  const testeurs = Object.fromEntries(utilisateurs.map((u) => [u.id, { nom: `${u.prenom} ${u.nom}`, initiales: u.initiales }]));
  const { execution } = plan;
  return (
    <main className="w-full flex-1 bg-surface px-space-xl py-space-xl pt-16">
      <div className="flex w-full flex-col">
        <EnTetePlanTests reference={execution.reference} />
        <OngletsPlanTests compteurs={compteurs} />
        <div className="grid grid-cols-1 items-start gap-space-2xl lg:grid-cols-12">
          <div className="flex flex-col gap-space-lg lg:col-span-4">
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
      </div>
    </main>
  );
}
