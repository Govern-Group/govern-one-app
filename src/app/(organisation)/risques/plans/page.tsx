import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { ToastButton } from "@/components/ui";
import { getReferentielsRisques } from "@/lib/api/risques";
import { getPortefeuillePlans } from "@/lib/api/risques-plans";
import { getReferentielsReels } from "@/lib/api/risques-reels";
import { modeApi } from "@/lib/server/backend";
import { OngletsRegistre } from "@/features/risques/commun";
import { PortefeuillePlans } from "@/features/risques/plans/portefeuille-plans";
import { AnalysePlans, KpisPlans } from "@/features/risques/plans/synthese";
import { BOUTON_PRINCIPAL, BOUTON_SECONDAIRE, EnTeteVue, PiedTracabilite } from "@/features/risques/vue-commune";

export const metadata: Metadata = { title: "Risques — plans de traitement" };

/** Portefeuille lu dans l'API (plans de chaque risque) ou les maquettes, derrière Suspense. */
async function Portefeuille() {
  const [portefeuille, referentiels] = await Promise.all([getPortefeuillePlans(), modeApi() ? getReferentielsReels() : getReferentielsRisques()]);
  return (
    <>
      <KpisPlans synthese={portefeuille.synthese} reel={portefeuille.reel} />
      <AnalysePlans portefeuille={portefeuille} />
      <PortefeuillePlans plans={portefeuille.plans} proprietaires={referentiels.proprietaires} />
      <PiedTracabilite
        gauche={
          portefeuille.reel
            ? "Périmètre : plans Brouillon et actifs des risques évalués • Stratégies réduire, transférer, éviter"
            : "Périmètre : risques résiduels critiques et élevés, et risques modérés en limite haute • Stratégies COSO ERM 2017"
        }
        droite="Avancement consolidé depuis le module Mes actions"
      />
    </>
  );
}

function Attente() {
  return (
    <div aria-busy="true" aria-label="Chargement des plans" className="flex flex-col gap-space-xl">
      <div className="h-28 animate-pulse rounded-xl bg-surface-container" />
      <div className="h-96 animate-pulse rounded-xl bg-surface-container" />
    </div>
  );
}

export default async function Page() {
  const referentiels = await getReferentielsRisques();
  return (
    <PageMain>
      <EnTeteVue
        courant="Plans de traitement"
        titre="Plans de Traitement des Risques Résiduels"
        description="Pilotage des réponses aux risques hors appétence : stratégie retenue, actions, responsables, échéances et budget, jusqu'au retour du score résiduel sous le niveau cible validé par le Comité des Risques."
        actions={
          <>
            <ToastButton toast="Rapport d'avancement" toastDescription="La synthèse des plans pour le Comité des Risques (PDF) sera bientôt disponible." toastTone="info" className={BOUTON_SECONDAIRE}>
              <span className="material-symbols-outlined text-icon-md text-secondary">summarize</span>
              <span>Rapport Comité des Risques</span>
            </ToastButton>
            <ToastButton toast="Nouveau plan de traitement" toastDescription="Ouvrez la fiche d’un risque évalué du registre pour créer son plan." toastTone="info" className={BOUTON_PRINCIPAL}>
              <span className="material-symbols-outlined text-icon-md">add</span>
              <span>Nouveau plan</span>
            </ToastButton>
          </>
        }
      />
      <PageBody>
        <OngletsRegistre onglets={referentiels.onglets} actif="plans" />
        <Suspense fallback={<Attente />}>
          <Portefeuille />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}
