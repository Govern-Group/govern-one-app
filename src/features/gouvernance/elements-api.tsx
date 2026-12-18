"use client";

import type { ReactNode } from "react";
import { Avatar } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useT } from "@/i18n/client";

/** Carte des écrans réels de la Gouvernance. */
export const CARTE_G = "rounded-2xl border border-line bg-surface-container-lowest";
/** Titre de carte. */
export const TITRE_G = "text-body-lg font-semibold text-ink";
/** Lien d’action discret. */
export const LIEN_G = "inline-flex items-center gap-0.5 text-body-sm font-semibold text-primary-container hover:underline";

/** Initiales d’un nom (deux lettres). */
export const initiales = (nom: string) =>
  nom
    .replace(/^\[[^\]]*\]\s*/, "")
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((m) => m[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "?";

/** Pile d’avatars à initiales, avec un « +n » au-delà de `max`. */
export function PileAvatars({ noms, max = 5 }: { noms: string[]; max?: number }) {
  const visibles = noms.slice(0, max);
  return (
    <span className="flex pl-2">
      {visibles.map((n, i) => (
        <Avatar key={`${n}-${i}`} initiales={initiales(n)} title={n} size="sm" tone={i % 2 ? "secondary" : "neutral"} className="-ml-2 ring-2 ring-surface-container-lowest" />
      ))}
      {noms.length > max && <Avatar initiales={`+${noms.length - max}`} size="sm" className="-ml-2 ring-2 ring-surface-container-lowest" />}
    </span>
  );
}

/** Puces de filtre avec compteur. */
export function PucesFiltre<T extends string>({ options, actif, choisir, label }: { options: { id: T; libelle: string; n?: number }[]; actif: T; choisir: (id: T) => void; label: string }) {
  const t = useT();
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-space-xs">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={o.id === actif}
          onClick={() => choisir(o.id)}
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-full border px-space-md text-label-sm font-semibold transition-colors",
            o.id === actif ? "border-primary-container bg-primary-container text-on-primary" : "border-line bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low",
          )}
        >
          {t(o.libelle)}
          {o.n !== undefined && <span className="tabular opacity-75">{o.n}</span>}
        </button>
      ))}
    </div>
  );
}

/** Indicateur en carte : icône teintée, valeur, libellé. */
export function Indicateur({ icone, valeur, libelle, ton }: { icone: string; valeur: ReactNode; libelle: string; ton: "forest" | "info" | "warning" | "danger" | "success" }) {
  const t = useT();
  const teinte = {
    forest: "bg-forest-tint text-forest",
    info: "bg-info-tint text-info",
    warning: "bg-warning-tint text-warning",
    danger: "bg-danger-tint text-danger",
    success: "bg-success-tint text-success",
  }[ton];
  return (
    <div className={cn(CARTE_G, "flex items-center gap-space-md px-space-lg py-space-md")}>
      <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", teinte)}>
        <span className="material-symbols-outlined text-icon-md">{icone}</span>
      </span>
      <div className="min-w-0">
        <p className="tabular text-headline-md font-bold leading-tight text-ink">{valeur}</p>
        <p className="text-body-sm text-on-surface-variant">{t(libelle)}</p>
      </div>
    </div>
  );
}

/** Page d’accueil d’un onglet vide : ce que l’on y fait, en quatre étapes, et l’action pour commencer. */
export function PremiersPas({ icone, titre, texte, etapes, action }: { icone: string; titre: string; texte: string; etapes: [string, string][]; action?: ReactNode }) {
  const t = useT();
  return (
    <section className={cn(CARTE_G, "flex flex-col items-center px-space-xl py-space-2xl text-center")}>
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-forest-tint text-forest">
        <span className="material-symbols-outlined text-icon-4xl">{icone}</span>
      </span>
      <h2 className="mt-space-md text-headline-sm font-semibold text-ink">{t(titre)}</h2>
      <p className="mt-space-xs max-w-xl text-body-md text-on-surface-variant">{t(texte)}</p>
      <ol className="mt-space-xl grid w-full max-w-4xl gap-space-sm sm:grid-cols-2 lg:grid-cols-4">
        {etapes.map(([e, d], i) => (
          <li key={e} className={cn("rounded-xl border p-space-md text-left", i === 0 ? "border-forest-tint bg-forest-tint/50" : "border-line bg-surface-container-lowest")}>
            <div className="flex items-center gap-space-sm">
              <span
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-label-sm font-bold tabular",
                  i === 0 ? "bg-primary-container text-on-primary" : "bg-surface-container-high text-on-surface-variant",
                )}
              >
                {i + 1}
              </span>
              <span className="text-body-sm font-semibold text-ink">{t(e)}</span>
            </div>
            <p className="mt-space-xs text-label-sm text-on-surface-variant">{t(d)}</p>
          </li>
        ))}
      </ol>
      {action && <div className="mt-space-xl">{action}</div>}
    </section>
  );
}

/** Barre de progression fine. */
export function Barre({ pct, ton = "forest", className }: { pct: number; ton?: "forest" | "info" | "warning" | "danger" | "muted"; className?: string }) {
  const couleur = { forest: "bg-forest-secondary", info: "bg-info", warning: "bg-warning", danger: "bg-danger", muted: "bg-outline-variant" }[ton];
  return (
    <span className={cn("block h-1.5 overflow-hidden rounded-full bg-surface-container-high", className)}>
      <span className={cn("block h-full rounded-full", couleur)} style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
    </span>
  );
}
