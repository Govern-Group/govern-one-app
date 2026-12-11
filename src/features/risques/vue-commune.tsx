import type { ReactNode } from "react";
import { PageBand } from "@/components/layout/page";
import { cn } from "@/lib/cn";
import { FilAriane } from "./commun";
import { Tr } from "@/i18n/client";

/** Bouton secondaire des en-têtes du module Risques. */
export const BOUTON_SECONDAIRE =
  "flex h-9 items-center gap-space-xs rounded-lg border border-outline-variant/80 bg-surface px-space-md font-label-md text-label-md text-on-surface shadow-xs transition-colors hover:bg-surface-container";

/** Bouton principal des en-têtes du module Risques. */
export const BOUTON_PRINCIPAL =
  "flex h-9 items-center gap-space-xs rounded-lg bg-primary-container px-space-md font-label-md text-label-md font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary";

/** Carte de premier niveau des vues Risques. */
export const CARTE = "rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-space-xl shadow-xs";

/** Titre de section dans une carte. */
export const TITRE_CARTE = "font-headline-sm text-headline-sm font-semibold text-primary";

/** Bandeau d'en-tête commun aux vues du module (fil d'Ariane, titre, description, actions). */
export function EnTeteVue({ courant, titre, description, actions }: { courant: string; titre: string; description: string; actions: ReactNode }) {
  return (
    <PageBand className="border-b border-line bg-surface-container-lowest py-space-xl lg:px-space-3xl">
      <div className="flex flex-col gap-space-lg lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-4xl space-y-space-xs">
          <FilAriane courant={courant} />
          <h1 className="text-headline-lg font-bold tracking-tight text-forest-darker">{titre}</h1>
          <p className="text-body-md text-on-surface-variant">{description}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-space-sm">{actions}</div>
      </div>
    </PageBand>
  );
}

/** Pied d'une carte indicateur. */
export const PIED_KPI = "pt-space-xs border-t border-outline-variant/30 text-on-surface-variant font-caption text-caption";

/** Carte indicateur, au même gabarit que les indicateurs du registre. */
export function CarteKpi({ titre, icone, iconeClassName, children, pied }: { titre: string; icone: string; iconeClassName: string; children: ReactNode; pied: ReactNode }) {
  return (
    <div className="flex flex-col justify-between rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="flex items-center justify-between gap-space-sm">
        <span className="font-label-sm text-label-sm font-semibold tracking-wider text-outline uppercase">{titre}</span>
        <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", iconeClassName)}>
          <span className="material-symbols-outlined text-icon-lg">{icone}</span>
        </span>
      </div>
      <div className="mt-space-sm mb-space-xs flex flex-wrap items-baseline gap-x-space-sm">{children}</div>
      {pied}
    </div>
  );
}

/** Valeur principale d'une carte indicateur. */
export function ValeurKpi({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("font-headline-xl text-headline-xl font-bold tracking-tight text-primary tabular", className)}>{children}</span>;
}

/** Bandeau de traçabilité en bas des vues. */
export function PiedTracabilite({ gauche, droite }: { gauche: ReactNode; droite: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-between gap-space-sm rounded-lg border border-outline-variant/30 bg-surface-container-low p-space-md font-caption text-caption text-outline sm:flex-row">
      <div className="flex items-center gap-space-sm">
        <span className="material-symbols-outlined text-icon-sm text-secondary">verified</span>
        <span>
          <Tr>{gauche}</Tr>
        </span>
      </div>
      <div className="flex items-center gap-space-sm text-primary">
        <span className="inline-block h-2 w-2 rounded-full bg-secondary" />
        <span className="font-medium">
          <Tr>{droite}</Tr>
        </span>
      </div>
    </div>
  );
}
