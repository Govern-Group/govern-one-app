import Link from "next/link";
import type { ReactNode } from "react";
import { PageBand, PageBody } from "@/components/layout/page";
import { BarreOnglets, classeOnglet, IconeOnglet, PastilleOnglet } from "@/components/layout/barre-onglets";
import { cn } from "@/lib/cn";
import { getT } from "@/i18n/serveur";

/** Onglet d’un module de suivi : une route chacun. */
export type OngletSuivi = {
  href: string;
  libelle: string;
  icone: string;
  /** Compteur affiché dans la pastille (rien si absent ou nul). */
  compteur?: number;
  /** Pastille rouge (violation en cours, retard…). */
  alerte?: boolean;
};

type Props = {
  /** Premier maillon du fil d’Ariane : « Suivi » ou « Extensions ». */
  section: string;
  /** Nom du module, deuxième maillon et titre de la page. */
  module: string;
  /** Route de l’onglet principal du module. */
  racine: string;
  description: string;
  onglets: readonly OngletSuivi[];
  /** Route de l’onglet affiché. */
  actif: string;
  /** Boutons du bandeau : une action secondaire et une principale. */
  actions?: ReactNode;
  children: ReactNode;
};

/**
 * Gabarit des modules Suivi et Extensions, repris des modules GRC (Audits, Contrôle interne) : bandeau blanc
 * (fil d’Ariane jusqu’à l’onglet, titre court, une phrase, actions), barre d’onglets soulignée, contenu.
 */
export async function CadreSuivi({ section, module, racine, description, onglets, actif, actions, children }: Props) {
  const t = await getT();
  const onglet = onglets.find((o) => o.href === actif) ?? onglets[0];
  return (
    <>
      <PageBand className="py-space-xl lg:px-space-3xl">
        <div className="flex flex-col gap-space-lg lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-4xl space-y-space-xs">
            <nav aria-label={t("Fil d'Ariane")} className="flex items-center gap-1.5 font-caption text-caption text-outline">
              <span>{t(section)}</span>
              <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
              <Link href={racine} className="transition-colors hover:text-primary">
                {t(module)}
              </Link>
              <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
              <span className="font-semibold text-primary" aria-current="page">
                {t(onglet.libelle)}
              </span>
            </nav>
            <h1 className="text-headline-lg font-bold tracking-tight text-forest-darker">{t(module)}</h1>
            <p className="text-body-md text-on-surface-variant">{t(description)}</p>
          </div>
          {actions && <div className="flex shrink-0 flex-wrap items-center gap-space-sm">{actions}</div>}
        </div>
      </PageBand>
      <PageBody className="gap-space-lg lg:px-space-3xl">
        <BarreOnglets label={t("Onglets de {module}", { module: t(module) })}>
          {onglets.map((o) => {
            const estActif = o.href === onglet.href;
            return (
              <Link key={o.href} href={o.href} aria-current={estActif ? "page" : undefined} className={classeOnglet(estActif)}>
                <IconeOnglet nom={o.icone} actif={estActif} />
                <span>{t(o.libelle)}</span>
                {!!o.compteur &&
                  (o.alerte ? (
                    <span className="rounded bg-danger px-1.5 py-0.5 text-tiny leading-none font-semibold text-on-error tabular">{o.compteur}</span>
                  ) : (
                    <PastilleOnglet actif={estActif}>{String(o.compteur)}</PastilleOnglet>
                  ))}
              </Link>
            );
          })}
        </BarreOnglets>
        {children}
      </PageBody>
    </>
  );
}

/** Classes des boutons du bandeau. */
export const BOUTON_BANDEAU = {
  principal:
    "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-primary-container px-space-md text-label-sm font-semibold text-on-primary transition-colors hover:bg-primary",
  secondaire:
    "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-surface-container-lowest px-space-md text-label-sm font-medium text-on-surface transition-colors hover:bg-surface-container-low",
  danger:
    "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-danger-line bg-surface-container-lowest px-space-md text-label-sm font-semibold text-danger transition-colors hover:bg-danger-tint",
} as const;

/** Squelette de chargement d’un onglet. */
export function ChargementOnglet({ libelle }: { libelle: string }) {
  return <div aria-busy="true" aria-label={libelle} className={cn("h-96 animate-pulse rounded-2xl bg-surface-container")} />;
}
