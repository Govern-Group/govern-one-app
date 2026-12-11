import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { getMesActions } from "@/lib/api/actions";
import { getChoixNouvelleAction } from "@/lib/api/actions-reelles";
import { modeApi } from "@/lib/server/backend";
import { EnTeteMesActions, KpisMesActionsSection } from "@/features/actions/en-tete";
import { FileActions } from "@/features/actions/file-actions";
import { NouvelleActionApi } from "@/features/actions/operations-api";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Mes actions") };
}

const BOUTON_NOUVELLE = "flex items-center gap-2 h-9 px-space-lg rounded-xl bg-primary-container text-on-primary hover:bg-primary transition-all font-label-md text-label-md font-medium shadow-xs";

async function Contenu() {
  const donnees = await getMesActions();
  return (
    <>
      <KpisMesActionsSection kpis={donnees.kpis} />
      <FileActions donnees={donnees} />
    </>
  );
}

async function BoutonNouvelle() {
  return <NouvelleActionApi choix={await getChoixNouvelleAction()} className={BOUTON_NOUVELLE} />;
}

export default async function Page() {
  const tr = await getT();
  return (
    <PageMain>
      <PageBody>
        <EnTeteMesActions
          actions={
            modeApi() ? (
              <Suspense>
                <BoutonNouvelle />
              </Suspense>
            ) : undefined
          }
        />
        <Suspense fallback={<div aria-busy="true" aria-label={tr("Chargement de vos actions")} className="h-96 animate-pulse rounded-xl bg-surface-container" />}>
          <Contenu />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}
