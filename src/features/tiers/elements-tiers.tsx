import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { NiveauRisque } from "@/types/commun";
import type { StatutTiers, TonTiers } from "@/types/tiers";

/** Teintes partagées des onglets Tiers : fond doux, texte, couleur pleine et sa variable CSS. */
export type Teinte = "forest" | "danger" | "orange" | "warning" | "info" | "success" | "muted";

export const TEINTES: Record<Teinte, { fond: string; texte: string; plein: string; variable: string }> = {
  forest: { fond: "bg-forest-tint", texte: "text-primary", plein: "bg-primary-container", variable: "--color-primary-container" },
  danger: { fond: "bg-danger-tint", texte: "text-danger", plein: "bg-danger", variable: "--color-danger" },
  orange: { fond: "bg-risk-eleve", texte: "text-risk-eleve-fg", plein: "bg-risk-eleve-fg", variable: "--color-risk-eleve-fg" },
  warning: { fond: "bg-warning-tint", texte: "text-warning", plein: "bg-warning", variable: "--color-warning" },
  info: { fond: "bg-info-tint", texte: "text-info", plein: "bg-info", variable: "--color-info" },
  success: { fond: "bg-success-tint", texte: "text-success", plein: "bg-forest-secondary", variable: "--color-forest-secondary" },
  muted: { fond: "bg-surface-container", texte: "text-on-surface-variant", plein: "bg-outline", variable: "--color-outline" },
};

/** Teinte d’un niveau de risque. */
export const TEINTE_NIVEAU: Record<NiveauRisque, Teinte> = { critique: "danger", eleve: "orange", modere: "warning", faible: "success" };

/** Libellé et teinte du statut d’un tiers. */
export const STATUTS_TIERS: Record<StatutTiers, { libelle: string; teinte: Teinte }> = {
  "sous-surveillance": { libelle: "Sous surveillance", teinte: "warning" },
  approuve: { libelle: "Approuvé", teinte: "success" },
  "revue-echue": { libelle: "Revue échue", teinte: "danger" },
  "en-due-diligence": { libelle: "En due diligence", teinte: "info" },
};

/** Teinte d’un ton de données de démonstration. */
export const teinteDe = (ton: TonTiers): Teinte => (ton === "danger-soft" ? "danger" : ton);

/** Initiales d’un nom (deux premiers mots). */
export const initialesDe = (nom: string) =>
  nom
    .replace(/[^\p{L}\s-]/gu, "")
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((m) => m[0]?.toUpperCase())
    .join("");

/** Tuile d’indicateur : icône teintée, valeur, libellé et précision. */
export function Tuile({ icone, valeur, libelle, detail, teinte }: { icone: string; valeur: ReactNode; libelle: string; detail?: string; teinte: Teinte }) {
  const c = TEINTES[teinte];
  return (
    <div className="flex min-w-0 items-center gap-space-sm rounded-2xl border border-line bg-surface-container-lowest p-space-md">
      <span className={cn("flex h-10 w-10 flex-none items-center justify-center rounded-xl", c.fond, c.texte)}>
        <span className="material-symbols-outlined text-icon-md">{icone}</span>
      </span>
      <span className="min-w-0">
        <span className="block text-headline-sm leading-tight font-bold text-on-surface tabular">{valeur}</span>
        <span className="block truncate text-caption text-on-surface-variant">
          {libelle}
          {detail && <span className={c.texte}> · {detail}</span>}
        </span>
      </span>
    </div>
  );
}

/** Anneau de progression (pourcentage au centre, ou contenu fourni). */
export function Anneau({ pct, teinte, taille = "sm", children }: { pct: number; teinte: Teinte; taille?: "sm" | "lg"; children?: ReactNode }) {
  const p = Math.max(0, Math.min(100, Math.round(pct)));
  return (
    <span
      className={cn("flex flex-none items-center justify-center rounded-full", taille === "lg" ? "h-16 w-16" : "h-10 w-10")}
      style={{ background: `conic-gradient(var(${TEINTES[teinte].variable}) 0 ${p}%, var(--color-surface-container-high) ${p}% 100%)` }}
      role="img"
      aria-label={`${p} %`}
    >
      <span
        className={cn(
          "flex flex-col items-center justify-center rounded-full bg-surface-container-lowest leading-none font-bold text-on-surface tabular",
          taille === "lg" ? "h-13 w-13 text-headline-sm" : "h-8 w-8 text-mini",
        )}
      >
        {children ?? `${p}%`}
      </span>
    </span>
  );
}

/** Barre de progression fine. */
export function Jauge({ pct, teinte, epaisse }: { pct: number; teinte: Teinte; epaisse?: boolean }) {
  return (
    <span className={cn("block overflow-hidden rounded-full bg-surface-container-high", epaisse ? "h-1.5" : "h-1")}>
      <span className={cn("block h-full rounded-full", TEINTES[teinte].plein)} style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
    </span>
  );
}

/** Pastille d’initiales. */
export function Initiales({ texte, teinte = "forest", taille = "md", inverse }: { texte: string; teinte?: Teinte; taille?: "xs" | "sm" | "md" | "lg"; inverse?: boolean }) {
  const c = TEINTES[teinte];
  return (
    <span
      aria-hidden
      className={cn(
        "flex flex-none items-center justify-center rounded-lg font-bold",
        inverse ? "bg-surface-container-lowest" : teinte === "forest" ? c.fond : "bg-surface-container",
        c.texte,
        taille === "xs" && "h-5 w-5 rounded-full text-nano",
        taille === "sm" && "h-7 w-7 text-mini",
        taille === "md" && "h-8 w-8 text-mini",
        taille === "lg" && "h-11 w-11 text-label-md",
      )}
    >
      {texte}
    </span>
  );
}

/** Pastille de statut précédée d’un point de couleur. */
export function PastillePoint({ teinte, children, className }: { teinte: Teinte; children: ReactNode; className?: string }) {
  const c = TEINTES[teinte];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-caption font-semibold whitespace-nowrap", c.fond, c.texte, className)}>
      <span className={cn("h-1.5 w-1.5 flex-none rounded-full", c.plein)} />
      {children}
    </span>
  );
}

/** Titre de section en petites capitales. */
export function TitreSection({ children, className }: { children: ReactNode; className?: string }) {
  return <h3 className={cn("text-mini font-semibold tracking-wider text-on-surface-variant uppercase", className)}>{children}</h3>;
}
