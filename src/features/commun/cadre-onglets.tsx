import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { PageBand, PageBody } from "@/components/layout/page";
import { BarreOnglets, classeOnglet, IconeOnglet, PastilleOnglet } from "@/components/layout/barre-onglets";
import { ModuleIndisponible } from "@/features/commun/module-indisponible";
import type { LectureModule } from "@/lib/api/module";
import { getT } from "@/i18n/serveur";

/** Onglet d’un module à onglets : adresse, libellé, titre et description du bandeau, compteur facultatif. */
export type OngletModule<T> = {
  href: string;
  libelle: string;
  icone: string;
  titre: string;
  description: string;
  compteur?: (d: T) => number;
};

type Props<T> = {
  /** Nom du module pour l’état « indisponible ». */
  module: string;
  /** Deuxième maillon du fil d’Ariane. */
  racine: { libelle: string; href: string };
  /** Libellé accessible de la barre d’onglets. */
  label: string;
  onglets: readonly OngletModule<T>[];
  actif: string;
  lecture: Promise<LectureModule<T>>;
  rendu: (donnees: T) => ReactNode;
  /** Boutons du bandeau, rendus avec les mêmes données que l’onglet. */
  actions?: (donnees: T) => ReactNode;
};

async function Contenu<T>({ lecture, rendu, module }: { lecture: Promise<LectureModule<T>>; rendu: (d: T) => ReactNode; module: string }) {
  const l = await lecture;
  if (!l.ok) return <ModuleIndisponible module={module} horsEdition={l.horsEdition} message={l.message} />;
  return <>{rendu(l.donnees)}</>;
}

async function Actions<T>({ lecture, actions }: { lecture: Promise<LectureModule<T>>; actions: (d: T) => ReactNode }) {
  const l = await lecture;
  return l.ok ? <>{actions(l.donnees)}</> : null;
}

async function Onglets<T>({ lecture, onglets, actif, label }: { lecture: Promise<LectureModule<T>>; onglets: readonly OngletModule<T>[]; actif: string; label: string }) {
  const t = await getT();
  const l = await lecture;
  return (
    <BarreOnglets label={t(label)}>
      {onglets.map((o) => {
        const estActif = o.href === actif;
        const n = l.ok && o.compteur ? o.compteur(l.donnees) : undefined;
        return (
          <Link key={o.href} href={o.href} aria-current={estActif ? "page" : undefined} className={classeOnglet(estActif)}>
            <IconeOnglet nom={o.icone} actif={estActif} />
            <span>{t(o.libelle)}</span>
            {n !== undefined && n > 0 && <PastilleOnglet actif={estActif}>{String(n)}</PastilleOnglet>}
          </Link>
        );
      })}
    </BarreOnglets>
  );
}

/**
 * Écran réel d’un module à onglets, au gabarit de l’Audit et du Contrôle interne : bandeau (fil d’Ariane jusqu’à
 * l’onglet, titre, description, actions), barre d’onglets, contenu. Une seule lecture des données, attendue
 * dans les zones Suspense : le bandeau s’affiche sans attendre.
 */
export async function CadreOnglets<T>({ module, racine, label, onglets, actif, lecture, rendu, actions }: Props<T>) {
  const t = await getT();
  const onglet = onglets.find((o) => o.href === actif) ?? onglets[0];
  return (
    <>
      <PageBand className="border-b border-line bg-surface-container-lowest py-space-xl lg:px-space-3xl">
        <div className="flex flex-col gap-space-lg lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-4xl space-y-space-xs">
            <nav aria-label={t("Fil d'Ariane")} className="flex items-center gap-1.5 font-caption text-caption text-outline">
              <Link href="/accueil" className="transition-colors hover:text-primary">
                {t("GRC")}
              </Link>
              <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
              <Link href={racine.href} className="transition-colors hover:text-primary">
                {t(racine.libelle)}
              </Link>
              <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
              <span className="font-semibold text-primary">{t(onglet.libelle)}</span>
            </nav>
            <h1 className="text-headline-lg font-bold tracking-tight text-forest-darker">{t(onglet.titre)}</h1>
            <p className="text-body-md text-on-surface-variant">{t(onglet.description)}</p>
          </div>
          {actions && (
            <div className="flex shrink-0 flex-wrap items-center gap-space-sm">
              <Suspense>
                <Actions lecture={lecture} actions={actions} />
              </Suspense>
            </div>
          )}
        </div>
      </PageBand>
      <PageBody className="gap-space-lg lg:px-space-3xl">
        <Suspense fallback={<div className="h-12" />}>
          <Onglets lecture={lecture} onglets={onglets} actif={actif} label={label} />
        </Suspense>
        <Suspense fallback={<div aria-busy="true" className="h-96 animate-pulse rounded-2xl bg-surface-container" />}>
          <Contenu lecture={lecture} rendu={rendu} module={module} />
        </Suspense>
      </PageBody>
    </>
  );
}
