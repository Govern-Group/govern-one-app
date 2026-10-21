import type { ReactNode } from "react";
import { getPolitiqueSecurite } from "@/lib/api/administration";

/** Bouton secondaire des en-têtes d'administration. */
export const BOUTON_EN_TETE =
  "flex h-9 items-center gap-space-xs rounded border border-outline-variant/70 bg-surface-container-lowest px-space-md font-label-md text-label-sm font-medium text-on-surface shadow-xs transition-colors hover:bg-surface-container-low";

/** Bouton principal des en-têtes d'administration. */
export const BOUTON_EN_TETE_PRINCIPAL =
  "flex h-9 items-center gap-space-xs rounded bg-primary-container px-space-md font-label-md text-label-sm font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary";

/** En-tête commun aux écrans d'administration : fil d'Ariane, titre, niveau d'assurance, description et actions. */
export async function EnTeteAdministration({ actions }: { actions: ReactNode }) {
  const { niveauAssurance } = await getPolitiqueSecurite();
  return (
    <header className="flex flex-col gap-space-sm">
      <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-space-xs font-caption text-caption text-on-surface-variant">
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
        <div className="flex shrink-0 items-center gap-space-xs self-start rounded border border-outline-variant/60 bg-surface-container-low px-2.5 py-1 font-caption text-caption text-on-surface-variant md:self-center">
          <span className="material-symbols-outlined text-icon-sm text-primary-container">verified</span>
          <span className="font-medium">Niveau d&apos;assurance : {niveauAssurance}</span>
        </div>
      </div>
      <div className="flex flex-col justify-between gap-space-lg xl:flex-row xl:items-end">
        <p className="max-w-3xl min-w-0 flex-1 font-body-md text-body-md leading-relaxed text-on-surface-variant">
          Supervision des habilitations, conformité des accès RBAC, segmentation multi-filiales et gouvernance des protocoles de sécurité.
        </p>
        <div className="flex shrink-0 flex-wrap items-center gap-space-sm">{actions}</div>
      </div>
    </header>
  );
}
