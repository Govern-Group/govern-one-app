import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";

/** Carte de section du profil : en-tête (pictogramme, titre, sous-titre, actions) séparé du corps. */
export function CarteProfil({
  id,
  icone,
  titre,
  sousTitre,
  actions,
  children,
  className,
  corps = "p-space-xl",
}: {
  id?: string;
  icone: string;
  titre: ReactNode;
  sousTitre?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  corps?: string;
}) {
  return (
    <section id={id} className={cn("scroll-mt-24 overflow-hidden rounded-full border border-line bg-surface-container-lowest shadow-hairline", className)}>
      <header className="flex flex-wrap items-center justify-between gap-space-md border-b border-line px-space-xl py-space-lg">
        <div className="flex min-w-0 items-center gap-space-md">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest-tint text-secondary">
            <Icon name={icone} />
          </span>
          <div className="min-w-0">
            <h2 className="text-headline-sm font-bold text-primary">{titre}</h2>
            {sousTitre && <p className="mt-0.5 text-body-sm text-on-surface-variant">{sousTitre}</p>}
          </div>
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-space-sm">{actions}</div>}
      </header>
      <div className={corps}>{children}</div>
    </section>
  );
}

/** Pastille claire posée sur la carte d’identité sombre. */
export function PastilleSombre({ children, accent }: { children: ReactNode; accent?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-space-sm py-1 text-caption font-semibold",
        accent ? "bg-secondary-fixed text-on-primary-fixed" : "border border-primary-fixed-dim/30 text-on-primary",
      )}
    >
      {children}
    </span>
  );
}

export type IndicateurProfil = { libelle: string; valeur: string; href: string };

/** Carte d’identité sombre : avatar, nom, fonction, pastilles de statut et indicateurs personnels. */
export function HeroIdentite({
  initiales,
  nom,
  sousTitre,
  certifie,
  pastilles,
  indicateurs,
  libelleCertifie,
}: {
  initiales: string;
  nom: ReactNode;
  sousTitre: ReactNode;
  certifie?: boolean;
  libelleCertifie?: string;
  pastilles: ReactNode;
  indicateurs: (IndicateurProfil & { alerte?: boolean })[];
}) {
  return (
    <section className="relative isolate flex flex-wrap items-center justify-between gap-space-xl overflow-hidden rounded-full bg-forest-darker p-space-xl text-on-primary shadow-popover sm:p-space-2xl">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(color-mix(in_srgb,var(--color-primary-fixed-dim)_7%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_srgb,var(--color-primary-fixed-dim)_7%,transparent)_1px,transparent_1px)] [background-size:40px_40px] [mask-image:radial-gradient(ellipse_at_20%_0%,black_10%,transparent_70%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -right-16 -z-10 h-105 w-140 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-forest-secondary)_45%,transparent),transparent)]"
      />

      <div className="flex min-w-0 flex-[1_1_26rem] items-center gap-space-lg">
        <span className="relative shrink-0">
          <span className="flex h-20 w-20 items-center justify-center rounded-[50%] bg-primary-container text-headline-lg font-extrabold text-secondary-fixed ring-4 ring-secondary-fixed/25 sm:h-24 sm:w-24">
            {initiales}
          </span>
          <span aria-hidden className="absolute right-1 bottom-1 h-4 w-4 rounded-[50%] border-[3px] border-forest-darker bg-secondary-fixed" />
        </span>
        <div className="flex min-w-0 flex-col gap-space-sm">
          <div>
            <div className="flex flex-wrap items-center gap-space-sm">
              <h2 className="text-headline-lg font-extrabold tracking-tight sm:text-headline-xl">{nom}</h2>
              {certifie && <Icon name="verified" className="text-secondary-fixed" title={libelleCertifie} />}
            </div>
            <p className="mt-1 text-body-md text-primary-fixed-dim">{sousTitre}</p>
          </div>
          <div className="flex flex-wrap items-center gap-space-xs">{pastilles}</div>
        </div>
      </div>

      {indicateurs.length > 0 && (
        <div className="grid w-full max-w-120 flex-[1_1_22rem] grid-cols-2 gap-space-sm">
          {indicateurs.map((x) => {
            const pourcentage = x.valeur.trim().endsWith("%") ? Math.min(100, Math.max(0, parseFloat(x.valeur.replace(",", ".")) || 0)) : null;
            return (
              <Link
                key={x.libelle}
                href={x.href}
                className={cn(
                  "flex flex-col gap-1 rounded-full border px-space-md py-space-md transition-colors",
                  x.alerte ? "border-warning-line/40 bg-warning-tint/10 hover:bg-warning-tint/15" : "border-primary-fixed-dim/20 bg-primary-fixed-dim/8 hover:bg-primary-fixed-dim/15",
                )}
              >
                <span className={cn("text-headline-lg font-extrabold tracking-tight tabular", x.alerte ? "text-warning-line" : "text-on-primary")}>{x.valeur}</span>
                {pourcentage !== null && (
                  <span aria-hidden className="h-1 overflow-hidden rounded-full bg-primary-fixed-dim/20">
                    <span className="block h-full bg-secondary-fixed" style={{ width: `${pourcentage}%` }} />
                  </span>
                )}
                <span className={cn("text-body-sm", x.alerte ? "text-warning-tint/90" : "text-primary-fixed-dim")}>{x.libelle}</span>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}

/** Tuile libellé / valeur des informations du compte. */
export function TuileInfo({ libelle, valeur, mono }: { libelle: string; valeur: ReactNode; mono?: boolean }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-xl bg-canvas px-space-md py-space-md">
      <dt className="text-caption font-bold tracking-wider text-on-surface-variant uppercase">{libelle}</dt>
      <dd className={cn("truncate text-body-lg font-semibold text-primary", mono && "font-mono")} title={typeof valeur === "string" ? valeur : undefined}>
        {valeur}
      </dd>
    </div>
  );
}

/** Libellé de sous-partie (« Sessions ouvertes », « Mandats territoriaux »…). */
export function SousTitre({ children }: { children: ReactNode }) {
  return <p className="text-caption font-bold tracking-wider text-on-surface-variant uppercase">{children}</p>;
}
