import type { Metadata } from "next";
import { getActionsPrioritaires } from "@/lib/api/actions";
import { getUtilisateur } from "@/lib/api/organisation";
import { getCockpit } from "@/lib/api/tableau-de-bord";
import { EnTeteCockpit } from "@/features/tableau-de-bord/en-tete-cockpit";
import {
  ActionsPrioritaires,
  ConformitePacks,
  CorrespondantRegulateur,
  KpisCockpitSection,
  MatriceThermique,
  SupervisionFiliales,
  VeilleReglementaire,
} from "@/features/tableau-de-bord/sections";
import { SuggestionIA } from "@/features/tableau-de-bord/suggestion-ia";

export const metadata: Metadata = { title: "Tableau de bord" };

export default async function Page() {
  const [cockpit, { actions, total }, utilisateur] = await Promise.all([getCockpit(), getActionsPrioritaires(), getUtilisateur("u-okonkwo")]);
  return (
    <main className="min-h-screen w-full bg-background px-space-xl py-space-xl pt-16">
      <div className="flex w-full flex-col">
        <EnTeteCockpit prenom={utilisateur?.prenom ?? ""} session={cockpit.session} />
        <KpisCockpitSection kpis={cockpit.kpis} />
        <div className="mb-space-xl grid grid-cols-1 items-start gap-space-xl lg:grid-cols-12">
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
      </div>
    </main>
  );
}
