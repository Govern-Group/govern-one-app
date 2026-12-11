"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import { cn } from "@/lib/cn";
import { useT } from "@/i18n/client";
import { demanderOuverture } from "@/lib/ouverture-demandee";

export type OngletFiche = { id: string; libelle: string; icone: string; compte?: string };

const Contexte = createContext<{ actif: string; choisir: (id: string) => void }>({ actif: "", choisir: () => {} });

/**
 * Onglets de la fiche de risque : tous les panneaux sont rendus une fois, seul l’actif est visible.
 * Changer d’onglet est instantané et met à jour `?onglet=` dans l’adresse (lien partageable, sans rechargement).
 */
export function FicheAOnglets({ initial, children }: { initial: string; children: ReactNode }) {
  const [actif, setActif] = useState(initial);
  const choisir = (id: string) => {
    setActif(id);
    const url = new URL(window.location.href);
    if (id === "ensemble") url.searchParams.delete("onglet");
    else url.searchParams.set("onglet", id);
    window.history.replaceState(window.history.state, "", url);
  };
  return <Contexte.Provider value={{ actif, choisir }}>{children}</Contexte.Provider>;
}

export function BarreOnglets({ onglets }: { onglets: OngletFiche[] }) {
  const t = useT();
  const { actif, choisir } = useContext(Contexte);
  return (
    <div role="tablist" aria-label={t("Sections de la fiche")} className="-mb-px flex gap-space-xs overflow-x-auto">
      {onglets.map((o) => {
        const ici = o.id === actif;
        return (
          <button
            key={o.id}
            type="button"
            role="tab"
            id={`onglet-${o.id}`}
            aria-selected={ici}
            aria-controls={`panneau-${o.id}`}
            onClick={() => choisir(o.id)}
            className={cn(
              "flex h-11 shrink-0 items-center gap-1.5 border-b-2 px-space-md text-body-sm transition-colors",
              ici ? "border-primary-container font-semibold text-on-surface" : "border-transparent font-medium text-on-surface-variant hover:text-on-surface",
            )}
          >
            <span aria-hidden className="material-symbols-outlined text-icon-md">
              {o.icone}
            </span>
            {t(o.libelle)}
            {o.compte && (
              <span className={cn("rounded-full px-1.5 text-mini font-semibold tabular", ici ? "bg-primary-container text-on-primary" : "bg-surface-container text-on-surface-variant")}>
                {o.compte}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function PanneauOnglet({ id, children }: { id: string; children: ReactNode }) {
  const { actif } = useContext(Contexte);
  return (
    <div role="tabpanel" id={`panneau-${id}`} aria-labelledby={`onglet-${id}`} hidden={actif !== id} className="flex flex-col gap-space-lg">
      {children}
    </div>
  );
}

/** Lien qui affiche un autre onglet de la fiche. */
export function VersOnglet({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  const { choisir } = useContext(Contexte);
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        choisir(id);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
    >
      {children}
    </button>
  );
}

/** Bouton qui ouvre une fenêtre de la page (cotation, rattachement…) sans recharger. */
export function OuvrirFenetre({ cle, className, children }: { cle: string; className?: string; children: ReactNode }) {
  return (
    <button type="button" className={className} onClick={() => demanderOuverture(cle)}>
      {children}
    </button>
  );
}
