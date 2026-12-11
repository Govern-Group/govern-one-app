import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { StatutExport } from "@/types/administration-export";

/** Carte de premier niveau des écrans d'administration. */
export const SECTION = "flex min-w-0 flex-col gap-space-lg rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-space-xl shadow-xs";
export const SOUS_CARTE = "rounded-lg border border-outline-variant/50 bg-surface-container-low/40 p-space-md";
export const TITRE_CARTE = "font-label-md text-label-sm font-semibold text-on-surface";
export const SURTITRE = "font-caption text-caption tracking-wider text-on-surface-variant uppercase";
export const BOUTON =
  "flex h-9 items-center gap-space-xs rounded border border-outline-variant/70 bg-surface-container-low px-space-md font-label-md text-label-sm font-medium text-on-surface transition-colors hover:bg-surface-container";
export const BOUTON_ICONE = "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface";
export const ETIQUETTE = "inline-flex items-center gap-1 rounded px-2 py-0.5 text-mini font-semibold whitespace-nowrap";

export const STATUTS_EXPORT: Record<StatutExport, { libelle: string; classes: string; icone: string }> = {
  "en-file": { libelle: "En file d'attente", classes: "bg-info-tint text-info", icone: "schedule" },
  "en-cours": { libelle: "En cours", classes: "bg-info-tint text-info", icone: "progress_activity" },
  termine: { libelle: "Terminé", classes: "bg-secondary-fixed text-on-secondary-fixed-variant", icone: "check_circle" },
  echec: { libelle: "Échec", classes: "bg-error-container text-on-error-container", icone: "error" },
  expire: { libelle: "Expiré", classes: "bg-surface-container-high text-on-surface-variant", icone: "timer_off" },
};

const NOMBRE = new Intl.NumberFormat("fr-FR");
const DECIMAL = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });

export const formatNombre = (n: number) => NOMBRE.format(n);

/** Taille lisible à partir d'un volume en Mo (« 3,4 Mo », « 12,6 Go »). */
export function formatTaille(mo: number) {
  if (mo <= 0) return "–";
  if (mo < 1) return `${NOMBRE.format(Math.max(1, Math.round(mo * 1024)))} Ko`;
  if (mo < 1024) return `${DECIMAL.format(mo)} Mo`;
  return `${DECIMAL.format(mo / 1024)} Go`;
}

/** Durée lisible à partir d'un nombre de minutes. */
export function formatDuree(minutes: number) {
  if (minutes < 1) return "moins d'une minute";
  if (minutes < 60) return `${Math.ceil(minutes)} min`;
  const h = Math.floor(minutes / 60);
  const m = Math.ceil(minutes % 60);
  return m ? `${h} h ${String(m).padStart(2, "0")}` : `${h} h`;
}

/** Empreinte abrégée « a3f9c2…77b0 ». */
export const empreinteCourte = (sha: string) => `${sha.slice(0, 8)}…${sha.slice(-6)}`;

/** En-tête d'une carte de premier niveau : pictogramme, titre, badges, description et commandes. */
export function EnTeteSection({ icone, titre, badges, description, children }: { icone: string; titre: string; badges?: ReactNode; description: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col justify-between gap-space-md border-b border-outline-variant/40 pb-space-md md:flex-row md:items-start">
      <div className="flex min-w-0 items-start gap-space-md">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-outline-variant/60 bg-surface-container-low text-primary-container">
          <span className="material-symbols-outlined text-icon-2xl">{icone}</span>
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-space-sm">
            <h2 className="font-headline-sm text-headline-sm text-on-surface">{titre}</h2>
            {badges}
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant">{description}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

/** Interrupteur 44 × 24 px contrôlé (même rendu que l'interrupteur des écrans d'administration). */
export function Bascule({ id, label, checked, onChange, className }: { id: string; label: string; checked: boolean; onChange: (v: boolean) => void; className?: string }) {
  return (
    <label htmlFor={id} className={cn("relative inline-flex shrink-0 cursor-pointer items-center", className)}>
      <input id={id} type="checkbox" role="switch" aria-label={label} checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <div className="peer h-6 w-11 rounded-full bg-surface-container-highest peer-checked:bg-primary-container peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary-container after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:border after:border-outline-variant after:bg-surface-container-lowest after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-surface-container-lowest" />
    </label>
  );
}
