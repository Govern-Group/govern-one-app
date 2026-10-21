import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { getEspaceReunions, getSousSectionsGouvernance } from "@/lib/api/gouvernance";
import { ActionsReunions, EspaceReunionsClient } from "@/features/gouvernance/espace-reunions";
import { OngletsGouvernance } from "@/features/gouvernance/navigation";

export const metadata: Metadata = { title: "Gouvernance — réunions" };

export default async function Page() {
  const [sections, espace] = await Promise.all([getSousSectionsGouvernance(), getEspaceReunions()]);
  return (
    <PageMain>
      <PageBody>
        <header className="flex flex-col gap-space-sm">
          <nav aria-label="Fil d'Ariane" className="flex items-center gap-space-xs font-caption text-caption text-on-surface-variant">
            <span>Gouvernance d&apos;entreprise</span>
            <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
            <span>Instances délibérantes</span>
            <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
            <span className="font-semibold text-primary">Réunions &amp; Comités</span>
          </nav>
          <div className="flex flex-col justify-between gap-space-lg md:flex-row md:items-end">
            <div className="flex min-w-0 max-w-3xl flex-1 flex-col">
              <h1 className="font-headline-lg text-headline-lg tracking-tight text-primary">Gouvernance d&apos;Entreprise &amp; Comitologie</h1>
              <p className="mt-1 font-body-md text-body-md leading-relaxed text-on-surface-variant">
                Supervision des instances statutaires, gestion des séances délibérantes, tenue des votes et conservation immuable des procès-verbaux.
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
