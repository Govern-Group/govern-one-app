import Link from "next/link";
import { ToastButton } from "@/components/ui";
import type { CompteursControleInterne, ExecutionTest, RepartitionConstats } from "@/types/controle-interne";

/** Fil d'Ariane, titre et actions principales du plan de tests. */
export function EnTetePlanTests({ reference }: { reference: string }) {
  return (
    <div className="mb-space-2xl flex flex-col gap-space-sm">
      <nav aria-label="Fil d'Ariane" className="flex items-center gap-2 font-caption text-caption text-on-surface-variant">
        <Link href="/controle-interne/tests" className="cursor-pointer transition-colors hover:text-primary">
          Contrôle Interne
        </Link>
        <span className="text-outline-variant">›</span>
        <Link href="/controle-interne/tests" className="cursor-pointer transition-colors hover:text-primary">
          Plan Annuel des Tests &amp; Évaluations
        </Link>
        <span className="text-outline-variant">›</span>
        <span className="font-semibold text-primary" aria-current="page">
          Exécution {reference}
        </span>
      </nav>
      <div className="flex flex-col justify-between gap-space-lg lg:flex-row lg:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-space-sm">
            <h1 className="font-headline-lg text-headline-lg font-bold tracking-tight text-primary">Dispositif de Contrôle Interne &amp; Campagnes de Tests</h1>
            <span className="rounded bg-primary-container px-2 py-0.5 font-caption text-caption font-semibold tracking-wider text-on-primary uppercase">
              Surveillance 2025
            </span>
          </div>
          <p className="max-w-4xl font-body-md text-body-md text-on-surface-variant">
            Surveillance permanente, évaluation de l&apos;efficacité opérationnelle des contrôles de 1er et 2nd niveau (Circulaire BCEAO n°04-2021 &amp; Cadre COSO
            2013).
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-space-sm">
          <ToastButton
            toast="Export du plan de tests lancé"
            toastDescription="Le plan annuel 2025 sera disponible en PDF et Excel dans quelques instants."
            className="flex h-9 items-center gap-2 rounded bg-surface-container-lowest px-space-md font-label-sm text-label-sm font-medium text-on-surface shadow-xs transition-colors hover:bg-surface-container-high"
          >
            <span className="material-symbols-outlined text-icon-md text-on-surface-variant">file_download</span>
            <span>Exporter le plan (PDF / Excel)</span>
          </ToastButton>
          <ToastButton
            toast="Nouveau test planifié"
            toastDescription="Le brouillon a été ajouté au plan annuel des tests 2025."
            className="flex h-9 items-center gap-2 rounded bg-primary-container px-space-lg font-label-sm text-label-sm font-medium text-on-primary shadow-xs transition-colors hover:bg-primary"
          >
            <span className="material-symbols-outlined text-icon-md">add_circle</span>
            <span>Nouveau test planifié</span>
          </ToastButton>
        </div>
      </div>
    </div>
  );
}

const ONGLET_INACTIF =
  "flex items-center gap-2 px-space-lg py-2 rounded-lg font-label-sm text-label-sm font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors whitespace-nowrap";
const COMPTEUR = "px-1.5 rounded-full bg-surface-container-highest text-on-surface-variant font-caption text-mini font-semibold";

/** Onglets du module (variante « segmentée » du plan de tests). */
export function OngletsPlanTests({ compteurs }: { compteurs: CompteursControleInterne }) {
  const bientot = "Cette vue du module Contrôle interne sera disponible prochainement.";
  return (
    <nav aria-label="Vues du contrôle interne" className="mb-space-2xl flex items-center gap-space-xs overflow-x-auto rounded-xl bg-surface-container-low p-1 shadow-xs">
      <ToastButton toast="Bibliothèque des contrôles" toastDescription={bientot} toastTone="info" className={ONGLET_INACTIF}>
        <span className="material-symbols-outlined text-icon-md">inventory_2</span>
        <span>Bibliothèque des contrôles</span>
        <span className={COMPTEUR}>{compteurs.controles}</span>
      </ToastButton>
      <Link
        href="/controle-interne/tests"
        aria-current="page"
        className="flex items-center gap-2 rounded-lg bg-primary-container px-space-lg py-2 font-label-sm text-label-sm font-semibold whitespace-nowrap text-on-primary shadow-xs transition-all"
      >
        <span className="material-symbols-outlined text-icon-md">fact_check</span>
        <span>Plan de tests</span>
        <span className="rounded-full bg-secondary-fixed px-2 py-0.5 font-caption text-mini font-bold text-on-secondary-fixed">{compteurs.testsLibelle}</span>
      </Link>
      <ToastButton toast="Déficiences & Remédiations" toastDescription={bientot} toastTone="info" className={ONGLET_INACTIF}>
        <span className="material-symbols-outlined text-icon-md">report_problem</span>
        <span>Déficiences &amp; Remédiations</span>
        <span className={COMPTEUR}>{compteurs.deficiences}</span>
      </ToastButton>
      <ToastButton toast="Auto-évaluation (CSA)" toastDescription={bientot} toastTone="info" className={ONGLET_INACTIF}>
        <span className="material-symbols-outlined text-icon-md">checklist</span>
        <span>Auto-évaluation (CSA)</span>
        <span className={COMPTEUR}>{compteurs.csa}</span>
      </ToastButton>
      <Link href="/controle-interne/matrice" className={ONGLET_INACTIF}>
        <span className="material-symbols-outlined text-icon-md">grid_view</span>
        <span>Matrice risques-contrôles (RCM)</span>
      </Link>
    </nav>
  );
}

/** Carte « Répartition des constats T1 ». */
export function CarteConstats({ constats }: { constats: RepartitionConstats }) {
  return (
    <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-xs">
      <h4 className="mb-space-sm font-caption text-caption font-bold tracking-wider text-on-surface-variant uppercase">{constats.titre}</h4>
      <div className="grid grid-cols-2 gap-space-sm">
        <div className="rounded-lg bg-surface-container-low p-space-md">
          <span className="font-caption text-caption text-on-surface-variant">Taux de conformité</span>
          <div className="mt-1 font-headline-sm text-headline-sm font-bold text-primary tabular">{constats.tauxConformite.valeur}</div>
          <span className="text-mini font-medium text-secondary">{constats.tauxConformite.variation}</span>
        </div>
        <div className="rounded-lg bg-surface-container-low p-space-md">
          <span className="font-caption text-caption text-on-surface-variant">Déficiences ouvertes</span>
          <div className="mt-1 font-headline-sm text-headline-sm font-bold text-tertiary tabular">{constats.deficiencesOuvertes.valeur}</div>
          <span className="text-mini font-medium text-on-surface-variant">{constats.deficiencesOuvertes.detail}</span>
        </div>
      </div>
    </div>
  );
}

function NumeroSection({ n }: { n: number }) {
  return <span className="flex h-6 w-6 items-center justify-center rounded bg-primary font-caption text-small font-bold text-on-primary">{n}</span>;
}

/** En-tête de la fiche d'exécution : référence, statut, titre, actions et métadonnées. */
export function EnTeteExecution({ execution }: { execution: ExecutionTest }) {
  return (
    <div className="flex flex-col gap-space-lg rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="flex flex-col justify-between gap-space-md xl:flex-row xl:items-start">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-surface-container px-2 py-0.5 font-caption text-caption font-bold tracking-wide text-primary tabular">{execution.reference}</span>
            <span className="flex items-center gap-1 rounded-full bg-warning-tint px-2 py-0.5 font-caption text-caption font-bold text-warning">
              <span className="h-1.5 w-1.5 rounded-full bg-warning" />
              {execution.statut}
            </span>
            <span className="rounded bg-secondary-fixed px-2 py-0.5 font-caption text-caption font-semibold text-on-secondary-fixed">{execution.niveau}</span>
          </div>
          <h2 className="font-headline-md text-headline-md leading-snug font-bold text-on-surface">{execution.titre}</h2>
        </div>
        <div className="flex shrink-0 items-center gap-space-sm">
          <ToastButton
            toast="Déficience créée"
            toastDescription={`Brouillon rattaché au test ${execution.reference}.`}
            toastTone="warning"
            className="flex h-9 items-center gap-1.5 rounded-lg bg-surface-container-low px-space-md font-label-sm text-label-sm font-medium text-on-surface transition-colors hover:bg-surface-container"
          >
            <span className="material-symbols-outlined text-icon-md text-danger">notification_important</span>
            <span>Créer une déficience</span>
          </ToastButton>
          <ToastButton
            toast="Test soumis pour revue du RCCI"
            toastDescription="Adesuwa Okonkwo a été notifiée. La fiche est verrouillée en attente de validation."
            className="flex h-9 items-center gap-1.5 rounded-lg bg-primary-container px-space-md font-label-sm text-label-sm font-medium text-on-primary shadow-xs transition-colors hover:bg-primary"
          >
            <span className="material-symbols-outlined text-icon-md">lock</span>
            <span>Soumettre pour revue du RCCI</span>
          </ToastButton>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-space-md rounded-lg bg-surface-container-low p-space-md text-body-sm sm:grid-cols-4">
        {execution.informations.map((info) => (
          <div key={info.libelle}>
            <dt className="font-caption text-mini font-semibold text-on-surface-variant uppercase">{info.libelle}</dt>
            <dd className={info.accent ? "mt-0.5 font-medium text-primary" : "mt-0.5 truncate font-medium text-on-surface"}>{info.valeur}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Sections 1 et 2 : description, objectif et procédure du test. */
export function DescriptionProcedure({ execution }: { execution: ExecutionTest }) {
  return (
    <div className="grid grid-cols-1 gap-space-xl md:grid-cols-2">
      <div className="flex flex-col justify-between rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
        <div className="space-y-space-md">
          <div className="flex items-center gap-2">
            <NumeroSection n={1} />
            <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">Description &amp; Objectif d&apos;audit</h3>
          </div>
          <p className="font-body-sm text-body-sm leading-relaxed text-on-surface-variant">{execution.description}</p>
          <div className="rounded-lg bg-surface-container p-space-md text-body-sm font-medium text-on-surface">
            <span className="font-bold text-primary">Objectif majeur :</span> {execution.objectif}
          </div>
        </div>
        <div className="mt-space-md flex items-center justify-between pt-space-sm font-caption text-caption text-on-surface-variant">
          <span>
            Périodicité : <strong className="text-on-surface">{execution.periodicite}</strong>
          </span>
          <span>
            Taille population : <strong className="text-on-surface tabular">{execution.population}</strong>
          </span>
        </div>
      </div>
      <div className="rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
        <div className="mb-space-md flex items-center gap-2">
          <NumeroSection n={2} />
          <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">Procédure &amp; Critères d&apos;efficacité</h3>
        </div>
        <ol className="space-y-space-md font-body-sm text-body-sm text-on-surface">
          {execution.etapes.map((e) => (
            <li key={e.numero} className="flex items-start gap-space-sm">
              <span className={`material-symbols-outlined mt-0.5 shrink-0 text-icon-md ${e.faite ? "text-secondary" : "text-warning"}`}>
                {e.faite ? "check_circle" : "pending"}
              </span>
              <div>
                <span className="font-semibold text-primary">Étape {e.numero} :</span> {e.texte}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/** Pied de page réglementaire (référence, empreinte et horodatage). */
export function PiedPlanTests({ pied }: { pied: ExecutionTest["pied"] }) {
  return (
    <div className="mt-space-4xl flex flex-col items-center justify-between gap-space-md rounded-xl bg-surface-container-low px-space-xl pt-space-lg pb-space-lg font-caption text-mini text-on-surface-variant sm:flex-row">
      <div className="flex items-center gap-2">
        <span className="material-symbols-outlined text-icon-sm text-primary">verified</span>
        <span>{pied.reference}</span>
      </div>
      <div className="flex items-center gap-4 font-mono">
        <span>{pied.hash}</span>
        <span className="font-semibold text-secondary">{pied.horodatage}</span>
      </div>
    </div>
  );
}
