"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useT } from "@/i18n/client";

export type OptionFiltre = { valeur: string; libelle: string };

type Props = {
  libelle: string;
  options: OptionFiltre[];
  valeur: string;
  onChange: (valeur: string) => void;
};

/** Pastille de filtre « Libellé : valeur » ouvrant une liste d'options (reprend le style des maquettes partenaire). */
export function MenuFiltre({ libelle, options, valeur, onChange }: Props) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const racine = useRef<HTMLDivElement>(null);
  const idListe = useId();
  const courante = options.find((o) => o.valeur === valeur) ?? options[0];

  useEffect(() => {
    if (!ouvert) return;
    const fermer = (e: MouseEvent) => {
      if (racine.current && !racine.current.contains(e.target as Node)) setOuvert(false);
    };
    const echap = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(false);
    document.addEventListener("mousedown", fermer);
    document.addEventListener("keydown", echap);
    return () => {
      document.removeEventListener("mousedown", fermer);
      document.removeEventListener("keydown", echap);
    };
  }, [ouvert]);

  return (
    <div ref={racine} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={ouvert}
        aria-controls={idListe}
        onClick={() => setOuvert((o) => !o)}
        className="flex items-center gap-1 rounded-lg bg-surface-container-low px-3 py-1.5 text-label-sm text-on-surface transition-colors hover:bg-surface-container-high"
      >
        <span className="text-outline">{libelle}&nbsp;:</span>
        <span className="font-semibold">{t(courante.libelle)}</span>
        <Icon name="expand_more" size="sm" />
      </button>
      {ouvert && (
        <ul
          id={idListe}
          role="listbox"
          aria-label={libelle}
          className="absolute top-full left-0 z-30 mt-1 min-w-full rounded-lg border border-outline-variant/50 bg-surface-container-lowest py-1 shadow-popover"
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
                  "flex w-full items-center justify-between gap-space-md px-3 py-1.5 text-left text-label-sm whitespace-nowrap hover:bg-surface-container-low",
                  o.valeur === valeur ? "font-semibold text-primary" : "text-on-surface",
                )}
              >
                {t(o.libelle)}
                {o.valeur === valeur && <Icon name="check" size="sm" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
