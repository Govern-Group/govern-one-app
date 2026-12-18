"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useT } from "@/i18n/client";

export type OngletProfil = { id: string; libelle: string; icone: string; compteur?: number; contenu: ReactNode };

/**
 * Onglets du profil : barre en pilules collée en haut au défilement, synchronisée avec l’ancre de l’URL
 * (`/profil#securite` ouvre l’onglet Sécurité ; un lien `#activite` dans un panneau change d’onglet).
 */
export function OngletsProfil({ onglets }: { onglets: OngletProfil[] }) {
  const t = useT();
  const [actif, setActif] = useState(onglets[0]?.id);
  const boutons = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const lire = () => {
      const ancre = window.location.hash.slice(1);
      if (onglets.some((o) => o.id === ancre)) setActif(ancre);
    };
    lire();
    window.addEventListener("hashchange", lire);
    return () => window.removeEventListener("hashchange", lire);
  }, [onglets]);

  const choisir = (id: string) => {
    setActif(id);
    history.replaceState(null, "", id === onglets[0]?.id ? window.location.pathname : `#${id}`);
  };

  const clavier = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = onglets.length;
    const cible = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (cible < 0) return;
    e.preventDefault();
    choisir(onglets[cible].id);
    boutons.current[onglets[cible].id]?.focus();
  };

  return (
    <div className="flex flex-col gap-space-xl">
      <div
        role="tablist"
        aria-label={t("Sections du profil")}
        className="sticky top-space-md z-10 flex gap-1 overflow-x-auto rounded-full border border-line bg-surface-container-lowest/90 p-1.5 shadow-formulaire backdrop-blur"
      >
        {onglets.map((o, i) => {
          const estActif = o.id === actif;
          return (
            <button
              key={o.id}
              ref={(el) => {
                boutons.current[o.id] = el;
              }}
              type="button"
              role="tab"
              id={`onglet-${o.id}`}
              aria-selected={estActif}
              aria-controls={`panneau-${o.id}`}
              tabIndex={estActif ? 0 : -1}
              onClick={() => choisir(o.id)}
              onKeyDown={(e) => clavier(e, i)}
              className={cn(
                "flex h-10 shrink-0 items-center gap-space-sm rounded-xl px-space-lg text-body-md font-semibold whitespace-nowrap transition-colors",
                estActif ? "bg-primary text-on-primary" : "text-on-surface-variant hover:bg-surface-container-low hover:text-primary",
              )}
            >
              <Icon name={o.icone} size="sm" />
              {t(o.libelle)}
              {o.compteur !== undefined && (
                <span className={cn("rounded-full px-1.5 py-0.5 text-caption font-bold tabular", estActif ? "bg-secondary-fixed/20 text-secondary-fixed" : "bg-surface-container text-on-surface-variant")}>
                  {o.compteur}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {onglets.map((o) => (
        <div key={o.id} role="tabpanel" id={`panneau-${o.id}`} aria-labelledby={`onglet-${o.id}`} hidden={o.id !== actif}>
          {o.contenu}
        </div>
      ))}
    </div>
  );
}
