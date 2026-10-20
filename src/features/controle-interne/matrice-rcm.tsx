import Link from "next/link";
import { ToastButton } from "@/components/ui";
import type { CompteursControleInterne, KpisRcm, MatriceRcm } from "@/types/controle-interne";
import { BoutonPleinEcran } from "./bouton-plein-ecran";

const BOUTON_SECONDAIRE =
  "h-9 px-space-md rounded bg-surface-container-low text-on-surface hover:bg-surface-container font-label-sm text-label-sm font-medium flex items-center gap-1.5 transition-colors";
const ONGLET =
  "px-space-md py-2 rounded-t text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high text-label-sm font-label-sm font-medium transition-colors whitespace-nowrap";
const COMPTEUR = "ml-1 px-1.5 py-0.5 rounded-full bg-surface-container-highest text-tiny font-bold";

/** Fil d'Ariane, titre, actions et onglets de la matrice risques-contrôles. */
export function EnTeteMatrice({ compteurs }: { compteurs: CompteursControleInterne }) {
  const bientot = "Cette vue du module Contrôle interne sera disponible prochainement.";
  return (
    <div className="mb-space-2xl flex flex-col gap-space-md">
      <nav aria-label="Fil d'Ariane" className="flex items-center gap-2 font-label-sm text-label-sm text-on-surface-variant">
        <Link href="/controle-interne/tests" className="cursor-pointer transition-colors hover:text-primary">
          Contrôle Interne
        </Link>
        <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
        <Link href="/controle-interne/matrice" className="cursor-pointer transition-colors hover:text-primary">
          Cartographie Opérationnelle
        </Link>
        <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
        <span className="font-semibold text-primary" aria-current="page">
          Matrice Risques-Contrôles (RCM)
        </span>
      </nav>
      <div className="flex flex-col justify-between gap-space-lg lg:flex-row lg:items-center">
        <div className="flex max-w-3xl flex-col gap-1">
          <div className="flex items-center gap-space-sm">
            <h1 className="font-headline-lg text-headline-lg tracking-tight text-primary">Matrice d&apos;Alignement Risques-Contrôles (RCM)</h1>
            <span className="rounded bg-primary px-2 py-0.5 font-caption text-caption font-semibold tracking-wider text-on-primary uppercase">BCEAO / COSO ERM</span>
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Évaluation matricielle de la couverture des risques par les dispositifs de contrôle permanent de 1er, 2nd et 3ème niveau.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-space-sm">
          <BoutonPleinEcran className={BOUTON_SECONDAIRE} />
          <ToastButton
            toast="Export de la matrice lancé"
            toastDescription="La RCM sera disponible en Excel, PDF et XBRL dans quelques instants."
            className={BOUTON_SECONDAIRE}
          >
            <span className="material-symbols-outlined text-icon-md">file_download</span>
            <span>Exporter (Excel / PDF / XBRL)</span>
          </ToastButton>
          <ToastButton
            toast="Association d'un contrôle"
            toastDescription="Sélectionnez un risque puis un contrôle de la bibliothèque à rattacher."
            toastTone="info"
            className="flex h-9 items-center gap-1.5 rounded bg-primary-container px-space-lg font-label-sm text-label-sm font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary"
          >
            <span className="material-symbols-outlined text-icon-md">add_task</span>
            <span>+ Associer un contrôle</span>
          </ToastButton>
        </div>
      </div>
      <nav aria-label="Vues du contrôle interne" className="mt-space-sm flex items-center gap-space-xs overflow-x-auto pb-1">
        <ToastButton toast="Bibliothèque des contrôles" toastDescription={bientot} toastTone="info" className={ONGLET}>
          Bibliothèque des contrôles
          <span className={COMPTEUR}>{compteurs.controles}</span>
        </ToastButton>
        <Link href="/controle-interne/tests" className={ONGLET}>
          Plan de tests
          <span className={COMPTEUR}>{compteurs.tests}</span>
        </Link>
        <ToastButton toast="Déficiences & Remédiations" toastDescription={bientot} toastTone="info" className={ONGLET}>
          Déficiences &amp; Remédiations
          <span className={COMPTEUR}>{compteurs.deficiences}</span>
        </ToastButton>
        <ToastButton toast="Auto-évaluation (CSA)" toastDescription={bientot} toastTone="info" className={ONGLET}>
          Auto-évaluation (CSA)
          <span className={COMPTEUR}>{compteurs.csa}</span>
        </ToastButton>
        <Link
          href="/controle-interne/matrice"
          aria-current="page"
          className="flex items-center gap-2 rounded-t bg-primary-container px-space-md py-2 font-label-sm text-label-sm font-semibold whitespace-nowrap text-on-primary shadow-xs"
        >
          <span className="material-symbols-outlined text-icon-sm text-secondary-fixed">grid_view</span>
          <span>Matrice risques-contrôles (RCM)</span>
          <span className="h-2 w-2 rounded-full bg-secondary-fixed" />
        </Link>
      </nav>
    </div>
  );
}

const CARTE = "p-space-lg rounded-xl bg-surface-container-lowest shadow-xs flex flex-col justify-between relative overflow-hidden";

/** Cinq indicateurs de couverture et d'efficacité de la RCM. */
export function KpisMatrice({ kpis }: { kpis: KpisRcm }) {
  const { risquesCartographies: cartographies, risquesCouverts: couverts, orphelins, efficacite, automatisation } = kpis;
  return (
    <div className="mb-space-2xl grid grid-cols-1 gap-space-md md:grid-cols-2 xl:grid-cols-5">
      <div className={CARTE}>
        <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
          <span>Risques Cartographiés</span>
          <span className="material-symbols-outlined text-icon-lg text-outline">layers</span>
        </div>
        <div className="mt-space-md flex items-baseline gap-2">
          <span className="font-headline-xl text-headline-xl font-bold text-primary tabular">{cartographies.valeur}</span>
          <span className="font-label-sm text-label-sm text-on-surface-variant">
            sur {cartographies.total} ({cartographies.pourcentage})
          </span>
        </div>
        <div className="mt-space-md h-1.5 w-full overflow-hidden rounded-full bg-surface-container-high">
          <div className="h-full bg-primary" style={{ width: `${(cartographies.valeur / cartographies.total) * 100}%` }} />
        </div>
      </div>
      <div className={CARTE}>
        <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
          <span>Risques Couverts (≥1 CTRL)</span>
          <span className="material-symbols-outlined text-icon-lg text-secondary">verified</span>
        </div>
        <div className="mt-space-md flex items-baseline gap-2">
          <span className="font-headline-xl text-headline-xl font-bold text-secondary tabular">{couverts.valeur}</span>
          <span className="font-label-sm text-label-sm font-medium text-secondary">{couverts.couverture}</span>
        </div>
        <div className="mt-space-md h-1.5 w-full overflow-hidden rounded-full bg-surface-container-high">
          <div className="h-full bg-secondary" style={{ width: `${couverts.pourcentage}%` }} />
        </div>
      </div>
      <div className="relative flex flex-col justify-between overflow-hidden rounded-xl bg-error-container p-space-lg text-on-error-container shadow-xs">
        <div className="flex items-center justify-between font-label-sm text-label-sm font-semibold">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-icon-md text-error">warning</span>
            <span className="text-mini font-bold tracking-wider text-error uppercase">ALERTE CRITIQUE</span>
          </div>
          <span className="rounded bg-error px-1.5 py-0.5 font-caption text-caption font-bold text-on-error">Action Requise</span>
        </div>
        <div className="mt-space-md flex items-baseline gap-2">
          <span className="font-headline-xl text-headline-xl font-bold text-error tabular">{orphelins.valeur}</span>
          <span className="font-label-sm text-label-sm font-semibold text-on-error-container">{orphelins.libelle}</span>
        </div>
        <div className="mt-space-md flex items-center justify-between font-caption text-caption font-medium text-error">
          <span>{orphelins.reference}</span>
          <Link href={`/risques/${orphelins.risqueId}`} className="cursor-pointer font-bold underline">
            Traiter le gap →
          </Link>
        </div>
      </div>
      <div className={CARTE}>
        <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
          <span>Efficacité Globale</span>
          <span className="material-symbols-outlined text-icon-lg text-outline">speed</span>
        </div>
        <div className="mt-space-md flex items-baseline gap-2">
          <span className="font-headline-xl text-headline-xl font-bold text-primary tabular">{efficacite.valeur}</span>
          <span className="font-caption text-caption font-medium text-on-surface-variant">{efficacite.ratio}</span>
        </div>
        <div className="mt-space-md flex items-center gap-1 font-label-sm text-mini text-on-surface-variant">
          <span className="font-bold text-secondary">{efficacite.efficaces}</span> eff. •<span className="font-bold text-on-tertiary-fixed">{efficacite.partiels}</span> part. •
          <span className="font-bold text-error">{efficacite.deficients}</span> déf.
        </div>
      </div>
      <div className={CARTE}>
        <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
          <span>Contrôles Clés Automatisés</span>
          <span className="material-symbols-outlined text-icon-lg text-outline">smart_toy</span>
        </div>
        <div className="mt-space-md flex items-baseline gap-2">
          <span className="font-headline-xl text-headline-xl font-bold text-primary tabular">{automatisation.automatises} %</span>
          <span className="font-label-sm text-label-sm text-on-surface-variant">{automatisation.manuels} % manuels</span>
        </div>
        <div className="mt-space-md flex h-1.5 w-full overflow-hidden rounded-full bg-surface-container-high">
          <div className="h-full bg-primary-container" style={{ width: `${automatisation.automatises}%` }} />
          <div className="h-full bg-outline-variant" style={{ width: `${automatisation.manuels}%` }} />
        </div>
      </div>
    </div>
  );
}

/** Pied de page d'audit de la RCM (horodatage et empreinte). */
export function PiedMatrice({ pied }: { pied: MatriceRcm["pied"] }) {
  return (
    <div className="flex flex-col items-center justify-between gap-space-md rounded-xl bg-surface-container-low p-space-lg font-caption text-caption text-on-surface-variant md:flex-row">
      <div className="flex flex-wrap items-center gap-space-md">
        <div className="flex items-center gap-1.5 font-semibold text-primary">
          <span className="material-symbols-outlined text-icon-sm text-secondary">verified_user</span>
          <span>{pied.horodatage}</span>
        </div>
        <span className="text-outline-variant">•</span>
        <span>{pied.reference}</span>
      </div>
      <div className="flex items-center gap-2 font-mono text-tiny text-outline">
        <span>SHA-256:</span>
        <span className="rounded bg-surface-container-highest px-2 py-0.5 font-semibold tracking-wider text-on-surface">{pied.hash}</span>
      </div>
    </div>
  );
}
