import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { PageBand, PageBody } from "@/components/layout/page";
import { BarreOnglets, classeOnglet, IconeOnglet } from "@/components/layout/barre-onglets";
import { ModuleIndisponible } from "@/features/commun/module-indisponible";
import type { LectureModule } from "@/lib/api/module";
import { getT } from "@/i18n/serveur";

/** Onglets des écrans réels de la Gouvernance : libellé d’onglet, titre et description du bandeau. */
export const ONGLETS_GOUVERNANCE_API = [
  {
    href: "/gouvernance/instances",
    libelle: "Instances et mandats",
    icone: "account_balance",
    titre: "Instances et mandats",
    description: "Conseil, comités et assemblées : composition, mandats, catégories et règles de décision.",
  },
  {
    href: "/gouvernance/reunions",
    libelle: "Séances et procès-verbaux",
    icone: "event_note",
    titre: "Séances et procès-verbaux",
    description: "Ordre du jour, convocations, présences, quorum, dossier de séance et PV scellés.",
  },
  {
    href: "/gouvernance/decisions",
    libelle: "Registre des décisions",
    icone: "gavel",
    titre: "Registre des décisions",
    description: "Votes, exécution et liens vers les risques, contrôles et politiques.",
  },
  {
    href: "/gouvernance/delegations",
    libelle: "Délégations",
    icone: "swap_horiz",
    titre: "Délégations de pouvoir et de signature",
    description: "Délégations de pouvoir et de signature : confirmation, acceptation, révocation.",
  },
  {
    href: "/gouvernance/politiques",
    libelle: "Politiques",
    icone: "description",
    titre: "Politiques",
    description: "Rédaction, relecture, approbation, publication, diffusion et attestations de lecture.",
  },
] as const;

type Props<T> = {
  actif: (typeof ONGLETS_GOUVERNANCE_API)[number]["href"];
  charger: () => Promise<LectureModule<T>>;
  rendu: (donnees: T) => ReactNode;
  /** Boutons du bandeau, rendus avec les mêmes données que l’onglet. */
  actions?: (donnees: T) => ReactNode;
};

async function Contenu<T>({ lecture, rendu }: { lecture: Promise<LectureModule<T>>; rendu: (donnees: T) => ReactNode }) {
  const l = await lecture;
  if (!l.ok) return <ModuleIndisponible module="Gouvernance" horsEdition={l.horsEdition} message={l.message} />;
  return <>{rendu(l.donnees)}</>;
}

async function Actions<T>({ lecture, actions }: { lecture: Promise<LectureModule<T>>; actions: (donnees: T) => ReactNode }) {
  const l = await lecture;
  return l.ok ? <>{actions(l.donnees)}</> : null;
}

/**
 * Écran réel de la Gouvernance, au gabarit des vues Risques : bandeau (fil d’Ariane jusqu’à l’onglet,
 * titre et description de l’onglet, actions), puis barre d’onglets et contenu. Une seule lecture des données.
 */
export async function ModuleGouvernance<T>({ actif, charger, rendu, actions }: Props<T>) {
  const t = await getT();
  const onglet = ONGLETS_GOUVERNANCE_API.find((o) => o.href === actif) ?? ONGLETS_GOUVERNANCE_API[0];
  const lecture = charger();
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
              <Link href="/gouvernance/instances" className="transition-colors hover:text-primary">
                {t("Gouvernance")}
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
        <BarreOnglets label={t("Sous-sections gouvernance")}>
          {ONGLETS_GOUVERNANCE_API.map((o) => {
            const estActif = o.href === actif;
            return (
              <Link key={o.href} href={o.href} aria-current={estActif ? "page" : undefined} className={classeOnglet(estActif)}>
                <IconeOnglet nom={o.icone} actif={estActif} />
                <span>{t(o.libelle)}</span>
              </Link>
            );
          })}
        </BarreOnglets>
        <Suspense fallback={<div aria-busy="true" className="h-96 animate-pulse rounded-2xl bg-surface-container" />}>
          <Contenu lecture={lecture} rendu={rendu} />
        </Suspense>
      </PageBody>
    </>
  );
}
