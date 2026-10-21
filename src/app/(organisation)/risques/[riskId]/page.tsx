import type { Metadata } from "next";
import { notFound } from "next/navigation";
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

export default async function Page({ params }: PageProps<"/risques/[riskId]">) {
  const { riskId } = await params;
  const fiche = await getFicheRisque(riskId);
  if (!fiche) notFound();
  return (
    <main className="min-h-screen w-full bg-background pt-16">
      <div className="flex w-full flex-col">
        <div className="mx-auto w-full max-w-content-md space-y-6 px-6 py-6">
          <div className="flex flex-col gap-3">
            <FilAriane courant={fiche.risque.id} liens={[{ libelle: "Registre", href: "/risques" }]} />
            <EnTeteFiche fiche={fiche} />
          </div>
          <AlerteAppetence fiche={fiche} />
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <div className="flex flex-col gap-6 lg:col-span-8">
              <Evaluation fiche={fiche} />
              <Kris kris={fiche.kris} />
              <PlanTraitement fiche={fiche} />
            </div>
            <div className="flex flex-col gap-6 lg:col-span-4">
              <ControlesLies fiche={fiche} />
              <Exigences exigences={fiche.exigences} />
              <Journal fiche={fiche} />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
