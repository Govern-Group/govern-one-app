import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { getActionsPrioritaires } from "@/lib/api/actions";
import { getUtilisateur } from "@/lib/api/organisation";
import { getCockpit } from "@/lib/api/tableau-de-bord";
import { getCockpitReel } from "@/lib/api/tableau-de-bord-reel";
import { modeApi } from "@/lib/server/backend";
import {
  CarteRisquesAccueil,
  CartesCles,
  CategoriesAccueil,
  ControleInterneAccueil,
  EcheancesAccueil,
  EnTeteAccueil,
  EspaceTravailAccueil,
  PackActifAccueil,
  PilotageAccueil,
} from "@/features/tableau-de-bord/accueil-client";
import { EnTeteCockpit } from "@/features/tableau-de-bord/en-tete-cockpit";
import { ActionsPrioritaires, ConformitePacks, CorrespondantRegulateur, KpisCockpitSection, MatriceThermique, SupervisionFiliales, VeilleReglementaire } from "@/features/tableau-de-bord/sections";
import { SuggestionIA } from "@/features/tableau-de-bord/suggestion-ia";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Tableau de bord") };
}

/** Maquette : cockpit prudentiel consolidé de démonstration. */
async function PageMaquette() {
  const [cockpit, { actions, total }, utilisateur] = await Promise.all([getCockpit(), getActionsPrioritaires(), getUtilisateur("u-okonkwo")]);
  return (
    <PageMain>
      <PageBody>
        <EnTeteCockpit prenom={utilisateur?.prenom ?? ""} session={cockpit.session} />
        <KpisCockpitSection kpis={cockpit.kpis} />
        <div className="grid grid-cols-1 items-start gap-space-xl lg:grid-cols-12">
          <div className="flex flex-col gap-space-xl lg:col-span-8">
            <ConformitePacks packs={cockpit.packs} total={cockpit.nombrePacks} />
            <MatriceThermique matrice={cockpit.matrice} />
          </div>
          <div className="flex flex-col gap-space-xl lg:col-span-4">
            <VeilleReglementaire alertes={cockpit.alertes} />
            <SuggestionIA suggestion={cockpit.suggestion} />
            <CorrespondantRegulateur />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-space-xl lg:grid-cols-12">
          <ActionsPrioritaires actions={actions} total={total} />
          <SupervisionFiliales filiales={cockpit.filiales} />
        </div>
      </PageBody>
    </PageMain>
  );
}

/** API réelle : accueil du client connecté — en-tête, cartes clés, agenda et points à traiter, graphiques et pilotage. */
async function CockpitApi() {
  const c = await getCockpitReel();
  return (
    <div className="flex w-full flex-col gap-space-xl">
      <EnTeteAccueil cockpit={c} />
      <CartesCles cockpit={c} />
      <EspaceTravailAccueil cockpit={c} />
      <div className="grid grid-cols-1 gap-space-lg md:grid-cols-2 xl:grid-cols-3">
        <ControleInterneAccueil cockpit={c} />
        <CarteRisquesAccueil cockpit={c} />
        <EcheancesAccueil cockpit={c} />
      </div>
      <div id="pilotage" className="grid scroll-mt-space-xl grid-cols-1 gap-space-lg xl:grid-cols-3">
        <div className="xl:col-span-2">
          <PilotageAccueil indicateurs={c.indicateurs} />
        </div>
        <div className="flex min-w-0 flex-col gap-space-lg">
          <CategoriesAccueil cockpit={c} />
          <PackActifAccueil cockpit={c} />
        </div>
      </div>
    </div>
  );
}

export default async function Page() {
  const tr = await getT();
  if (!modeApi()) return <PageMaquette />;
  return (
    <PageMain className="bg-canvas-vert">
      <PageBody className="lg:px-space-3xl">
        <Suspense fallback={<div aria-busy="true" aria-label={tr("Chargement du tableau de bord")} className="h-96 animate-pulse rounded-xl bg-surface-container" />}>
          <CockpitApi />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}
