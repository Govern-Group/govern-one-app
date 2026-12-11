import type { Metadata } from "next";
import Link from "next/link";
import { PageBody, PageMain } from "@/components/layout/page";
import { modeApi } from "@/lib/server/backend";
import { ModuleGouvernance } from "@/features/gouvernance/cadre-api";
import { getInstancesApi } from "@/lib/api/gouvernance-reelle";
import { ActionsInstancesApi, InstancesGouvernanceApi } from "@/features/gouvernance/vue-instances-api";
import { getSousSectionsGouvernance } from "@/lib/api/gouvernance";
import { getEspaceInstances } from "@/lib/api/gouvernance-instances";
import { ActionsInstances } from "@/features/gouvernance/instances/actions-instances";
import { EspaceInstancesClient } from "@/features/gouvernance/instances/espace-instances";
import { KpisInstancesSection } from "@/features/gouvernance/instances/kpis-instances";
import { OngletsGouvernance } from "@/features/gouvernance/navigation";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Gouvernance · instances") };
}

export default async function Page() {
  const t = await getT();
  if (modeApi())
    return (
      <PageMain>
        <ModuleGouvernance
          actif="/gouvernance/instances"
          charger={() => getInstancesApi()}
          rendu={(d) => <InstancesGouvernanceApi donnees={d} />}
          actions={(d) => <ActionsInstancesApi donnees={d} />}
        />
      </PageMain>
    );
  const [sections, espace] = await Promise.all([getSousSectionsGouvernance(), getEspaceInstances()]);
  const conseil = espace.instances.find((i) => i.id === "ca");
  const chartes = [...new Map(espace.instances.flatMap((i) => i.referentiels).map((r) => [r.code, r])).values()];
  return (
    <PageMain>
      <PageBody>
        <header className="flex flex-col gap-space-sm">
          <nav aria-label={t("Fil d'Ariane")} className="flex flex-wrap items-center gap-space-xs font-caption text-caption text-on-surface-variant">
            <Link href="/gouvernance/reunions" className="transition-colors hover:text-primary">
              {t("Gouvernance d'entreprise")}
            </Link>
            <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
            <span>{t("Instances délibérantes")}</span>
            <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
            <span className="font-semibold text-primary">{t("Instances")}</span>
            <span className="ml-space-xs rounded bg-surface-container-high px-1.5 py-0.5 text-tiny font-semibold tracking-wider text-on-surface-variant uppercase">{t("OHADA • BCEAO")}</span>
          </nav>
          <div className="flex flex-col justify-between gap-space-lg md:flex-row md:items-end">
            <div className="flex min-w-0 max-w-3xl flex-1 flex-col">
              <h1 className="font-headline-lg text-headline-lg tracking-tight text-primary">{t("Instances Statutaires & Comités Spécialisés")}</h1>
              <p className="mt-1 font-body-md text-body-md leading-relaxed text-on-surface-variant">
                {t("Composition du Conseil d'Administration et de ses comités, suivi des mandats et agréments, assiduité des administrateurs et évaluation annuelle du fonctionnement.")}
              </p>
            </div>
            <ActionsInstances
              administrateurs={espace.administrateurs}
              chartes={chartes}
              prochainConseil={conseil?.calendrier.find((s) => s.statut === "programmee")?.dateLongue}
              nombreAdministrateurs={espace.kpis.administrateurs}
            />
          </div>
        </header>
        <OngletsGouvernance sections={sections} actif="instances" />
        <KpisInstancesSection kpis={espace.kpis} />
        <EspaceInstancesClient espace={espace} />
        <footer className="flex flex-col items-center justify-between gap-space-sm border-t border-surface-container pt-space-md font-caption text-caption text-on-surface-variant sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-icon-sm text-primary">lock_clock</span>
            <span>{espace.pied.mention}</span>
          </div>
          <div className="flex shrink-0 items-center gap-space-md font-mono text-mini">
            <span>{t("ID REF : {reference}", { reference: espace.pied.reference })}</span>
            <span>{t("Situation au {dateReferenceTexte}", { dateReferenceTexte: espace.dateReferenceTexte })}</span>
          </div>
        </footer>
      </PageBody>
    </PageMain>
  );
}
