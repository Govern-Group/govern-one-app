import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { ToastButton } from "@/components/ui";
import { getReferentielsRisques } from "@/lib/api/risques";
import { getPortefeuillePlans } from "@/lib/api/risques-plans";
import { OngletsRegistre } from "@/features/risques/commun";
import { PortefeuillePlans } from "@/features/risques/plans/portefeuille-plans";
import { AnalysePlans, KpisPlans } from "@/features/risques/plans/synthese";
import { BOUTON_PRINCIPAL, BOUTON_SECONDAIRE, EnTeteVue, PiedTracabilite } from "@/features/risques/vue-commune";

export const metadata: Metadata = { title: "Risques — plans de traitement" };

export default async function Page() {
  const [portefeuille, referentiels] = await Promise.all([getPortefeuillePlans(), getReferentielsRisques()]);
  return (
    <PageMain>
      <EnTeteVue
        courant="Plans de traitement"
        titre="Plans de Traitement des Risques Résiduels"
        description="Pilotage des réponses aux risques hors appétence : stratégie retenue, actions, responsables, échéances et budget, jusqu'au retour du score résiduel sous le niveau cible validé par le Comité des Risques."
        actions={
          <>
            <ToastButton
              toast="Rapport d'avancement généré"
              toastDescription={`Synthèse des ${portefeuille.synthese.total} plans préparée pour le prochain Comité des Risques (PDF).`}
              className={BOUTON_SECONDAIRE}
            >
              <span className="material-symbols-outlined text-icon-md text-secondary">summarize</span>
              <span>Rapport Comité des Risques</span>
            </ToastButton>
            <ToastButton toast="Nouveau plan de traitement" toastDescription="Sélectionnez un risque du registre pour initialiser son plan : bientôt disponible." toastTone="info" className={BOUTON_PRINCIPAL}>
              <span className="material-symbols-outlined text-icon-md">add</span>
              <span>Nouveau plan</span>
            </ToastButton>
          </>
        }
      />
      <PageBody>
        <OngletsRegistre onglets={referentiels.onglets} actif="plans" />
        <KpisPlans synthese={portefeuille.synthese} />
        <AnalysePlans portefeuille={portefeuille} />
        <PortefeuillePlans plans={portefeuille.plans} proprietaires={referentiels.proprietaires} />
        <PiedTracabilite
          gauche="Périmètre : risques résiduels critiques et élevés, et risques modérés en limite haute • Stratégies COSO ERM 2017"
          droite="Avancement consolidé depuis le module Mes actions"
        />
      </PageBody>
    </PageMain>
  );
}
