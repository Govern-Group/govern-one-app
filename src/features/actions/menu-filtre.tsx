"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { useT } from "@/i18n/client";

type Option<T extends string> = { valeur: T; libelle: string };

/** Puce de filtre « Libellé : valeur » ouvrant une liste d'options. */
export function MenuFiltre<T extends string>({
  libelle,
  icone = "expand_more",
  valeur,
  options,
  onChange,
}: {
  libelle: string;
  icone?: string;
  valeur: T;
  options: Option<T>[];
  onChange: (v: T) => void;
}) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const courant = options.find((o) => o.valeur === valeur) ?? options[0];
  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={ouvert}
        onClick={() => setOuvert((o) => !o)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface text-on-surface font-body-sm text-body-sm cursor-pointer hover:bg-surface-container-high transition-colors"
      >
        <span className="font-caption text-caption uppercase text-on-surface-variant">{t("{libelle} :", { libelle })}</span>
        <span className="font-medium">{t(courant.libelle)}</span>
        <span className="material-symbols-outlined text-icon-sm text-outline">{icone}</span>
      </button>
      {ouvert && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOuvert(false)} aria-hidden />
          <ul role="listbox" aria-label={libelle} className="absolute right-0 z-40 mt-1 min-w-48 rounded-lg bg-surface-container-lowest p-1 shadow-popover">
            {options.map((o) => (
              <li key={o.valeur}>
                <button
                  type="button"
                  role="option"
                  aria-selected={o.valeur === valeur}
                  onClick={() => {
                    onChange(o.valeur);
                    setOuvert(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded px-2.5 py-1.5 text-left font-body-sm text-body-sm hover:bg-surface-container-low",
                    o.valeur === valeur ? "font-semibold text-primary" : "text-on-surface",
                  )}
                >
                  {t(o.libelle)}
                  {o.valeur === valeur && <span className="material-symbols-outlined text-icon-sm text-secondary">check</span>}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
