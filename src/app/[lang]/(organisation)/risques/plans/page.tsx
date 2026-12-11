import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { ToastButton } from "@/components/ui";
import { getReferentielsRisques } from "@/lib/api/risques";
import { getPortefeuillePlans } from "@/lib/api/risques-plans";
import { OngletsRegistre } from "@/features/risques/commun";
import { PortefeuillePlans } from "@/features/risques/plans/portefeuille-plans";
import { BOUTON_PRINCIPAL, BOUTON_SECONDAIRE, EnTeteVue, PiedTracabilite } from "@/features/risques/vue-commune";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Risques · plans de traitement") };
}

/** Portefeuille lu dans l'API (plans de chaque risque) ou les maquettes, derrière Suspense. */
async function Portefeuille() {
  const portefeuille = await getPortefeuillePlans();
  return (
    <>
      <PortefeuillePlans plans={portefeuille.plans} sansPlan={portefeuille.sansPlan} />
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

async function Attente() {
  const t = await getT();
  return (
    <div aria-busy="true" aria-label={t("Chargement des plans")} className="flex flex-col gap-space-xl">
      <div className="h-28 animate-pulse rounded-xl bg-surface-container" />
      <div className="h-96 animate-pulse rounded-xl bg-surface-container" />
    </div>
  );
}

export default async function Page() {
  const tr = await getT();
  const t = await getT();
  const referentiels = await getReferentielsRisques();
  return (
    <PageMain>
      <EnTeteVue
        courant={t("Plans de traitement")}
        titre={t("Plans de traitement")}
        description={t("Les réponses aux risques hors appétence : actions, responsables et échéances jusqu’au retour sous la cible.")}
        actions={
          <>
            <ToastButton
              toast={tr("Rapport d'avancement")}
              toastDescription={tr("La synthèse des plans pour le Comité des Risques (PDF) sera bientôt disponible.")}
              toastTone="info"
              className={BOUTON_SECONDAIRE}
            >
              <span className="material-symbols-outlined text-icon-md text-secondary">summarize</span>
              <span>{tr("Rapport au comité")}</span>
            </ToastButton>
            <ToastButton
              toast={tr("Nouveau plan de traitement")}
              toastDescription={tr("Ouvrez la fiche d’un risque évalué du registre pour créer son plan.")}
              toastTone="info"
              className={BOUTON_PRINCIPAL}
            >
              <span className="material-symbols-outlined text-icon-md">add</span>
              <span>{tr("Nouveau plan")}</span>
            </ToastButton>
          </>
        }
      />
      <PageBody className="gap-space-lg lg:px-space-3xl">
        <OngletsRegistre onglets={referentiels.onglets} actif="plans" />
        <Suspense fallback={<Attente />}>
          <Portefeuille />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}
