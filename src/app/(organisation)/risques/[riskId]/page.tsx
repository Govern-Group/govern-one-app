import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { getFicheRisque, getRisqueIds } from "@/lib/api/risques";
import { FilAriane } from "@/features/risques/commun";
import { AlerteAppetence, ControlesLies, EnTeteFiche, Evaluation, Exigences, Journal, Kris, PlanTraitement } from "@/features/risques/fiche";

export async function generateStaticParams() {
  const ids = await getRisqueIds();
  return ids.map((riskId) => ({ riskId }));
}

export async function generateMetadata({ params }: PageProps<"/risques/[riskId]">): Promise<Metadata> {
  const { riskId } = await params;
  return { title: `Risques — fiche ${riskId}` };
}

/** Fiche du risque (lecture des paramètres d'URL derrière Suspense, pour une navigation instantanée). */
async function Fiche({ params }: { params: Promise<{ riskId: string }> }) {
  const { riskId } = await params;
  const fiche = await getFicheRisque(riskId);
  if (!fiche) notFound();
  return (
    <PageBody>
      <div className="flex flex-col gap-3">
        <FilAriane courant={fiche.risque.id} liens={[{ libelle: "Registre", href: "/risques" }]} />
        <EnTeteFiche fiche={fiche} />
      </div>
      <AlerteAppetence fiche={fiche} />
      <div className="grid grid-cols-1 items-start gap-space-xl lg:grid-cols-12">
        <div className="flex flex-col gap-space-xl lg:col-span-8">
          <Evaluation fiche={fiche} />
          <Kris kris={fiche.kris} />
          <PlanTraitement fiche={fiche} />
        </div>
        <div className="flex flex-col gap-space-xl lg:col-span-4">
          <ControlesLies fiche={fiche} />
          <Exigences exigences={fiche.exigences} />
          <Journal fiche={fiche} />
        </div>
      </div>
    </PageBody>
  );
}

export default function Page({ params }: PageProps<"/risques/[riskId]">) {
  return (
    <PageMain>
      <Suspense>
        <Fiche params={params} />
      </Suspense>
    </PageMain>
  );
}
