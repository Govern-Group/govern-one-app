import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

type Props = {
  /** Recherche (SearchBar) placée en premier. */
  search?: ReactNode;
  /** Filtres (Select, boutons…). */
  children?: ReactNode;
  /** Ligne de résumé sous les filtres (compteurs, réinitialisation). */
  summary?: ReactNode;
  className?: string;
};

/** Barre de filtres : recherche, filtres en ligne et résumé. */
export function FilterBar({ search, children, summary, className }: Props) {
  return (
    <div className={cn("rounded-xl bg-surface-container-lowest p-space-md shadow-xs", className)}>
      <div className="flex flex-wrap items-center gap-space-sm">
        {search && <div className="min-w-60 flex-1 basis-80">{search}</div>}
        {children}
      </div>
      {summary && <div className="mt-space-md flex flex-wrap items-center justify-between gap-space-sm text-body-sm">{summary}</div>}
    </div>
  );
}

/** Bouton « Réinitialiser les filtres ». */
export function ResetFiltersButton({ onClick, label = "Réinitialiser les filtres" }: { onClick?: () => void; label?: string }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex items-center gap-1 text-body-sm font-semibold text-secondary hover:text-primary">
      <Icon name="restart_alt" size="sm" />
      {label}
    </button>
  );
}
