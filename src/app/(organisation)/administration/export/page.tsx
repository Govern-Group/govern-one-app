import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { ToastButton } from "@/components/ui";
import { getCentreExport } from "@/lib/api/administration-export";
import { BOUTON_EN_TETE, BOUTON_EN_TETE_PRINCIPAL, EnTeteAdministration } from "@/features/administration/en-tete";
import { OngletsAdministration } from "@/features/administration/onglets";
import { ApiConnecteurs } from "@/features/administration/export/api-connecteurs";
import { CentreExportVue } from "@/features/administration/export/centre-export";
import { ExportsPlanifies } from "@/features/administration/export/exports-planifies";
import { PlanReversibiliteSection } from "@/features/administration/export/plan-reversibilite";
import { TestReversibiliteSection } from "@/features/administration/export/test-reversibilite";

export const metadata: Metadata = { title: "Administration — export & réversibilité" };

export default async function Page() {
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
          <ExportsPlanifies
            planifies={planifies}
            formats={donnees.formats}
            perimetres={donnees.perimetres}
            nombreEntites={donnees.entites.length}
          />
          <ApiConnecteurs cles={clesApi} connecteurs={connecteurs} />
        </div>
        <TestReversibiliteSection campagne={campagne} />
      </PageBody>
    </PageMain>
  );
}
