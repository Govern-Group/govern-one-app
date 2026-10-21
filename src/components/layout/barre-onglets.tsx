import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Barre d'onglets soulignée, identique à celle de l'administration. */
export function BarreOnglets({ label, children, role }: { label: string; children: ReactNode; role?: string }) {
  return (
    <div className="overflow-x-auto border-b border-outline-variant/70">
      <nav aria-label={label} role={role} className="flex min-w-max items-center gap-space-md font-label-md text-body-sm">
        {children}
      </nav>
    </div>
  );
}

/** Classes d'un onglet : souligné en primaire s'il est actif. */
export function classeOnglet(actif: boolean, desactive = false) {
  return cn(
    "flex items-center border-b-2 px-space-sm py-2.5",
    actif
      ? "gap-2 border-primary-container font-semibold text-primary"
      : "gap-1.5 border-transparent text-on-surface-variant transition-colors hover:text-on-surface",
    desactive && "cursor-default",
  );
}

/** Icône Material d'un onglet. */
export function IconeOnglet({ nom, actif }: { nom: string; actif: boolean }) {
  return <span className={cn("material-symbols-outlined text-icon-md", actif && "text-primary-container")}>{nom}</span>;
}

/** Pastille de l'onglet (compteur ou statut). La pastille active reprend celle de l'administration. */
export function PastilleOnglet({ actif, children }: { actif: boolean; children: ReactNode }) {
  return (
    <span
      className={cn(
        "rounded px-1.5 py-0.5 text-tiny leading-none font-semibold tabular",
        actif ? "bg-secondary-fixed text-on-secondary-fixed-variant" : "bg-surface-container-high text-on-surface-variant",
      )}
    >
      {children}
    </span>
  );
}
