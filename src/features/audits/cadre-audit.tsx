import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { PageBand, PageBody } from "@/components/layout/page";
import { BarreOnglets, classeOnglet, IconeOnglet, PastilleOnglet } from "@/components/layout/barre-onglets";
import { ModuleIndisponible } from "@/features/commun/module-indisponible";
import { type AuditApi, getAuditApi } from "@/lib/api/audit-reel";
import type { LectureModule } from "@/lib/api/module";
import { ChoixAnnee } from "./elements-audit";
import { getT } from "@/i18n/serveur";

const ouvert = (statut: string) => statut !== "closed" && statut !== "cancelled";

/** Onglets des écrans réels de l’Audit : libellé, titre et description du bandeau, compteur. */
export const ONGLETS_AUDIT = [
  {
    href: "/audits/programme",
    libelle: "Programme annuel",
    icone: "event_note",
    titre: "Programme d’audit {annee}",
    description: "Sujets de l’année, charge des auditeurs et approbation par le comité d’audit ; chaque révision est motivée et versionnée.",
    compteur: (d: AuditApi) => d.programme?.sujets.length ?? 0,
  },
  {
    href: "/audits/missions",
    libelle: "Missions",
    icone: "travel_explore",
    titre: "Missions d’audit",
    description: "Préparation, terrain, rapport et clôture ; chaque étape exige ce qui la précède et l’indépendance de chaque auditeur.",
    compteur: (d: AuditApi) => d.missions.filter((m) => ouvert(m.statut)).length,
  },
  {
    href: "/audits/constats",
    libelle: "Constats",
    icone: "rule",
    titre: "Constats et contradictoire",
    description: "Critère, condition, cause et effet ; l’audité répond, l’audit prend position en cas de désaccord.",
    compteur: (d: AuditApi) => d.constats.length,
  },
  {
    href: "/audits/recommandations",
    libelle: "Recommandations",
    icone: "task_alt",
    titre: "Suivi des recommandations",
    description: "Statut dérivé des actions liées ; la mise en œuvre est vérifiée par l’audit, jamais par l’audité.",
    compteur: (d: AuditApi) => d.recommandations.filter((r) => r.statut !== "closed").length,
  },
  {
    href: "/audits/audite",
    libelle: "Mon espace audité",
    icone: "inbox",
    titre: "Mon espace audité",
    description: "Les demandes d’information et les constats qui vous sont adressés, avec leurs échéances.",
    compteur: (d: AuditApi) => d.audite.demandes.filter((x) => x.statut !== "closed").length + d.audite.constats.filter((c) => !c.accord).length,
  },
] as const;

type Recherche = Promise<Record<string, string | string[] | undefined>>;
type Props = {
  actif: (typeof ONGLETS_AUDIT)[number]["href"];
  recherche: Recherche;
  rendu: (donnees: AuditApi) => ReactNode;
  /** Boutons du bandeau, rendus avec les mêmes données que l’onglet. */
  actions?: (donnees: AuditApi) => ReactNode;
};

async function Contenu({ lecture, rendu }: { lecture: Promise<LectureModule<AuditApi>>; rendu: Props["rendu"] }) {
  const l = await lecture;
  if (!l.ok) return <ModuleIndisponible module="Audit interne" horsEdition={l.horsEdition} message={l.message} />;
  return <>{rendu(l.donnees)}</>;
}

async function Titre({ lecture, titre }: { lecture: Promise<LectureModule<AuditApi>>; titre: string }) {
  const t = await getT();
  const l = await lecture;
  return <>{t(titre, { annee: l.ok ? l.donnees.annee : "" })}</>;
}

async function Actions({ lecture, actions, annee }: { lecture: Promise<LectureModule<AuditApi>>; actions?: Props["actions"]; annee: boolean }) {
  const l = await lecture;
  if (!l.ok) return null;
  return (
    <>
      {annee && <ChoixAnnee annee={l.donnees.annee} />}
      {actions?.(l.donnees)}
    </>
  );
}

async function Onglets({ lecture, actif, annee }: { lecture: Promise<LectureModule<AuditApi>>; actif: string; annee: Promise<string | undefined> }) {
  const t = await getT();
  const [l, a] = await Promise.all([lecture, annee]);
  const suffixe = a ? `?annee=${encodeURIComponent(a)}` : "";
  return (
    <BarreOnglets label={t("Vues de l’audit")}>
      {ONGLETS_AUDIT.map((o) => {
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
 * Écran réel de Conformité & audits, au gabarit des vues Risques et Contrôle interne : bandeau (fil d’Ariane jusqu’à
 * l’onglet, titre, description, année et actions), barre d’onglets, contenu. Une seule lecture des données.
 */
export async function ModuleAudit({ actif, recherche, rendu, actions }: Props) {
  const t = await getT();
  const onglet = ONGLETS_AUDIT.find((o) => o.href === actif) ?? ONGLETS_AUDIT[0];
  // L’adresse n’est lue que dans les zones Suspense : le bandeau s’affiche sans attendre.
  const annee = recherche.then((r) => (typeof r.annee === "string" ? r.annee : undefined));
  const lecture = annee.then(getAuditApi);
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
              <Link href="/audits/programme" className="transition-colors hover:text-primary">
                {t("Conformité & audits")}
              </Link>
              <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
              <span className="font-semibold text-primary">{t(onglet.libelle)}</span>
            </nav>
            <h1 className="text-headline-lg font-bold tracking-tight text-forest-darker">
              <Suspense fallback={t(onglet.titre, { annee: "" })}>
                <Titre lecture={lecture} titre={onglet.titre} />
              </Suspense>
            </h1>
            <p className="text-body-md text-on-surface-variant">{t(onglet.description)}</p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-space-sm">
            <Suspense>
              <Actions lecture={lecture} actions={actions} annee={actif === "/audits/programme"} />
            </Suspense>
          </div>
        </div>
      </PageBand>
      <PageBody className="gap-space-lg lg:px-space-3xl">
        <Suspense fallback={<div className="h-12" />}>
          <Onglets lecture={lecture} actif={actif} annee={annee} />
        </Suspense>
        <Suspense fallback={<div aria-busy="true" className="h-96 animate-pulse rounded-2xl bg-surface-container" />}>
          <Contenu lecture={lecture} rendu={rendu} />
        </Suspense>
      </PageBody>
    </>
  );
}
