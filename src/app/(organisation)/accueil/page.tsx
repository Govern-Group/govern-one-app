import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { getActionsPrioritaires } from "@/lib/api/actions";
import { getUtilisateur } from "@/lib/api/organisation";
import { getCockpit } from "@/lib/api/tableau-de-bord";
import { getCockpitReel } from "@/lib/api/tableau-de-bord-reel";
import { modeApi } from "@/lib/server/backend";
import { IndicateursPilotage, KpisCockpitApi, PacksCockpit } from "@/features/tableau-de-bord/cockpit-api";
import { EnTeteCockpit } from "@/features/tableau-de-bord/en-tete-cockpit";
import { ActionsPrioritaires, ConformitePacks, CorrespondantRegulateur, KpisCockpitSection, MatriceThermique, SupervisionFiliales, VeilleReglementaire } from "@/features/tableau-de-bord/sections";
import { SuggestionIA } from "@/features/tableau-de-bord/suggestion-ia";

export const metadata: Metadata = { title: "Tableau de bord" };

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

/** API réelle : synthèse des risques, actions et preuves, indicateurs de pilotage et packs. */
async function CockpitApi() {
  const c = await getCockpitReel();
  return (
    <>
      <EnTeteCockpit prenom={c.prenom} session={{ identifiant: "", synchronisation: c.synchronisation }} edition={c.edition} />
      <KpisCockpitApi kpis={c.kpis} />
      <div className="grid grid-cols-1 items-start gap-space-xl lg:grid-cols-12">
        <div className="flex flex-col gap-space-xl lg:col-span-8">
          <MatriceThermique matrice={c.matrice} contexte={c.contexteMatrice} />
          <IndicateursPilotage cockpit={c} />
        </div>
        <div className="flex flex-col gap-space-xl lg:col-span-4">
          <PacksCockpit packs={c.packs} />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-space-xl lg:grid-cols-12">
        <ActionsPrioritaires actions={c.actions} total={c.totalActions} />
      </div>
    </>
  );
}

export default function Page() {
  if (!modeApi()) return <PageMaquette />;
  return (
    <PageMain>
      <PageBody>
        <Suspense fallback={<div aria-busy="true" aria-label="Chargement du tableau de bord" className="h-96 animate-pulse rounded-xl bg-surface-container" />}>
          <CockpitApi />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}
