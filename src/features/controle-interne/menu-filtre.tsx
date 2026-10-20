"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

/** Pastille de filtre « Libellé: valeur ▾ » ouvrant une liste d'options (barre de filtres de la RCM). */
export function MenuFiltre<T extends string>({
  libelle,
  valeur,
  options,
  onChange,
}: {
  libelle: string;
  valeur: T;
  options: { valeur: T; libelle: string }[];
  onChange: (v: T) => void;
}) {
  const [ouvert, setOuvert] = useState(false);
  const courant = options.find((o) => o.valeur === valeur)?.libelle ?? "";
  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={ouvert}
        onClick={() => setOuvert((o) => !o)}
        className="flex cursor-pointer items-center gap-1.5 rounded bg-surface px-space-md py-2 font-body-sm text-body-sm text-on-surface transition-colors hover:bg-surface-container"
      >
        <span className="font-caption text-caption text-on-surface-variant uppercase">{libelle}:</span>
        <span className="font-semibold text-primary">{courant}</span>
        <span className="material-symbols-outlined text-icon-sm text-outline">keyboard_arrow_down</span>
      </button>
      {ouvert && (
        <>
          <div className="fixed inset-0 z-30" aria-hidden onClick={() => setOuvert(false)} />
          <ul
            role="listbox"
            aria-label={libelle}
            className="absolute top-full left-0 z-40 mt-1 min-w-full rounded-lg border border-outline-variant/50 bg-surface-container-lowest py-1 shadow-popover"
          >
            {options.map((o) => (
              <li key={o.valeur} role="option" aria-selected={o.valeur === valeur}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(o.valeur);
                    setOuvert(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between gap-space-md px-space-md py-1.5 text-left font-body-sm text-body-sm whitespace-nowrap hover:bg-surface-container-low",
                    o.valeur === valeur ? "font-semibold text-primary" : "text-on-surface",
                  )}
                >
                  {o.libelle}
                  {o.valeur === valeur && <span className="material-symbols-outlined text-icon-sm">check</span>}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
