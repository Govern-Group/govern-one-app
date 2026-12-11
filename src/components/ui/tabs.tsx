"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";
import { useT } from "@/i18n/client";

export type TabItem = {
  id: string;
  label: ReactNode;
  icon?: string;
  count?: number | string;
  /** Si renseigné, l'onglet est un lien vers cette route (actif selon l'URL courante). */
  href?: string;
  disabled?: boolean;
};

type Props = {
  items: TabItem[];
  /** Onglet actif initial (mode local, sans href). */
  defaultValue?: string;
  /** Onglet actif contrôlé. */
  value?: string;
  onChange?: (id: string) => void;
  className?: string;
  /** « underline » : soulignement (défaut) ; « segmented » : boutons groupés. */
  variant?: "underline" | "segmented";
  /** Panneaux affichés selon l'onglet actif (mode local). */
  panels?: Record<string, ReactNode>;
};

/** Onglets : navigation entre routes (href) ou panneaux locaux. */
export function Tabs({ items, defaultValue, value, onChange, className, variant = "underline", panels }: Props) {
  const tr = useT();
  const pathname = usePathname();
  const [interne, setInterne] = useState(defaultValue ?? items[0]?.id);
  const actif = value ?? items.find((t) => t.href && t.href === pathname)?.id ?? interne;

  const classes = (estActif: boolean, disabled?: boolean) =>
    variant === "underline"
      ? cn(
          "flex items-center gap-space-sm border-b-2 px-space-xs py-space-md text-label-md whitespace-nowrap transition-colors",
          estActif ? "border-primary-container font-semibold text-primary" : "border-transparent text-on-surface-variant hover:text-on-surface",
          disabled && "pointer-events-none opacity-50",
        )
      : cn(
          "flex items-center gap-1.5 rounded-lg px-space-md py-1.5 text-body-sm font-medium whitespace-nowrap transition-colors",
          estActif ? "bg-surface-container-lowest text-primary shadow-xs" : "text-on-surface-variant hover:text-on-surface",
          disabled && "pointer-events-none opacity-50",
        );

  const contenu = (t: TabItem, estActif: boolean) => (
    <>
      {t.icon && <Icon name={t.icon} size="sm" />}
      <span>{tr(t.label)}</span>
      {t.count !== undefined && (
        <span className={cn("rounded px-1.5 py-0.5 text-tiny font-bold tabular", estActif ? "bg-primary-container text-on-primary" : "bg-surface-container-high text-on-surface-variant")}>
          {t.count}
        </span>
      )}
    </>
  );

  return (
    <div className={className}>
      <div role="tablist" className={cn("flex items-center overflow-x-auto", variant === "underline" ? "gap-space-xl" : "gap-1 rounded-lg bg-surface-container p-1")}>
        {items.map((t) => {
          const estActif = t.id === actif;
          return t.href ? (
            <Link key={t.id} href={t.href} role="tab" aria-selected={estActif} className={classes(estActif, t.disabled)}>
              {contenu(t, estActif)}
            </Link>
          ) : (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={estActif}
              disabled={t.disabled}
              onClick={() => {
                setInterne(t.id);
                onChange?.(t.id);
              }}
              className={classes(estActif, t.disabled)}
            >
              {contenu(t, estActif)}
            </button>
          );
        })}
      </div>
      {panels && actif && <div role="tabpanel">{panels[actif]}</div>}
    </div>
  );
}
