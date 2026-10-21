import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { ToastButton } from "@/components/ui";
import { getPolitiqueSecurite } from "@/lib/api/administration";
import { OngletsAdministration } from "@/features/administration/onglets";
import { PolitiqueSecuriteFormulaire } from "@/features/administration/politique-securite";

export const metadata: Metadata = { title: "Administration — sécurité" };

const BOUTON_EN_TETE =
  "flex h-9 items-center gap-space-xs rounded border border-outline-variant/70 bg-surface-container-lowest px-space-md font-label-md text-label-sm font-medium text-on-surface shadow-xs transition-colors hover:bg-surface-container-low";

export default async function Page() {
  const politique = await getPolitiqueSecurite();
  return (
    <PageMain>
      <PageBody>
        <header className="flex flex-col gap-space-sm">
          <nav aria-label="Fil d'Ariane" className="flex items-center gap-space-xs font-caption text-caption text-on-surface-variant">
            <span>Organisation</span>
            <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
            <span>Groupe Atlantique</span>
            <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
            <span className="font-semibold text-on-surface">Administration générale</span>
          </nav>
          <div className="flex flex-col gap-space-sm md:flex-row md:items-center md:justify-between md:gap-space-md">
            <div className="flex min-w-0 flex-wrap items-center gap-x-space-sm gap-y-1">
              <h1 className="font-headline-lg text-headline-lg tracking-tight text-on-surface">Administration &amp; Sécurité du Tenant</h1>
              <span className="rounded bg-secondary-fixed px-2 py-0.5 text-mini font-semibold tracking-wide text-on-secondary-fixed-variant uppercase">
                Multi-Tenant UEMOA
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-space-xs self-start rounded border border-outline-variant/60 bg-surface-container-low px-2.5 py-1 font-caption md:self-center text-caption text-on-surface-variant">
              <span className="material-symbols-outlined text-icon-sm text-primary-container">verified</span>
              <span className="font-medium">Niveau d&apos;assurance : {politique.niveauAssurance}</span>
            </div>
          </div>
          <div className="flex flex-col justify-between gap-space-lg xl:flex-row xl:items-end">
            <div className="flex min-w-0 max-w-3xl flex-1 flex-col">
              <p className="font-body-md text-body-md leading-relaxed text-on-surface-variant">
                Supervision des habilitations, conformité des accès RBAC, segmentation multi-filiales et gouvernance des protocoles de sécurité.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-space-sm">
              <ToastButton
                toast="Téléchargement de la politique de sécurité"
                toastDescription="PSSI Groupe Atlantique — version homologuée du 14/01/2025 (PDF)."
                className={BOUTON_EN_TETE}
              >
                <span className="material-symbols-outlined text-icon-md text-on-surface-variant">description</span>
                <span>Télécharger politique de sécurité (PDF)</span>
              </ToastButton>
              <ToastButton
                toast="Rapport d'audit trimestriel"
                toastDescription="Le rapport de sécurité du T1 2025 est en cours de génération."
                className={BOUTON_EN_TETE}
              >
                <span className="material-symbols-outlined text-icon-md text-primary-container">fact_check</span>
                <span>Rapport d&apos;audit de sécurité trimestriel</span>
              </ToastButton>
            </div>
          </div>
        </header>
        <OngletsAdministration actif="securite" pastille="Conforme ISO/BCEAO" />
        <PolitiqueSecuriteFormulaire politique={politique} />
      </PageBody>
    </PageMain>
  );
}
