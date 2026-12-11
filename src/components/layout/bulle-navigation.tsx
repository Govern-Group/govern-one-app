"use client";

import { useEffect, useRef, useState } from "react";

type Bulle = { libelle: string; compteur: string; ton: string; x: number; y: number };

const TON: Record<string, string> = {
  danger: "bg-danger text-on-error",
  warning: "bg-warning text-on-error",
  succes: "bg-forest-secondary text-on-primary",
};

/**
 * Bulle de la barre latérale repliée : au survol (ou au focus) d’une entrée, affiche son libellé
 * et son compteur. Position fixe, pour ne pas être rognée par le défilement de la navigation.
 * Les entrées portent `data-bulle` (libellé) ; leur compteur éventuel porte `data-compteur` et `data-ton`.
 */
export function BulleNavigation() {
  const ancre = useRef<HTMLSpanElement>(null);
  const [bulle, setBulle] = useState<Bulle | null>(null);

  useEffect(() => {
    const barre = ancre.current?.closest("aside");
    if (!barre) return;
    const montrer = (e: Event) => {
      const cible = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-bulle]");
      const replie = barre.closest("[data-replie]")?.getAttribute("data-replie") === "true";
      if (!cible || !replie) return setBulle(null);
      const r = cible.getBoundingClientRect();
      const c = cible.querySelector<HTMLElement>("[data-compteur]");
      setBulle({ libelle: cible.dataset.bulle ?? "", compteur: c?.dataset.compteur ?? "", ton: c?.dataset.ton ?? "", x: r.right + 10, y: r.top + r.height / 2 });
    };
    const cacher = () => setBulle(null);
    barre.addEventListener("mouseover", montrer);
    barre.addEventListener("focusin", montrer);
    barre.addEventListener("mouseleave", cacher);
    barre.addEventListener("focusout", cacher);
    return () => {
      barre.removeEventListener("mouseover", montrer);
      barre.removeEventListener("focusin", montrer);
      barre.removeEventListener("mouseleave", cacher);
      barre.removeEventListener("focusout", cacher);
    };
  }, []);

  return (
    <span ref={ancre} aria-hidden>
      {bulle && (
        <span
          role="tooltip"
          className="pointer-events-none fixed z-[60] flex -translate-y-1/2 items-center gap-space-sm rounded-lg bg-forest-darker px-2.5 py-1.5 text-body-sm font-semibold whitespace-nowrap text-on-primary shadow-popover"
          style={{ left: bulle.x, top: bulle.y }}
        >
          {bulle.libelle}
          {bulle.compteur && <span className={`rounded-full px-1.5 text-mini font-bold tabular ${TON[bulle.ton] ?? "bg-on-primary/15"}`}>{bulle.compteur}</span>}
        </span>
      )}
    </span>
  );
}
