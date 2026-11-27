import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { ToastButton } from "@/components/ui";
import { getCentreExport } from "@/lib/api/administration-export";
import { getExportsReels } from "@/lib/api/export-reel";
import { modeApi } from "@/lib/server/backend";
import { DemandeExport, HistoriqueExports, StockageOrganisation } from "@/features/administration/export/export-api";
import { BOUTON_EN_TETE, BOUTON_EN_TETE_PRINCIPAL, EnTeteAdministration } from "@/features/administration/en-tete";
import { OngletsAdministration } from "@/features/administration/onglets";
import { ApiConnecteurs } from "@/features/administration/export/api-connecteurs";
import { CentreExportVue } from "@/features/administration/export/centre-export";
import { ExportsPlanifies } from "@/features/administration/export/exports-planifies";
import { PlanReversibiliteSection } from "@/features/administration/export/plan-reversibilite";
import { TestReversibiliteSection } from "@/features/administration/export/test-reversibilite";

export const metadata: Metadata = { title: "Administration — export & réversibilité" };

/** Maquette : centre d’export de démonstration (plan de réversibilité, connecteurs, exports planifiés). */
async function PageMaquette() {
  const centre = await getCentreExport();
  const { plan, campagne, planifies, clesApi, connecteurs, ...donnees } = centre;
  return (
    <PageMain>
      <PageBody>
        <EnTeteAdministration
          actions={
            <>
              <ToastButton
                toast="Téléchargement du plan de réversibilité"
                toastDescription={`Plan de réversibilité ${plan.version}, validé le ${plan.validation.date} (PDF signé).`}
                className={BOUTON_EN_TETE}
              >
                <span className="material-symbols-outlined text-icon-md text-on-surface-variant">description</span>
                <span>Plan de réversibilité (PDF)</span>
              </ToastButton>
              <a href="#assistant-export" className={BOUTON_EN_TETE_PRINCIPAL}>
                <span className="material-symbols-outlined text-icon-md">downloading</span>
                <span>Nouvel export</span>
              </a>
            </>
          }
        />
        <OngletsAdministration actif="export" pastille={plan.statut} />
        <PlanReversibiliteSection plan={plan} />
        <CentreExportVue donnees={donnees} />
        <div className="grid grid-cols-1 items-start gap-space-xl xl:grid-cols-2">
          <ExportsPlanifies planifies={planifies} formats={donnees.formats} perimetres={donnees.perimetres} nombreEntites={donnees.entites.length} />
          <ApiConnecteurs cles={clesApi} connecteurs={connecteurs} />
        </div>
        <TestReversibiliteSection campagne={campagne} />
      </PageBody>
    </PageMain>
  );
}

/** API réelle : export complet (réversibilité), historique des exports et stockage de l’organisation. */
async function ExportApi() {
  const donnees = await getExportsReels();
  const dernier = donnees.exports[0];
  return (
    <>
      <OngletsAdministration actif="export" pastille={dernier ? `Dernier export : ${dernier.demandeLe.split(" ")[0]}` : "Aucun export"} />
      <div className="grid grid-cols-1 items-start gap-space-xl xl:grid-cols-12">
        <div className="flex flex-col gap-space-xl xl:col-span-7">
          <DemandeExport donnees={donnees} />
          {donnees.peutExporter && <HistoriqueExports exports={donnees.exports} />}
        </div>
        <div className="xl:col-span-5">{donnees.stockage && <StockageOrganisation stockage={donnees.stockage} />}</div>
      </div>
    </>
  );
}

export default function Page() {
  if (!modeApi()) return <PageMaquette />;
  return (
    <PageMain>
      <PageBody>
        <EnTeteAdministration actions={null} />
        <Suspense fallback={<div aria-busy="true" aria-label="Chargement des exports" className="h-96 animate-pulse rounded-xl bg-surface-container" />}>
          <ExportApi />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}
