import { Icon, ToastButton } from "@/components/ui";
import type { KpisTiers, RegistreTiers, Tiers } from "@/types/tiers";
import { LancerReevaluation } from "./lancer-reevaluation";

const BOUTON_SECONDAIRE =
  "flex items-center gap-space-xs px-space-md h-9 rounded bg-surface-container-lowest text-on-surface text-label-sm font-label-sm hover:bg-surface-container transition-colors shadow-xs";
const CARTE_BASE = "rounded-xl p-space-md shadow-xs flex flex-col justify-between";
const CARTE = `${CARTE_BASE} bg-surface-container-lowest`;
const LIBELLE_KPI = "font-caption text-caption uppercase tracking-wider font-semibold";

/** Fil d'Ariane, titre et actions principales du registre. */
export function EnTeteTiers({ destinataire }: { destinataire: Tiers }) {
  return (
    <div className="mb-space-lg flex flex-col gap-space-xs pt-space-xs">
      <div className="flex items-center gap-space-xs font-caption text-caption text-outline">
        <span>Extensions</span>
        <span>/</span>
        <span>Gestion des Risques Tiers (TPRM)</span>
        <span>/</span>
        <span className="font-semibold text-primary">Registre &amp; Due Diligences</span>
      </div>
      <div className="mt-space-xs flex flex-col justify-between gap-space-md lg:flex-row lg:items-center">
        <div className="flex max-w-4xl flex-col">
          <div className="flex items-center gap-space-sm">
            <span className="h-6 w-2.5 rounded-xs bg-primary-container" />
            <h1 className="font-headline-lg text-headline-lg tracking-tight text-on-surface">
              Gestion des Risques Tiers &amp; Prestataires Critiques (TPRM)
            </h1>
            <span className="rounded bg-surface-container-high px-space-xs py-0.5 font-caption text-caption font-semibold text-primary">
              BCEAO Art. 52 &amp; Circ. 04-2021
            </span>
          </div>
          <p className="mt-1 font-body-sm text-body-sm leading-relaxed text-on-surface-variant">
            Supervision prudentielle des prestataires de services essentiels (PSEE), due diligences LCB-FT/anti-corruption, clauses
            contractuelles et suivi continu conforme aux normes prudentielles UEMOA et standards internationaux.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-space-sm">
          <ToastButton
            className={BOUTON_SECONDAIRE}
            toast="Export du registre lancé"
            toastDescription="Registre des 214 tiers (format XLSX scellé) en cours de génération."
          >
            <Icon name="download" size="sm" className="text-outline" />
            <span>Exporter le registre</span>
          </ToastButton>
          <LancerReevaluation destinataire={destinataire} className={BOUTON_SECONDAIRE} />
          <ToastButton
            className="flex h-9 items-center gap-space-xs rounded bg-primary-container px-space-md font-label-sm text-label-sm text-on-primary shadow-xs transition-colors hover:bg-primary"
            toast="Nouveau tiers"
            toastDescription="Le formulaire d'entrée en relation (onboarding tiers) sera disponible prochainement."
            toastTone="info"
          >
            <Icon name="add" size="md" />
            <span>+ Nouveau tiers ou sous-traitant</span>
          </ToastButton>
        </div>
      </div>
    </div>
  );
}

/** Quatre indicateurs du registre. */
export function KpisRegistreTiers({ kpis }: { kpis: KpisTiers }) {
  const valeur = (n: number, texte: string, ton: string, tonTexte = "text-on-surface-variant") => (
    <div className="mt-1 flex items-baseline gap-space-xs">
      <span className={`font-headline-xl text-headline-xl font-bold tabular ${ton}`}>{n}</span>
      <span className={`font-body-sm text-body-sm ${tonTexte}`}>{texte}</span>
    </div>
  );
  const pictogramme = (icone: string, ton: string) => (
    <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${ton}`}>
      <Icon name={icone} size="lg" />
    </div>
  );
  const PIED = "mt-space-md flex items-center justify-between pt-space-xs text-body-sm";
  return (
    <div className="mb-space-lg grid grid-cols-1 gap-space-md md:grid-cols-2 lg:grid-cols-4">
      <div className={CARTE}>
        <div className="flex items-start justify-between">
          <div className="flex flex-col">
            <span className={`${LIBELLE_KPI} text-outline`}>Tiers Actifs Supervisés</span>
            {valeur(kpis.actifs, "tiers sous contrat", "text-primary")}
          </div>
          {pictogramme("corporate_fare", "bg-surface-container text-primary")}
        </div>
        <div className={PIED}>
          <div className="flex items-center gap-1 font-label-sm text-on-surface">
            <span className="font-semibold text-primary tabular">{kpis.psee}</span>
            <span className="font-caption text-caption text-on-surface-variant">PSEE / Services Critiques</span>
          </div>
          <span className="flex items-center gap-0.5 rounded bg-secondary-container px-1.5 py-0.5 font-caption text-caption font-semibold text-on-secondary-container">
            <Icon name="trending_up" size="2xs" />+{kpis.nouveauxAnnee} cette année
          </span>
        </div>
      </div>
      <div className={CARTE}>
        <div className="flex items-start justify-between">
          <div className="flex flex-col">
            <span className={`${LIBELLE_KPI} text-outline`}>Exposition Risque Élevé</span>
            {valeur(kpis.risqueEleve, "tiers sous vigilance", "text-tertiary-container")}
          </div>
          {pictogramme("warning", "bg-tertiary-fixed text-on-tertiary-fixed")}
        </div>
        <div className={PIED}>
          <span className="font-caption text-caption text-on-surface-variant">{kpis.sousPlanAttenuation} sous plan d&apos;atténuation obligatoire</span>
          <span className="rounded bg-tertiary-fixed-dim px-1.5 py-0.5 font-caption text-caption font-semibold text-on-tertiary-fixed">Surveillance</span>
        </div>
      </div>
      <div className={CARTE}>
        <div className="flex items-start justify-between">
          <div className="flex flex-col">
            <span className={`${LIBELLE_KPI} text-outline`}>Due Diligences en Cours</span>
            {valeur(kpis.dueDiligencesEnCours, "dossiers actifs", "text-on-surface")}
          </div>
          {pictogramme("fact_check", "bg-surface-container text-secondary")}
        </div>
        <div className={PIED}>
          <div className="flex items-center gap-1.5 font-caption text-caption text-on-surface-variant">
            <span>{kpis.annuelles} annuelles</span>
            <span className="text-outline-variant">•</span>
            <span>{kpis.initiales} initiales</span>
          </div>
          <span className="font-caption text-caption text-outline">
            Délai moyen&nbsp;: <strong className="text-on-surface tabular">{kpis.delaiMoyenJours} j</strong>
          </span>
        </div>
      </div>
      <div className={`${CARTE_BASE} bg-error-container/40`}>
        <div className="flex items-start justify-between">
          <div className="flex flex-col">
            <span className={`${LIBELLE_KPI} text-on-error-container`}>Revues en Retard Échues</span>
            {valeur(kpis.revuesEchues, "dossiers non-conformes", "text-error", "text-on-error-container")}
          </div>
          {pictogramme("error_outline", "bg-error text-on-error")}
        </div>
        <div className={PIED}>
          <span className="font-caption text-caption font-semibold text-on-error-container">Violation BCEAO Art. 52</span>
          <ToastButton
            className="flex items-center gap-0.5 font-label-sm text-label-sm font-semibold text-error hover:underline"
            toast={`${kpis.revuesEchues} relances envoyées`}
            toastDescription="Les tiers en retard de revue ont été relancés avec copie au RCCI."
          >
            <span>Relancer ({kpis.revuesEchues})</span>
            <Icon name="arrow_forward" size="xs" />
          </ToastButton>
        </div>
      </div>
    </div>
  );
}

/** Encadré de rappel réglementaire sous le registre. */
export function RappelReglementaire({ rappel }: { rappel: RegistreTiers["rappel"] }) {
  return (
    <div className="flex items-start gap-space-sm rounded-xl bg-surface-container-low p-space-md shadow-xs">
      <Icon name="policy" size="xl" className="mt-0.5 shrink-0 text-secondary" />
      <div className="flex flex-col text-body-sm">
        <div className="flex items-center gap-space-xs font-label-sm text-label-sm font-semibold text-primary">
          <span>{rappel.titre}</span>
        </div>
        <p className="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">{rappel.texte}</p>
      </div>
    </div>
  );
}

/** Pied de page de certification du registre. */
export function CertificationRegistre({ certification: c }: { certification: RegistreTiers["certification"] }) {
  return (
    <div className="mt-space-2xl flex flex-col items-center justify-between gap-space-xs border-t border-surface-container pt-space-md font-caption text-caption text-outline md:flex-row">
      <div className="flex items-center gap-2">
        <Icon name="verified_user" size="sm" className="text-secondary" />
        <span>{c.texte}</span>
      </div>
      <div className="flex items-center gap-space-md">
        <span>
          Horodatage d&apos;audit&nbsp;: <strong className="tabular">{c.horodatage}</strong>
        </span>
        <span>•</span>
        <span className="font-mono text-tiny">HASH&nbsp;: {c.hash}</span>
        <span>•</span>
        <span className="font-semibold text-primary">Instance&nbsp;: {c.instance}</span>
      </div>
    </div>
  );
}
