"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export type ElementMenu = { libelle: string; icone: string; href: string; nouvelOnglet?: boolean } | { libelle: string; icone: string; onSelect: () => void; danger?: boolean } | "separateur";

const ITEM =
  "flex w-full items-center gap-2.5 px-3 py-2 text-left text-body-sm text-on-surface transition-colors hover:bg-surface-container-low focus-visible:bg-surface-container-low focus-visible:outline-hidden";

/**
 * Menu d'actions « ⋯ » d'une ligne : liens et actions. Placé en position fixe sous le bouton,
 * pour ne pas être coupé par un tableau à défilement ; se ferme au clic extérieur, à Échap, au défilement.
 */
export function MenuActions({ label, elements, className }: { label: string; elements: ElementMenu[]; className?: string }) {
  const [position, setPosition] = useState<{ haut: number; droite: number; enHaut: boolean } | null>(null);
  const bouton = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const fermer = () => setPosition(null);

  const ouvrir = () => {
    const r = bouton.current?.getBoundingClientRect();
    if (!r) return;
    // Ouvre vers le haut s'il manque de place sous le bouton.
    const enHaut = window.innerHeight - r.bottom < 280;
    setPosition({ haut: enHaut ? r.top - 4 : r.bottom + 4, droite: window.innerWidth - r.right, enHaut });
  };

  useEffect(() => {
    if (!position) return;
    menu.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
    const clic = (e: MouseEvent) => {
      if (!menu.current?.contains(e.target as Node) && !bouton.current?.contains(e.target as Node)) fermer();
    };
    const touche = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        fermer();
        bouton.current?.focus();
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const items = [...(menu.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])];
        const k = items.indexOf(document.activeElement as HTMLElement);
        items[(k + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
      }
    };
    document.addEventListener("mousedown", clic);
    document.addEventListener("keydown", touche);
    window.addEventListener("scroll", fermer, true);
    window.addEventListener("resize", fermer);
    return () => {
      document.removeEventListener("mousedown", clic);
      document.removeEventListener("keydown", touche);
      window.removeEventListener("scroll", fermer, true);
      window.removeEventListener("resize", fermer);
    };
  }, [position]);

  return (
    <>
      <button
        ref={bouton}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={!!position}
        onClick={() => (position ? fermer() : ouvrir())}
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface",
          position && "bg-surface-container-low text-on-surface",
          className,
        )}
      >
        <span className="material-symbols-outlined text-icon-md">more_horiz</span>
      </button>
      {position && (
        <div
          ref={menu}
          role="menu"
          aria-label={label}
          style={{ top: position.haut, right: position.droite, transform: position.enHaut ? "translateY(-100%)" : undefined }}
          className="fixed z-50 w-60 rounded-lg border border-line bg-surface-container-lowest py-1 shadow-popover"
        >
          {elements.map((e, k) =>
            e === "separateur" ? (
              <div key={k} role="separator" className="my-1 border-t border-line" />
            ) : "href" in e ? (
              <Link key={k} role="menuitem" href={e.href} target={e.nouvelOnglet ? "_blank" : undefined} rel={e.nouvelOnglet ? "noopener" : undefined} onClick={fermer} className={ITEM}>
                <span className="material-symbols-outlined text-icon-md text-on-surface-variant">{e.icone}</span>
                {e.libelle}
              </Link>
            ) : (
              <button
                key={k}
                type="button"
                role="menuitem"
                onClick={() => {
                  fermer();
                  e.onSelect();
                }}
                className={cn(ITEM, e.danger && "text-danger")}
              >
                <span className={cn("material-symbols-outlined text-icon-md", e.danger ? "text-danger" : "text-on-surface-variant")}>{e.icone}</span>
                {e.libelle}
              </button>
            ),
          )}
        </div>
      )}
    </>
  );
}
