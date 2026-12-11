"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";
import { useT } from "@/i18n/client";

type Props = {
  total: number;
  /** Page initiale (1 par défaut). */
  defaultPage?: number;
  onChange?: (page: number) => void;
  /** Affiche les boutons « première / dernière page ». */
  showEdges?: boolean;
  /** Libellés texte (« Précédent », « Suivant ») au lieu d'icônes. */
  textual?: boolean;
  className?: string;
  buttonClassName?: string;
};

/** Pages visibles : 1, 2, 3, …, dernière (ou toutes si peu nombreuses). */
function pagesVisibles(page: number, total: number): Array<number | "…"> {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const debut = Math.max(1, Math.min(page - 1, total - 3));
  const autour = [debut, debut + 1, debut + 2].filter((p) => p < total);
  return [...autour, ...(autour[autour.length - 1] < total - 1 ? (["…"] as const) : []), total];
}

/** Pagination interactive (état local, données mockées). */
export function Pagination({ total, defaultPage = 1, onChange, showEdges, textual, className, buttonClassName }: Props) {
  const t = useT();
  const [page, setPage] = useState(defaultPage);
  const aller = (p: number) => {
    const n = Math.max(1, Math.min(total, p));
    setPage(n);
    onChange?.(n);
  };
  const base = "flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 text-body-sm tabular transition-colors disabled:opacity-40 disabled:pointer-events-none";
  const inactif = "border-outline-variant/60 bg-surface-container-lowest text-on-surface hover:bg-surface-container-low";
  const bouton = cn(base, inactif, buttonClassName);
  const actifCls = cn(base, "border-primary-container bg-primary-container font-semibold text-on-primary hover:bg-primary", buttonClassName);
  return (
    <nav aria-label={t("Pagination")} className={cn("flex items-center gap-1", className)}>
      {showEdges && (
        <button type="button" className={bouton} disabled={page === 1} onClick={() => aller(1)} aria-label={t("Première page")}>
          <Icon name="first_page" size="sm" />
        </button>
      )}
      <button type="button" className={bouton} disabled={page === 1} onClick={() => aller(page - 1)} aria-label={t("Page précédente")}>
        {textual ? t("Précédent") : <Icon name="chevron_left" size="sm" />}
      </button>
      {pagesVisibles(page, total).map((p, i) =>
        p === "…" ? (
          <span key={`e${i}`} className="px-1 text-body-sm text-on-surface-variant">
            …
          </span>
        ) : (
          <button key={p} type="button" aria-current={p === page ? "page" : undefined} onClick={() => aller(p)} className={p === page ? actifCls : bouton}>
            {p}
          </button>
        ),
      )}
      <button type="button" className={bouton} disabled={page === total} onClick={() => aller(page + 1)} aria-label={t("Page suivante")}>
        {textual ? t("Suivant") : <Icon name="chevron_right" size="sm" />}
      </button>
      {showEdges && (
        <button type="button" className={bouton} disabled={page === total} onClick={() => aller(total)} aria-label={t("Dernière page")}>
          <Icon name="last_page" size="sm" />
        </button>
      )}
    </nav>
  );
}
