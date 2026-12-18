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

/** Pastille du bandeau d’identité (statut, double authentification…). */
export function PastilleSombre({ children, accent, titre }: { children: ReactNode; accent?: boolean; titre?: string }) {
  return (
    <span
      title={titre}
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-space-sm py-0.5 text-caption font-bold",
        accent ? "bg-forest-tint text-secondary" : "bg-surface-container-low text-on-surface-variant",
      )}
    >
      {children}
    </span>
  );
}

/** `court` : libellé affiché dans le bandeau compact ; `libelle` reste en infobulle et pour les lecteurs d’écran. */
export type IndicateurProfil = { libelle: string; valeur: string; href: string; court?: string };

/** Bandeau d’identité compact : avatar, nom et pastilles, ligne de contexte, puis indicateurs personnels et action. */
export function HeroIdentite({
  initiales,
  nom,
  sousTitre,
  certifie,
  pastilles,
  indicateurs,
  libelleCertifie,
  action,
}: {
  initiales: string;
  nom: ReactNode;
  sousTitre: ReactNode;
  certifie?: boolean;
  libelleCertifie?: string;
  pastilles: ReactNode;
  indicateurs: (IndicateurProfil & { alerte?: boolean })[];
  action?: ReactNode;
}) {
  return (
    <section className="flex flex-wrap items-center gap-x-space-3xl gap-y-space-lg rounded-full border border-line bg-surface-container-lowest px-space-2xl py-space-xl shadow-hairline">
      <div className="flex min-w-0 flex-[1_1_22rem] items-center gap-space-lg">
        <span className="relative shrink-0">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-headline-sm font-extrabold text-secondary-fixed">{initiales}</span>
          <span aria-hidden className="absolute -right-1 -bottom-1 h-3.5 w-3.5 rounded-cercle border-3 border-surface-container-lowest bg-success" />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-space-sm">
            <h2 className="min-w-0 text-headline-sm font-bold break-words text-primary">{nom}</h2>
            {certifie && <Icon name="verified" size="sm" className="text-secondary" title={libelleCertifie} />}
            {pastilles}
          </div>
          <p className="text-body-sm text-on-surface-variant">{sousTitre}</p>
        </div>
      </div>

      {(indicateurs.length > 0 || action) && (
        <div className="flex flex-wrap items-center gap-space-xs">
          {indicateurs.map((x) => {
            const pourcentage = x.valeur.trim().endsWith("%") ? Math.min(100, Math.max(0, parseFloat(x.valeur.replace(",", ".")) || 0)) : null;
            return (
              <Link
                key={x.libelle}
                href={x.href}
                title={x.libelle}
                aria-label={`${x.valeur} · ${x.libelle}`}
                className={cn(
                  "flex min-w-20 items-center gap-space-sm rounded-xl px-space-md py-space-sm transition-colors",
                  x.alerte ? "bg-warning-tint hover:bg-warning-line/40" : "bg-canvas hover:bg-surface-container",
                )}
              >
                {pourcentage !== null && (
                  <svg aria-hidden viewBox="0 0 36 36" className="h-8 w-8 shrink-0 -rotate-90">
                    <circle cx="18" cy="18" r="14" fill="none" strokeWidth="5" className="stroke-surface-container-high" />
                    <circle cx="18" cy="18" r="14" fill="none" strokeWidth="5" strokeLinecap="round" pathLength={100} strokeDasharray={`${pourcentage} 100`} className="stroke-secondary" />
                  </svg>
                )}
                <span className="flex flex-col">
                  <span className={cn("text-headline-sm font-bold tabular", x.alerte ? "text-warning" : "text-primary")}>{x.valeur}</span>
                  <span className={cn("text-caption whitespace-nowrap", x.alerte ? "text-warning" : "text-on-surface-variant")}>{x.court ?? x.libelle}</span>
                </span>
              </Link>
            );
          })}
          {action && <div className="ml-space-xs flex shrink-0">{action}</div>}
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
      <dd className={cn("truncate text-body-md font-semibold text-primary", mono && "font-mono")} title={typeof valeur === "string" ? valeur : undefined}>
        {valeur}
      </dd>
    </div>
  );
}

/** Libellé de sous-partie (« Sessions ouvertes », « Mandats territoriaux »…). */
export function SousTitre({ children }: { children: ReactNode }) {
  return <p className="text-caption font-bold tracking-wider text-on-surface-variant uppercase">{children}</p>;
}
