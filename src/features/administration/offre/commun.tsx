import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { EtatModule, StatutFacture } from "@/types/administration-offre";
import type { BadgeTone } from "@/components/ui";

/** Carte de premier niveau des écrans d'administration. */
export const CARTE = "flex flex-col gap-space-lg rounded-xl bg-surface-container-lowest p-space-xl shadow-xs";
/** Bouton secondaire compact des cartes. */
export const BOUTON_CARTE =
  "flex h-8 items-center gap-space-xs whitespace-nowrap rounded border border-outline-variant/70 bg-surface-container-lowest px-space-md font-label-md text-label-sm font-medium text-on-surface transition-colors hover:bg-surface-container-low";
/** Libellé de rubrique (petites capitales). */
export const RUBRIQUE = "font-caption text-caption font-semibold tracking-wider text-on-surface-variant uppercase";

const XOF = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
const EUR = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

/** Séparateur de milliers : espace insécable pleine (plus lisible que l'espace fine d'Intl). */
const insecable = (texte: string) => texte.replace(/ /g, " ");

/** Montant en francs CFA (ex. « 24 600 000 XOF »). */
export const formatXof = (montant: number) => `${insecable(XOF.format(montant))} XOF`;
/** Montant en euros (ex. « 150 010 € »). */
export const formatEur = (montant: number) => insecable(EUR.format(montant));
/** Nombre avec un nombre fixe de décimales. */
export const formatNombre = (valeur: number, decimales = 0) =>
  insecable(new Intl.NumberFormat("fr-FR", { minimumFractionDigits: decimales, maximumFractionDigits: decimales }).format(valeur));

export const ETAT_MODULE: Record<EtatModule, { libelle: string; ton: BadgeTone }> = {
  inclus: { libelle: "Inclus", ton: "success" },
  option: { libelle: "Option souscrite", ton: "info" },
  essai: { libelle: "Essai", ton: "warning" },
  disponible: { libelle: "Disponible", ton: "muted" },
};

export const STATUT_FACTURE: Record<StatutFacture, { libelle: string; ton: BadgeTone }> = {
  payee: { libelle: "Payée", ton: "success" },
  "en-attente": { libelle: "En attente", ton: "warning" },
  "en-retard": { libelle: "En retard", ton: "danger-soft" },
};

/** En-tête de bloc : pictogramme, titre, description et actions à droite. */
export function EnTeteBloc({ icone, titre, description, children, className }: { icone: string; titre: ReactNode; description?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col justify-between gap-space-md border-b border-outline-variant/40 pb-space-md md:flex-row md:items-start", className)}>
      <div className="flex min-w-0 items-start gap-space-md">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-outline-variant/60 bg-surface-container-low text-primary-container">
          <span className="material-symbols-outlined text-icon-2xl">{icone}</span>
        </div>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="font-headline-sm text-headline-sm text-on-surface">{titre}</h2>
          {description && <p className="font-body-sm text-body-sm text-on-surface-variant">{description}</p>}
        </div>
      </div>
      {children && <div className="flex shrink-0 flex-wrap items-center gap-space-sm">{children}</div>}
    </div>
  );
}
