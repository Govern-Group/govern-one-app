import type { Metadata } from "next";
import { Suspense } from "react";
import { ToastButton } from "@/components/ui";
import { getCentreExport } from "@/lib/api/administration-export";
import { getExportsReels } from "@/lib/api/export-reel";
import { modeApi } from "@/lib/server/backend";
import { DemandeExport, HistoriqueExports, StockageOrganisation } from "@/features/administration/export/export-api";
import { BOUTON_EN_TETE, BOUTON_EN_TETE_PRINCIPAL } from "@/features/administration/en-tete";
import { OngletsAdministration } from "@/features/administration/onglets";
import { ApiConnecteurs } from "@/features/administration/export/api-connecteurs";
import { CentreExportVue } from "@/features/administration/export/centre-export";
import { ExportsPlanifies } from "@/features/administration/export/exports-planifies";
import { PlanReversibiliteSection } from "@/features/administration/export/plan-reversibilite";
import { TestReversibiliteSection } from "@/features/administration/export/test-reversibilite";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Administration · export & réversibilité") };
}

/** Maquette : centre d’export de démonstration (plan de réversibilité, connecteurs, exports planifiés). */
async function PageMaquette() {
  const tr = await getT();
  const centre = await getCentreExport();
  const { plan, campagne, planifies, clesApi, connecteurs, ...donnees } = centre;
  return (
    <>
      <OngletsAdministration
        actif="export"
        pastille={plan.statut}
        actions={
          <>
            <ToastButton
              toast={tr("Téléchargement du plan de réversibilité")}
              toastDescription={tr("Plan de réversibilité {version}, validé le {date} (PDF signé).", { version: plan.version, date: plan.validation.date })}
              className={BOUTON_EN_TETE}
            >
              <span className="material-symbols-outlined text-icon-md text-on-surface-variant">description</span>
              <span>{tr("Plan de réversibilité (PDF)")}</span>
            </ToastButton>
            <a href="#assistant-export" className={BOUTON_EN_TETE_PRINCIPAL}>
              <span className="material-symbols-outlined text-icon-md">downloading</span>
              <span>{tr("Nouvel export")}</span>
            </a>
          </>
        }
      />
      <PlanReversibiliteSection plan={plan} />
      <CentreExportVue donnees={donnees} />
      <div className="grid grid-cols-1 items-start gap-space-xl xl:grid-cols-2">
        <ExportsPlanifies planifies={planifies} formats={donnees.formats} perimetres={donnees.perimetres} nombreEntites={donnees.entites.length} />
        <ApiConnecteurs cles={clesApi} connecteurs={connecteurs} />
      </div>
      <TestReversibiliteSection campagne={campagne} />
    </>
  );
}

/** API réelle : export complet (réversibilité), historique des exports et stockage de l’organisation. */
async function ExportApi() {
  const donnees = await getExportsReels();
  const dernier = donnees.exports[0];
  return (
    <>
      <OngletsAdministration actif="export" pastille={dernier ? `Dernier export : ${dernier.demandeLe.split(" ")[0]}` : "Aucun export"} />
      <DemandeExport donnees={donnees} />
      <div className="grid grid-cols-1 items-start gap-space-xl 2xl:grid-cols-2">
        {donnees.peutExporter && <HistoriqueExports exports={donnees.exports} />}
        {donnees.stockage && <StockageOrganisation stockage={donnees.stockage} />}
      </div>
    </>
  );
}

export default async function Page() {
  const tr = await getT();
  if (!modeApi()) return <PageMaquette />;
  return (
    <>
      <Suspense fallback={<div aria-busy="true" aria-label={tr("Chargement des exports")} className="h-96 animate-pulse rounded-xl bg-surface-container" />}>
        <ExportApi />
      </Suspense>
    </>
  );
}
