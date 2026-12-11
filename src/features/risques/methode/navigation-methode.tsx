"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useT } from "@/i18n/client";

type EntiteChoix = { id: string; nom: string; icone: string; mode: string };

const Contexte = createContext<string>("");

/** Choix de l’entité dont la méthode est affichée : une seule méthode à l’écran. */
export function ChoixEntiteMethode({ entites, children }: { entites: EntiteChoix[]; children: ReactNode }) {
  const t = useT();
  const [actif, setActif] = useState(entites[0]?.id ?? "");
  return (
    <Contexte.Provider value={actif}>
      {entites.length > 1 && (
        <div role="tablist" aria-label={t("Entité")} className="flex flex-wrap items-center gap-space-sm rounded-2xl border border-line bg-surface-container-lowest px-space-lg py-space-md">
          <span className="mr-space-xs text-mini font-semibold tracking-wide text-outline uppercase">{t("Entité")}</span>
          {entites.map((e) => {
            const choisi = e.id === actif;
            return (
              <button
                key={e.id}
                type="button"
                role="tab"
                aria-selected={choisi}
                onClick={() => setActif(e.id)}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-lg border px-space-sm text-body-sm font-semibold text-ink transition-colors",
                  choisi ? "border-primary-container bg-forest-tint" : "border-line bg-surface-container-lowest hover:bg-surface-container-low",
                )}
              >
                <span aria-hidden className="material-symbols-outlined text-icon-md">
                  {e.icone}
                </span>
                {e.nom}
                <span className={cn("rounded-full px-2 py-0.5 text-mini font-semibold text-on-surface-variant", choisi ? "bg-surface-container-lowest" : "bg-surface-container")}>{t(e.mode)}</span>
              </button>
            );
          })}
        </div>
      )}
      {children}
    </Contexte.Provider>
  );
}

/** Contenu propre à une entité, visible quand elle est choisie. */
export function PanneauEntiteMethode({ id, children }: { id: string; children: ReactNode }) {
  const actif = useContext(Contexte);
  return (
    <div role="tabpanel" hidden={actif !== id} className="flex flex-col gap-space-lg">
      {children}
    </div>
  );
}

/** Sous-onglets d’une version : matrice, échelles, critères. */
export function SousOngletsMethode({ onglets }: { onglets: { id: string; libelle: string; icone: string; contenu: ReactNode }[] }) {
  const t = useT();
  const [actif, setActif] = useState(onglets[0]?.id);
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface-container-lowest">
      <div role="tablist" className="flex flex-wrap gap-1 border-b border-surface-container px-space-md">
        {onglets.map((o) => (
          <button
            key={o.id}
            type="button"
            role="tab"
            aria-selected={o.id === actif}
            onClick={() => setActif(o.id)}
            className={cn(
              "inline-flex h-11 items-center gap-1.5 border-b-2 px-space-sm text-body-sm transition-colors",
              o.id === actif ? "border-primary-container font-semibold text-ink" : "border-transparent font-medium text-on-surface-variant hover:text-ink",
            )}
          >
            <span aria-hidden className="material-symbols-outlined text-icon-md">
              {o.icone}
            </span>
            {t(o.libelle)}
          </button>
        ))}
      </div>
      {onglets.map((o) => (
        <div key={o.id} role="tabpanel" hidden={o.id !== actif} className="p-space-lg">
          {o.contenu}
        </div>
      ))}
    </div>
  );
}

/** Critères d’impact, une dimension à la fois. */
export function CriteresDimensions({ dimensions, impacts, couleurs }: { dimensions: { id: string; libelle: string; criteres: string[] }[]; impacts: string[]; couleurs: string[] }) {
  const t = useT();
  const [actif, setActif] = useState(dimensions[0]?.id);
  const dim = dimensions.find((d) => d.id === actif) ?? dimensions[0];
  if (!dim) return <p className="text-body-sm text-on-surface-variant">{t("Aucun critère par dimension dans cette version.")}</p>;
  return (
    <div className="flex flex-col gap-space-sm">
      <div className="flex flex-wrap gap-1.5">
        {dimensions.map((d) => (
          <button
            key={d.id}
            type="button"
            aria-pressed={d.id === dim.id}
            onClick={() => setActif(d.id)}
            className={cn(
              "h-8 rounded-full border px-space-sm text-body-sm font-semibold transition-colors",
              d.id === dim.id ? "border-primary-container bg-primary-container text-on-primary" : "border-line bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low",
            )}
          >
            {t(d.libelle)}
          </button>
        ))}
      </div>
      <dl className="flex flex-col">
        {dim.criteres.map((c, i) => (
          <div key={i} className="grid grid-cols-1 gap-1 border-t border-surface-container py-space-sm sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-space-md">
            <dt className="flex items-center gap-2 text-body-sm font-semibold text-ink">
              <span className={cn("flex h-6 w-6 items-center justify-center rounded-md text-caption font-bold tabular", couleurs[i])}>{i + 1}</span>
              {t(impacts[i])}
            </dt>
            <dd className="text-body-sm text-on-surface">{c}</dd>
          </div>
        ))}
      </dl>
      <p className="text-caption text-on-surface-variant">{t("L’impact retenu est le plus élevé des dimensions concernées.")}</p>
    </div>
  );
}
