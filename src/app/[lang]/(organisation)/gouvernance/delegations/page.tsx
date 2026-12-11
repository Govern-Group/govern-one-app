import type { Metadata } from "next";
import Link from "next/link";
import { PageBody, PageMain } from "@/components/layout/page";
import { modeApi } from "@/lib/server/backend";
import { ModuleGouvernance } from "@/features/gouvernance/cadre-api";
import { getDelegationsApi } from "@/lib/api/gouvernance-reelle";
import { ActionsDelegationsApi, DelegationsGouvernanceApi } from "@/features/gouvernance/vue-decisions-api";
import { getSousSectionsGouvernance } from "@/lib/api/gouvernance";
import { getRegistreDelegations } from "@/lib/api/gouvernance-delegations";
import { DelegationsProvider } from "@/features/gouvernance/delegations/contexte";
import { ActionsDelegations, SyntheseRegistre } from "@/features/gouvernance/delegations/entete";
import { EspaceDelegations } from "@/features/gouvernance/delegations/espace";
import { OngletsGouvernance } from "@/features/gouvernance/navigation";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Gouvernance · délégations de pouvoirs") };
}

export default async function Page() {
  const t = await getT();
  if (modeApi())
    return (
      <PageMain>
        <ModuleGouvernance
          actif="/gouvernance/delegations"
          charger={() => getDelegationsApi()}
          rendu={(d) => <DelegationsGouvernanceApi donnees={d} />}
          actions={(d) => <ActionsDelegationsApi donnees={d} />}
        />
      </PageMain>
    );
  const [sections, registre] = await Promise.all([getSousSectionsGouvernance(), getRegistreDelegations()]);
  return (
    <PageMain>
      <PageBody>
        <DelegationsProvider registre={registre}>
          <header className="flex flex-col gap-space-sm">
            <nav aria-label={t("Fil d'Ariane")} className="flex flex-wrap items-center gap-space-xs font-caption text-caption text-on-surface-variant">
              <Link href="/gouvernance/reunions" className="transition-colors hover:text-primary">
                {t("Gouvernance d'entreprise")}
              </Link>
              <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
              <span>{t("Pouvoirs & signatures")}</span>
              <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
              <span className="font-semibold text-primary">{t("Délégations de pouvoirs")}</span>
              <span className="ml-space-xs rounded bg-surface-container-high px-1.5 py-0.5 text-tiny font-semibold tracking-wider text-on-surface-variant uppercase">{t("OHADA • BCEAO 04-2021")}</span>
            </nav>
            <div className="flex flex-col justify-between gap-space-lg md:flex-row md:items-end">
              <div className="flex min-w-0 max-w-3xl flex-1 flex-col">
                <h1 className="font-headline-lg text-headline-lg tracking-tight text-primary">{t("Délégations de pouvoirs & de signature")}</h1>
                <p className="mt-1 font-body-md text-body-md leading-relaxed text-on-surface-variant">
                  {t(
                    "Registre des pouvoirs bancaires, d'engagement et de signature réglementaire délégués par le Conseil et la Direction générale : plafonds, périodes de validité, subdélégations et actes signés.",
                  )}{" "}
                  <SyntheseRegistre />
                </p>
              </div>
              <ActionsDelegations />
            </div>
          </header>
          <OngletsGouvernance sections={sections} actif="delegations" />
          <EspaceDelegations />
          <footer className="flex flex-col items-center justify-between gap-space-sm border-t border-surface-container pt-space-md font-caption text-caption text-on-surface-variant sm:flex-row">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-icon-sm text-primary">lock_clock</span>
              <span>{registre.pied.mention}</span>
            </div>
            <div className="flex items-center gap-space-md font-mono text-mini">
              <span>{t("ID REF : {reference}", { reference: registre.pied.reference })}</span>
              <span>{t("Dernière synchro : {synchronisation}", { synchronisation: registre.pied.synchronisation })}</span>
            </div>
          </footer>
        </DelegationsProvider>
      </PageBody>
    </PageMain>
  );
}
