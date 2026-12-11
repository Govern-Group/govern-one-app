import Link from "next/link";
import { ToastButton } from "@/components/ui";
import type { CompteursControleInterne, KpisRcm, MatriceRcm } from "@/types/controle-interne";
import { BoutonPleinEcran } from "./bouton-plein-ecran";
import { OngletsControleInterne } from "./onglets";
import { getT } from "@/i18n/serveur";

const BOUTON_SECONDAIRE =
  "h-9 px-space-md rounded bg-surface-container-low text-on-surface hover:bg-surface-container font-label-sm text-label-sm font-medium flex items-center gap-1.5 transition-colors";

/** Fil d'Ariane, titre, actions et onglets de la matrice risques-contrôles. */
export async function EnTeteMatrice({ compteurs }: { compteurs: CompteursControleInterne }) {
  const t = await getT();
  return (
    <div className="flex flex-col gap-space-md">
      <nav aria-label={t("Fil d'Ariane")} className="flex items-center gap-2 font-label-sm text-label-sm text-on-surface-variant">
        <Link href="/controle-interne/tests" className="cursor-pointer transition-colors hover:text-primary">
          {t("Contrôle Interne")}
        </Link>
        <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
        <Link href="/controle-interne/matrice" className="cursor-pointer transition-colors hover:text-primary">
          {t("Cartographie Opérationnelle")}
        </Link>
        <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
        <span className="font-semibold text-primary" aria-current="page">
          {t("Matrice Risques-Contrôles (RCM)")}
        </span>
      </nav>
      <div className="flex flex-col justify-between gap-space-lg lg:flex-row lg:items-end">
        <div className="flex max-w-3xl flex-col gap-1">
          <div className="flex items-center gap-space-sm">
            <h1 className="font-headline-lg text-headline-lg tracking-tight text-primary">{t("Matrice d'Alignement Risques-Contrôles (RCM)")}</h1>
            <span className="rounded bg-primary px-2 py-0.5 font-caption text-caption font-semibold tracking-wider text-on-primary uppercase">{t("BCEAO / COSO ERM")}</span>
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant">
            {t("Évaluation matricielle de la couverture des risques par les dispositifs de contrôle permanent de 1er, 2nd et 3ème niveau.")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-space-sm">
          <BoutonPleinEcran className={BOUTON_SECONDAIRE} />
          <ToastButton toast={t("Export de la matrice lancé")} toastDescription={t("La RCM sera disponible en Excel, PDF et XBRL dans quelques instants.")} className={BOUTON_SECONDAIRE}>
            <span className="material-symbols-outlined text-icon-md">file_download</span>
            <span>{t("Exporter (Excel / PDF / XBRL)")}</span>
          </ToastButton>
          <ToastButton
            toast={t("Association d'un contrôle")}
            toastDescription={t("Sélectionnez un risque puis un contrôle de la bibliothèque à rattacher.")}
            toastTone="info"
            className="flex h-9 items-center gap-1.5 rounded bg-primary-container px-space-lg font-label-sm text-label-sm font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary"
          >
            <span className="material-symbols-outlined text-icon-md">add_task</span>
            <span>{t("+ Associer un contrôle")}</span>
          </ToastButton>
        </div>
      </div>
      <OngletsControleInterne actif="matrice" compteurs={compteurs} />
    </div>
  );
}

const CARTE = "p-space-xl rounded-xl bg-surface-container-lowest shadow-xs flex flex-col justify-between relative overflow-hidden";

/** Cinq indicateurs de couverture et d'efficacité de la RCM. */
export async function KpisMatrice({ kpis }: { kpis: KpisRcm }) {
  const t = await getT();
  const { risquesCartographies: cartographies, risquesCouverts: couverts, orphelins, efficacite, automatisation } = kpis;
  return (
    <div className="grid grid-cols-1 gap-space-xl md:grid-cols-2 xl:grid-cols-5">
      <div className={CARTE}>
        <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
          <span>{t("Risques Cartographiés")}</span>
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
          <span>{t("Risques Couverts (≥1 CTRL)")}</span>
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
      <div className="relative flex flex-col justify-between overflow-hidden rounded-xl bg-error-container p-space-xl text-on-error-container shadow-xs">
        <div className="flex items-center justify-between font-label-sm text-label-sm font-semibold">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-icon-md text-error">warning</span>
            <span className="text-mini font-bold tracking-wider text-error uppercase">{t("ALERTE CRITIQUE")}</span>
          </div>
          <span className="rounded bg-error px-1.5 py-0.5 font-caption text-caption font-bold text-on-error">{t("Action Requise")}</span>
        </div>
        <div className="mt-space-md flex items-baseline gap-2">
          <span className="font-headline-xl text-headline-xl font-bold text-error tabular">{orphelins.valeur}</span>
          <span className="font-label-sm text-label-sm font-semibold text-on-error-container">{t(orphelins.libelle)}</span>
        </div>
        <div className="mt-space-md flex items-center justify-between font-caption text-caption font-medium text-error">
          <span>{orphelins.reference}</span>
          <Link href={`/risques/${orphelins.risqueId}`} className="cursor-pointer font-bold underline">
            {t("Traiter le gap →")}
          </Link>
        </div>
      </div>
      <div className={CARTE}>
        <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
          <span>{t("Efficacité Globale")}</span>
          <span className="material-symbols-outlined text-icon-lg text-outline">speed</span>
        </div>
        <div className="mt-space-md flex items-baseline gap-2">
          <span className="font-headline-xl text-headline-xl font-bold text-primary tabular">{efficacite.valeur}</span>
          <span className="font-caption text-caption font-medium text-on-surface-variant">{efficacite.ratio}</span>
        </div>
        <div className="mt-space-md flex items-center gap-1 font-label-sm text-mini text-on-surface-variant">
          <span className="font-bold text-secondary">{efficacite.efficaces}</span> {t("eff. •")}
          <span className="font-bold text-on-tertiary-fixed">{efficacite.partiels}</span> {t("part. •")}
          <span className="font-bold text-error">{efficacite.deficients}</span> {t("déf.")}
        </div>
      </div>
      <div className={CARTE}>
        <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
          <span>{t("Contrôles Clés Automatisés")}</span>
          <span className="material-symbols-outlined text-icon-lg text-outline">smart_toy</span>
        </div>
        <div className="mt-space-md flex items-baseline gap-2">
          <span className="font-headline-xl text-headline-xl font-bold text-primary tabular">{automatisation.automatises} %</span>
          <span className="font-label-sm text-label-sm text-on-surface-variant">{t("{manuels} % manuels", { manuels: automatisation.manuels })}</span>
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
export async function PiedMatrice({ pied }: { pied: MatriceRcm["pied"] }) {
  const t = await getT();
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
        <span>{t("SHA-256:")}</span>
        <span className="rounded bg-surface-container-highest px-2 py-0.5 font-semibold tracking-wider text-on-surface">{pied.hash}</span>
      </div>
    </div>
  );
}
