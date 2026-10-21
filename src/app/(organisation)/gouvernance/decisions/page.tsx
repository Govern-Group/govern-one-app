import type { Metadata } from "next";
import Link from "next/link";
import { PageBody, PageMain } from "@/components/layout/page";
import { ToastButton } from "@/components/ui";
import { getSousSectionsGouvernance } from "@/lib/api/gouvernance";
import { getRegistreDecisions } from "@/lib/api/gouvernance-decisions";
import { RegistreDecisionsClient } from "@/features/gouvernance/decisions/registre-decisions";
import { OngletsGouvernance } from "@/features/gouvernance/navigation";

export const metadata: Metadata = { title: "Gouvernance — décisions & mandats" };

export default async function Page() {
  const [sections, registre] = await Promise.all([getSousSectionsGouvernance(), getRegistreDecisions()]);
  return (
    <PageMain>
      <PageBody>
        <header className="flex flex-col gap-space-sm">
          <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-space-xs font-caption text-caption text-on-surface-variant">
            <Link href="/gouvernance/reunions" className="transition-colors hover:text-primary">
              Gouvernance d&apos;entreprise
            </Link>
            <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
            <span>Instances délibérantes</span>
            <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
            <span className="font-semibold text-primary">Décisions &amp; Mandats</span>
          </nav>
          <div className="flex flex-col justify-between gap-space-lg md:flex-row md:items-end">
            <div className="flex min-w-0 max-w-3xl flex-1 flex-col">
              <h1 className="font-headline-lg text-headline-lg tracking-tight text-primary">Registre des Décisions &amp; Mandats</h1>
              <p className="mt-1 font-body-md text-body-md leading-relaxed text-on-surface-variant">
                Suivi de l&apos;exécution des délibérations du Conseil et des comités spécialisés : mandats confiés, porteurs, échéances, jalons et preuves d&apos;exécution.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-space-sm">
              <Link
                href="/gouvernance/reunions"
                className="flex h-9 items-center gap-space-xs rounded-lg bg-surface-container-lowest px-space-md font-label-md text-label-sm font-medium text-on-surface shadow-xs transition-colors hover:bg-surface-container-high"
              >
                <span className="material-symbols-outlined text-icon-md text-on-surface-variant">event_note</span>
                <span>Séances d&apos;origine</span>
              </Link>
              <ToastButton
                toast="Export du registre lancé"
                toastDescription={`Registre des ${registre.decisions.length} décisions et mandats (XLSX + PDF/A scellé) en cours de génération.`}
                toastTone="info"
                className="flex h-9 items-center gap-space-xs rounded-lg bg-primary-container px-space-md font-label-md text-label-sm font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary"
              >
                <span className="material-symbols-outlined text-icon-md">download</span>
                <span>Exporter le registre</span>
              </ToastButton>
            </div>
          </div>
        </header>
        <OngletsGouvernance sections={sections} actif="decisions" />
        <RegistreDecisionsClient registre={registre} />
        <footer className="flex flex-col items-center justify-between gap-space-sm border-t border-surface-container pt-space-md font-caption text-caption text-on-surface-variant sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-icon-sm text-primary">lock_clock</span>
            <span>{registre.registre.mention}</span>
          </div>
          <span className="shrink-0 font-mono text-mini">ID REG : {registre.registre.identifiant}</span>
        </footer>
      </PageBody>
    </PageMain>
  );
}
