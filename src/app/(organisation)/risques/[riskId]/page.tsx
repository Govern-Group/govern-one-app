import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { getFicheRisque, getRisqueIds } from "@/lib/api/risques";
import { getFormulaireCotation } from "@/lib/api/risques-reels";
import { getPlansRisqueReels } from "@/lib/api/risques-plans-reels";
import { getAcceptationsRisque } from "@/lib/api/risques-acceptations";
import { AcceptationRisqueApi } from "@/features/risques/acceptations/acceptation-risque";
import { PlanRisqueApi } from "@/features/risques/plans/plan-risque";
import { modeApi } from "@/lib/server/backend";
import { CoterRisque } from "@/features/risques/coter-risque";
import { ActionsEnTeteRisque, AppetenceRisque, CotationEnAttenteApi, ExigencesApi, SignauxRisque } from "@/features/risques/fiche-api";
import { getComplementsFiche } from "@/lib/api/risques-fiche-reelle";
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
  if (modeApi()) await connection(); // données vivantes : rendu à la requête
  const [fiche, formulaire, plans, acceptations, complements] = await Promise.all([
    getFicheRisque(riskId),
    modeApi() ? getFormulaireCotation(riskId) : null,
    modeApi() ? getPlansRisqueReels(riskId).catch(() => null) : null,
    modeApi() ? getAcceptationsRisque(riskId).catch(() => null) : null,
    modeApi() ? getComplementsFiche(riskId).catch(() => null) : null,
  ]);
  if (!fiche) notFound();
  const reference = fiche.risque.reference ?? fiche.risque.id;
  return (
    <PageBody>
      <div className="flex flex-col gap-3">
        <FilAriane courant={fiche.risque.reference ?? fiche.risque.id} liens={[{ libelle: "Registre", href: "/risques" }]} />
        <EnTeteFiche
          fiche={fiche}
          actions={complements && <ActionsEnTeteRisque c={complements} />}
          cotation={formulaire && <CoterRisque formulaire={formulaire} reference={reference} dejaCote={fiche.risque.residuel.score > 0} />}
        />
      </div>
      {complements ? <CotationEnAttenteApi c={complements} /> : <AlerteAppetence fiche={fiche} />}
      <div className="grid grid-cols-1 items-start gap-space-xl lg:grid-cols-12">
        <div className="flex flex-col gap-space-xl lg:col-span-8">
          <Evaluation fiche={fiche} />
          <Kris kris={fiche.kris} />
          {plans ? <PlanRisqueApi donnees={plans} /> : <PlanTraitement fiche={fiche} />}
          {acceptations && <AcceptationRisqueApi donnees={acceptations} />}
        </div>
        <div className="flex flex-col gap-space-xl lg:col-span-4">
          {complements ? (
            <>
              <AppetenceRisque c={complements} />
              <SignauxRisque c={complements} />
              <ExigencesApi c={complements} />
            </>
          ) : (
            <>
              <ControlesLies fiche={fiche} />
              <Exigences exigences={fiche.exigences} />
            </>
          )}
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
