import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { PageBand, PageBody } from "@/components/layout/page";
import { BarreOnglets, classeOnglet, IconeOnglet, PastilleOnglet } from "@/components/layout/barre-onglets";
import { ModuleIndisponible } from "@/features/commun/module-indisponible";
import { type ControleInterneApi, getControleInterneApi } from "@/lib/api/controle-interne-reel";
import type { LectureModule } from "@/lib/api/module";
import { ChoixEntiteBandeau } from "./elements-ci";
import { getT } from "@/i18n/serveur";

/** Onglets des écrans réels du Contrôle interne : libellé, titre et description du bandeau, compteur. */
export const ONGLETS_CI = [
  {
    href: "/controle-interne/bibliotheque",
    libelle: "Bibliothèque",
    icone: "library_books",
    titre: "Bibliothèque des contrôles",
    description: "Objectif, nature, fréquence et responsable de chaque contrôle ; l’efficacité découle des tests validés.",
    compteur: (d: ControleInterneApi) => d.controles.length,
  },
  {
    href: "/controle-interne/recommandations",
    libelle: "Recommandations",
    icone: "recommend",
    titre: "Contrôles recommandés par les packs",
    description: "Acceptez, adaptez ou refusez les contrôles proposés pour les obligations des packs activés.",
    compteur: (d: ControleInterneApi) => d.recommandations.filter((r) => !r.decision).length,
  },
  {
    href: "/controle-interne/matrice",
    libelle: "Matrice risques-contrôles",
    icone: "grid_on",
    titre: "Matrice risques-contrôles",
    description: "Couverture des risques par les contrôles actifs, et listes d’anomalies.",
    compteur: (d: ControleInterneApi) => d.anomalies.risquesSansControle.length,
  },
  {
    href: "/controle-interne/tests",
    libelle: "Tests",
    icone: "fact_check",
    titre: "Programme de tests",
    description: "Plan de test, exécution sur échantillon, puis revue par une autre personne que le testeur.",
    compteur: (d: ControleInterneApi) => d.tests.filter((t) => t.statut !== "validated").length,
  },
  {
    href: "/controle-interne/deficiences",
    libelle: "Déficiences",
    icone: "report",
    titre: "Déficiences et re-tests",
    description: "Qualification, correction et re-test jusqu’à la clôture sur preuve, quelle que soit la source.",
    compteur: (d: ControleInterneApi) => d.deficiences.filter((x) => x.statut !== "closed" && x.statut !== "accepted").length,
  },
] as const;

type Recherche = Promise<Record<string, string | string[] | undefined>>;
type Props = {
  actif: (typeof ONGLETS_CI)[number]["href"];
  recherche: Recherche;
  rendu: (donnees: ControleInterneApi) => ReactNode;
  /** Boutons du bandeau, rendus avec les mêmes données que l’onglet. */
  actions?: (donnees: ControleInterneApi) => ReactNode;
};

async function Contenu({ lecture, rendu }: { lecture: Promise<LectureModule<ControleInterneApi>>; rendu: Props["rendu"] }) {
  const l = await lecture;
  if (!l.ok) return <ModuleIndisponible module="Contrôle interne" horsEdition={l.horsEdition} message={l.message} />;
  return <>{rendu(l.donnees)}</>;
}

async function Actions({ lecture, actions }: { lecture: Promise<LectureModule<ControleInterneApi>>; actions?: Props["actions"] }) {
  const l = await lecture;
  if (!l.ok) return null;
  return (
    <>
      <ChoixEntiteBandeau entites={l.donnees.entites} entiteId={l.donnees.entiteId} />
      {actions?.(l.donnees)}
    </>
  );
}

async function Onglets({ lecture, actif, entite }: { lecture: Promise<LectureModule<ControleInterneApi>>; actif: string; entite: Promise<string | undefined> }) {
  const t = await getT();
  const [l, e] = await Promise.all([lecture, entite]);
  const suffixe = e ? `?entite=${encodeURIComponent(e)}` : "";
  return (
    <BarreOnglets label={t("Vues du contrôle interne")}>
      {ONGLETS_CI.map((o) => {
        const estActif = o.href === actif;
        const n = l.ok ? o.compteur(l.donnees) : undefined;
        return (
          <Link key={o.href} href={`${o.href}${suffixe}`} aria-current={estActif ? "page" : undefined} className={classeOnglet(estActif)}>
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
 * Écran réel du Contrôle interne, au gabarit des vues Risques : bandeau (fil d’Ariane jusqu’à l’onglet, titre,
 * description, entité et actions), barre d’onglets, contenu. Une seule lecture des données.
 */
export async function ModuleControleInterne({ actif, recherche, rendu, actions }: Props) {
  const t = await getT();
  const onglet = ONGLETS_CI.find((o) => o.href === actif) ?? ONGLETS_CI[0];
  // L’adresse n’est lue que dans les zones Suspense : le bandeau s’affiche sans attendre.
  const entite = recherche.then((r) => (typeof r.entite === "string" ? r.entite : undefined));
  const lecture = entite.then(getControleInterneApi);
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
              <Link href="/controle-interne/bibliotheque" className="transition-colors hover:text-primary">
                {t("Contrôle interne")}
              </Link>
              <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
              <span className="font-semibold text-primary">{t(onglet.libelle)}</span>
            </nav>
            <h1 className="text-headline-lg font-bold tracking-tight text-forest-darker">{t(onglet.titre)}</h1>
            <p className="text-body-md text-on-surface-variant">{t(onglet.description)}</p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-space-sm">
            <Suspense>
              <Actions lecture={lecture} actions={actions} />
            </Suspense>
          </div>
        </div>
      </PageBand>
      <PageBody className="gap-space-lg lg:px-space-3xl">
        <Suspense fallback={<div className="h-12" />}>
          <Onglets lecture={lecture} actif={actif} entite={entite} />
        </Suspense>
        <Suspense fallback={<div aria-busy="true" className="h-96 animate-pulse rounded-2xl bg-surface-container" />}>
          <Contenu lecture={lecture} rendu={rendu} />
        </Suspense>
      </PageBody>
    </>
  );
}
