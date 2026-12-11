import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageBand, PageBody, PageMain } from "@/components/layout/page";
import { getFicheRisque, getRisqueIds } from "@/lib/api/risques";
import { getFormulaireCotation } from "@/lib/api/risques-reels";
import { getPlansRisqueReels } from "@/lib/api/risques-plans-reels";
import { getAcceptationsRisque } from "@/lib/api/risques-acceptations";
import { AcceptationRisqueApi } from "@/features/risques/acceptations/acceptation-risque";
import { PlanRisqueApi } from "@/features/risques/plans/plan-risque";
import { modeApi } from "@/lib/server/backend";
import { CoterRisque } from "@/features/risques/coter-risque";
import { ActionsEnTeteRisque, AppetenceRisque, CotationEnAttenteApi, CotationsMigrationApi, ExigencesApi, SignauxRisque } from "@/features/risques/fiche-api";
import { getComplementsFiche } from "@/lib/api/risques-fiche-reelle";
import { FilAriane } from "@/features/risques/commun";
import { ActionsMaquetteFiche, AlerteAppetence, ControlesLies, Evaluation, Exigences, Journal, Kris, PlanTraitement } from "@/features/risques/fiche";
import { AlerteFiche, avancementTraitement, ChiffresCles, type ContexteFiche, EnTeteRisque, VueEnsemble } from "@/features/risques/fiche-synthese";
import { BarreOnglets, FicheAOnglets, type OngletFiche, PanneauOnglet } from "@/features/risques/onglets-fiche";

export async function generateStaticParams() {
  const ids = await getRisqueIds();
  return ids.map((riskId) => ({ riskId }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/risques/[riskId]">): Promise<Metadata> {
  const { riskId } = await params;
  return { title: `Risques · fiche ${riskId}` };
}

const ONGLETS = ["ensemble", "evaluation", "traitement", "controles", "conformite", "historique"];

/** Fiche du risque à onglets (lecture des paramètres d'URL derrière Suspense, pour une navigation instantanée). */
async function Fiche({ params, searchParams }: { params: Promise<{ riskId: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ riskId }, recherche] = await Promise.all([params, searchParams]);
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
  const ctx: ContexteFiche = { fiche, complements, plans };
  const peutCoter = Boolean(formulaire?.disponible && !formulaire.cotationEnAttente);
  const traitement = avancementTraitement(ctx);
  const nbControles = fiche.controlesLies.length + fiche.kris.length + (complements?.signaux.length ?? 0);
  const nbExigences = complements ? complements.liens.length : fiche.exigences.length;
  const onglets: OngletFiche[] = [
    { id: "ensemble", libelle: "Vue d’ensemble", icone: "dashboard" },
    { id: "evaluation", libelle: "Évaluation", icone: "balance" },
    { id: "traitement", libelle: "Traitement", icone: "assignment", compte: traitement ? `${traitement.faites}/${traitement.total}` : undefined },
    { id: "controles", libelle: "Contrôles et indicateurs", icone: "fact_check", compte: nbControles ? String(nbControles) : undefined },
    { id: "conformite", libelle: "Conformité", icone: "policy", compte: nbExigences ? String(nbExigences) : undefined },
    { id: "historique", libelle: "Historique", icone: "history" },
  ];
  const demande = typeof recherche.onglet === "string" ? recherche.onglet : "";
  const initial = ONGLETS.includes(demande) ? demande : "ensemble";

  return (
    <FicheAOnglets initial={initial}>
      <PageBand className="border-b border-line bg-surface-container-lowest pt-space-lg lg:px-space-3xl">
        <div className="flex flex-col gap-space-md">
          <FilAriane courant={reference} liens={[{ libelle: "Registre", href: "/risques" }]} />
          <EnTeteRisque
            ctx={ctx}
            actions={
              complements || formulaire ? (
                <>
                  {complements && <ActionsEnTeteRisque c={complements} />}
                  {formulaire && <CoterRisque formulaire={formulaire} reference={reference} dejaCote={fiche.risque.residuel.score > 0} />}
                </>
              ) : (
                <ActionsMaquetteFiche fiche={fiche} />
              )
            }
          />
          <ChiffresCles ctx={ctx} />
          <BarreOnglets onglets={onglets} />
        </div>
      </PageBand>

      <PageBody className="gap-space-lg lg:px-space-3xl">
        {complements ? (
          <>
            <CotationEnAttenteApi c={complements} />
            <CotationsMigrationApi c={complements} />
          </>
        ) : (
          <AlerteAppetence fiche={fiche} />
        )}
        <AlerteFiche ctx={ctx} peutCoter={peutCoter} />

        <PanneauOnglet id="ensemble">
          <VueEnsemble ctx={ctx} peutCoter={peutCoter} />
        </PanneauOnglet>
        <PanneauOnglet id="evaluation">
          <Evaluation fiche={fiche} />
        </PanneauOnglet>
        <PanneauOnglet id="traitement">
          <div className={acceptations ? "grid grid-cols-1 items-start gap-space-lg xl:grid-cols-[minmax(0,1fr)_24rem]" : "flex flex-col gap-space-lg"}>
            {plans ? <PlanRisqueApi donnees={plans} /> : <PlanTraitement fiche={fiche} />}
            {acceptations && <AcceptationRisqueApi donnees={acceptations} />}
          </div>
        </PanneauOnglet>
        <PanneauOnglet id="controles">
          <ControlesLies fiche={fiche} />
          <div className={complements?.signaux.length ? "grid grid-cols-1 items-start gap-space-lg xl:grid-cols-2" : "flex flex-col gap-space-lg"}>
            <Kris kris={fiche.kris} />
            {complements && <SignauxRisque c={complements} />}
          </div>
        </PanneauOnglet>
        <PanneauOnglet id="conformite">
          <div className="grid grid-cols-1 items-start gap-space-lg xl:grid-cols-[minmax(0,1fr)_24rem]">
            {complements ? <ExigencesApi c={complements} /> : <Exigences exigences={fiche.exigences} />}
            {complements && <AppetenceRisque c={complements} />}
          </div>
        </PanneauOnglet>
        <PanneauOnglet id="historique">
          <Journal fiche={fiche} />
        </PanneauOnglet>
      </PageBody>
    </FicheAOnglets>
  );
}

export default function Page({ params, searchParams }: PageProps<"/[lang]/risques/[riskId]">) {
  return (
    <PageMain>
      <Suspense>
        <Fiche params={params} searchParams={searchParams} />
      </Suspense>
    </PageMain>
  );
}
