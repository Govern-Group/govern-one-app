import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { modeApi } from "@/lib/server/backend";
import { ModuleGouvernance } from "@/features/gouvernance/cadre-api";
import { getSeancesApi } from "@/lib/api/gouvernance-reelle";
import { ActionsSeancesApi, SeancesGouvernanceApi } from "@/features/gouvernance/vue-seances-api";
import { getEspaceReunions, getSousSectionsGouvernance } from "@/lib/api/gouvernance";
import { ActionsReunions, EspaceReunionsClient } from "@/features/gouvernance/espace-reunions";
import { OngletsGouvernance } from "@/features/gouvernance/navigation";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Gouvernance · réunions") };
}

export default async function Page() {
  const t = await getT();
  if (modeApi())
    return (
      <PageMain>
        <ModuleGouvernance actif="/gouvernance/reunions" charger={() => getSeancesApi()} rendu={(d) => <SeancesGouvernanceApi donnees={d} />} actions={() => <ActionsSeancesApi />} />
      </PageMain>
    );
  const [sections, espace] = await Promise.all([getSousSectionsGouvernance(), getEspaceReunions()]);
  return (
    <PageMain>
      <PageBody>
        <header className="flex flex-col gap-space-sm">
          <nav aria-label={t("Fil d'Ariane")} className="flex items-center gap-space-xs font-caption text-caption text-on-surface-variant">
            <span>{t("Gouvernance d'entreprise")}</span>
            <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
            <span>{t("Instances délibérantes")}</span>
            <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
            <span className="font-semibold text-primary">{t("Réunions & Comités")}</span>
          </nav>
          <div className="flex flex-col justify-between gap-space-lg md:flex-row md:items-end">
            <div className="flex min-w-0 max-w-3xl flex-1 flex-col">
              <h1 className="font-headline-lg text-headline-lg tracking-tight text-primary">{t("Gouvernance d'Entreprise & Comitologie")}</h1>
              <p className="mt-1 font-body-md text-body-md leading-relaxed text-on-surface-variant">
                {t("Supervision des instances statutaires, gestion des séances délibérantes, tenue des votes et conservation immuable des procès-verbaux.")}
              </p>
            </div>
            <ActionsReunions />
          </div>
        </header>
        <OngletsGouvernance sections={sections} actif="reunions" />
        <EspaceReunionsClient espace={espace} />
      </PageBody>
    </PageMain>
  );
}
