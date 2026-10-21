import type { Metadata } from "next";
import Link from "next/link";
import { PageBody, PageMain } from "@/components/layout/page";
import { getSousSectionsGouvernance } from "@/lib/api/gouvernance";
import { getRegistreDelegations } from "@/lib/api/gouvernance-delegations";
import { DelegationsProvider } from "@/features/gouvernance/delegations/contexte";
import { ActionsDelegations, SyntheseRegistre } from "@/features/gouvernance/delegations/entete";
import { EspaceDelegations } from "@/features/gouvernance/delegations/espace";
import { OngletsGouvernance } from "@/features/gouvernance/navigation";

export const metadata: Metadata = { title: "Gouvernance — délégations de pouvoirs" };

export default async function Page() {
  const [sections, registre] = await Promise.all([getSousSectionsGouvernance(), getRegistreDelegations()]);
  return (
    <PageMain>
      <PageBody>
        <DelegationsProvider registre={registre}>
          <header className="flex flex-col gap-space-sm">
            <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-space-xs font-caption text-caption text-on-surface-variant">
              <Link href="/gouvernance/reunions" className="transition-colors hover:text-primary">
                Gouvernance d&apos;entreprise
              </Link>
              <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
              <span>Pouvoirs &amp; signatures</span>
              <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
              <span className="font-semibold text-primary">Délégations de pouvoirs</span>
              <span className="ml-space-xs rounded bg-surface-container-high px-1.5 py-0.5 text-tiny font-semibold tracking-wider text-on-surface-variant uppercase">OHADA • BCEAO 04-2021</span>
            </nav>
            <div className="flex flex-col justify-between gap-space-lg md:flex-row md:items-end">
              <div className="flex min-w-0 max-w-3xl flex-1 flex-col">
                <h1 className="font-headline-lg text-headline-lg tracking-tight text-primary">Délégations de pouvoirs &amp; de signature</h1>
                <p className="mt-1 font-body-md text-body-md leading-relaxed text-on-surface-variant">
                  Registre des pouvoirs bancaires, d&apos;engagement et de signature réglementaire délégués par le Conseil et la Direction générale : plafonds, périodes de validité, subdélégations et actes signés. <SyntheseRegistre />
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
              <span>ID REF : {registre.pied.reference}</span>
              <span>Dernière synchro : {registre.pied.synchronisation}</span>
            </div>
          </footer>
        </DelegationsProvider>
      </PageBody>
    </PageMain>
  );
}
