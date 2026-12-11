import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Tr } from "@/i18n/client";

const SELECT =
  "w-full h-9 pl-2.5 pr-8 bg-surface border border-outline-variant/70 rounded-md font-body-sm text-body-sm text-on-surface appearance-none focus:outline-hidden focus:border-primary-container cursor-pointer";

/** Liste déroulante des barres de filtres du module Risques. */
export function ListeDeroulante({ value, onChange, label, children }: { value: string; onChange: (v: string) => void; label: string; children: ReactNode }) {
  return (
    <div className="relative">
      <select aria-label={label} className={SELECT} value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
      <span className="material-symbols-outlined pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-icon-md text-outline">expand_more</span>
    </div>
  );
}

/** Champ de recherche des barres de filtres du module Risques. */
export function ChampRecherche({ value, onChange, label, placeholder }: { value: string; onChange: (v: string) => void; label: string; placeholder: string }) {
  return (
    <div className="relative">
      <span className="material-symbols-outlined absolute top-1/2 left-3 -translate-y-1/2 text-icon-md text-outline">search</span>
      <input
        aria-label={label}
        className="h-9 w-full rounded-md border border-outline-variant/70 bg-surface pr-3 pl-9 font-body-sm text-body-sm text-on-surface transition-colors placeholder:text-outline focus:border-primary-container focus:outline-hidden"
        placeholder={placeholder}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

/** Bouton « Réinitialiser les filtres ». */
export function BoutonReinitialiser({ onClick }: { onClick: () => void }) {
  return (
    <button className="flex items-center gap-1 text-secondary hover:underline" type="button" onClick={onClick}>
      <span className="material-symbols-outlined text-icon-xs">restart_alt</span>
      <span>
        <Tr>{"Réinitialiser les filtres"}</Tr>
      </span>
    </button>
  );
}

/** En-tête de colonne des tableaux du module Risques. */
export const ENTETE_TABLEAU = "h-10 border-b border-outline-variant/50 bg-surface-container-low/70 font-label-sm text-label-sm tracking-wider text-outline uppercase select-none";

/** Pastille d'initiales d'un propriétaire. */
export function Initiales({ initiales, className }: { initiales: string; className?: string }) {
  return (
    <div className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-container/15 font-label-sm text-label-sm font-bold text-primary-container", className)}>
      {initiales}
    </div>
  );
}
