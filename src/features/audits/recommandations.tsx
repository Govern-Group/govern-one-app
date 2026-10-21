import Link from "next/link";
import { ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { SuiviRecommandations } from "@/types/audits";

const pourcent = (v: number) => `${v.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %`;

/** Fil d'Ariane, titre et actions du suivi des recommandations. */
export function EnTeteRecommandations() {
  return (
    <div className="flex flex-col gap-space-sm">
      <nav aria-label="Fil d'Ariane" className="flex items-center gap-space-xs font-caption text-caption text-on-surface-variant uppercase tracking-wider">
        <Link href="/accueil" className="hover:text-primary transition-colors">
          GRC
        </Link>
        <span className="text-outline-variant">›</span>
        <Link href="/audits/missions" className="hover:text-primary transition-colors">
          Conformité &amp; Audits
        </Link>
        <span className="text-outline-variant">›</span>
        <span aria-current="page" className="text-primary font-semibold">
          Suivi des Recommandations &amp; Accès Tiers
        </span>
      </nav>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md pt-1">
        <div className="space-y-1">
          <h1 className="font-headline-lg text-headline-lg text-primary font-bold tracking-tight">Tableau de Bord &amp; Suivi des Recommandations d&apos;Audit</h1>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-4xl">
            Pilotage continu des plans d&apos;action issus des missions d&apos;audit interne, des inspections de la Commission Bancaire et des auditeurs externes légaux.
          </p>
        </div>
        <div className="flex items-center gap-space-sm shrink-0">
          <ToastButton
            toast="Rapport d'avancement généré"
            toastDescription="Le rapport CODIR / CA (PDF) est disponible dans Rapports."
            className="flex items-center gap-2 h-9 px-space-md rounded bg-surface-container-lowest text-on-surface hover:bg-surface-container transition-colors font-label-sm text-label-sm font-semibold shadow-xs"
          >
            <span className="material-symbols-outlined text-icon-md text-outline">picture_as_pdf</span>
            <span>Rapport d&apos;avancement CODIR / CA (PDF)</span>
          </ToastButton>
          <ToastButton
            toast="Recommandation ad-hoc créée"
            toastDescription="Brouillon REC-2025-08 ajouté à la colonne « À Lancer »."
            className="flex items-center gap-2 h-9 px-space-md rounded bg-primary-container text-on-primary hover:bg-primary transition-colors font-label-sm text-label-sm font-semibold shadow-xs"
          >
            <span className="material-symbols-outlined text-icon-md">add_circle</span>
            <span>+ Nouvelle recommandation ad-hoc</span>
          </ToastButton>
        </div>
      </div>
    </div>
  );
}

const CARTE = "bg-surface-container-lowest p-space-lg rounded shadow-xs flex flex-col justify-between";
const ETIQUETTE = "font-caption text-caption uppercase tracking-wider font-semibold";

/** Quatre indicateurs de synthèse. */
export function KpisRecommandations({ kpis }: { kpis: SuiviRecommandations["kpis"] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-md">
      <div className={CARTE}>
        <div className="flex items-center justify-between text-on-surface-variant">
          <span className={ETIQUETTE}>Total Recommandations</span>
          <span className="material-symbols-outlined text-icon-lg text-outline">playlist_add_check</span>
        </div>
        <div className="mt-space-sm flex items-baseline gap-2">
          <span className="font-headline-xl text-headline-xl font-bold text-primary tabular">{kpis.total}</span>
          <span className="font-caption text-caption text-on-surface-variant">sur {kpis.missionsActives} missions actives</span>
        </div>
        <div className="mt-space-sm pt-space-xs text-on-surface-variant font-body-sm text-body-sm flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-secondary" />
          <span>100&nbsp;% enregistrées sous registre BCEAO</span>
        </div>
      </div>
      <div className={CARTE}>
        <div className="flex items-center justify-between text-on-surface-variant">
          <span className={ETIQUETTE}>Taux de Réalisation Global</span>
          <span className="material-symbols-outlined text-icon-lg text-secondary">trending_up</span>
        </div>
        <div className="mt-space-sm flex items-baseline gap-2">
          <span className="font-headline-xl text-headline-xl font-bold text-secondary tabular">{pourcent(kpis.tauxRealisation)}</span>
          <span className="font-caption text-caption text-on-surface-variant">{kpis.realisees} clôturées ou à vérifier</span>
        </div>
        <div className="mt-space-sm w-full bg-surface-container rounded-full h-1.5 overflow-hidden">
          <div className="bg-secondary h-1.5 rounded-full" style={{ width: `${kpis.tauxRealisation}%` }} />
        </div>
      </div>
      <div className="bg-error-container text-on-error-container p-space-lg rounded shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="font-caption text-caption uppercase tracking-wider font-bold text-error">Recommandations en Retard</span>
          <span className="material-symbols-outlined text-icon-xl text-error">error</span>
        </div>
        <div className="mt-space-sm flex items-baseline gap-2">
          <span className="font-headline-xl text-headline-xl font-bold text-error tabular">{kpis.enRetard}</span>
          <span className="px-2 py-0.5 rounded bg-error text-on-error font-caption text-mini font-bold tracking-wide uppercase">Dépassement</span>
        </div>
        <div className="mt-space-sm text-error font-label-sm text-label-sm font-semibold flex items-center gap-1">
          <span className="material-symbols-outlined text-icon-sm">warning</span>
          <span>Risque de notification régulateur (Injonction J+{kpis.delaiInjonction})</span>
        </div>
      </div>
      <div className={CARTE}>
        <div className="flex items-center justify-between text-on-surface-variant">
          <span className={ETIQUETTE}>Accès Auditeurs Externes</span>
          <span className="material-symbols-outlined text-icon-lg text-primary-container">shield_person</span>
        </div>
        <div className="mt-space-sm flex items-baseline gap-2">
          <span className="font-headline-xl text-headline-xl font-bold text-primary tabular">{kpis.auditeursActifs}</span>
          <span className="font-caption text-caption text-on-surface-variant">Auditeurs actifs en session</span>
        </div>
        <div className="mt-space-sm text-on-surface-variant font-body-sm text-body-sm flex items-center gap-2">
          {kpis.cabinets.map((c, i) => (
            <span
              key={c}
              className={cn(
                "px-1.5 py-0.5 rounded font-caption text-caption font-semibold",
                i === 0 ? "bg-secondary-fixed text-on-secondary-fixed" : "bg-surface-container-high text-on-surface-variant",
              )}
            >
              {c}
            </span>
          ))}
          <span className="text-caption text-on-surface-variant ml-auto">2FA FIDO2</span>
        </div>
      </div>
    </div>
  );
}

/** Bandeau de pied : traçabilité WORM et synchronisation régulateur. */
export function PiedRecommandations({ pied }: { pied: SuiviRecommandations["pied"] }) {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between py-space-sm px-space-md bg-surface-container-low rounded text-on-surface-variant font-caption text-caption gap-2">
      <div className="flex items-center gap-2">
        <span className="material-symbols-outlined text-icon-sm text-primary">security</span>
        <span>{pied.mention}</span>
      </div>
      <div className="flex items-center gap-4">
        <span>Dernière synchronisation COBAC/BCEAO&nbsp;: {pied.synchronisation}</span>
        <span className="font-bold text-primary">Statut Intégrité&nbsp;: {pied.integrite}</span>
      </div>
    </div>
  );
}
