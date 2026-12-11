import Link from "next/link";
import { ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { SuiviRecommandations } from "@/types/audits";
import { getT } from "@/i18n/serveur";

const pourcent = (v: number) => `${v.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %`;

/** Fil d'Ariane, titre et actions du suivi des recommandations. */
export async function EnTeteRecommandations() {
  const t = await getT();
  return (
    <div className="flex flex-col gap-space-sm">
      <nav aria-label={t("Fil d'Ariane")} className="flex items-center gap-space-xs font-caption text-caption text-on-surface-variant uppercase tracking-wider">
        <Link href="/accueil" className="hover:text-primary transition-colors">
          GRC
        </Link>
        <span className="text-outline-variant">›</span>
        <Link href="/audits/missions" className="hover:text-primary transition-colors">
          {t("Conformité & Audits")}
        </Link>
        <span className="text-outline-variant">›</span>
        <span aria-current="page" className="text-primary font-semibold">
          {t("Suivi des Recommandations & Accès Tiers")}
        </span>
      </nav>
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md pt-1">
        <div className="space-y-1">
          <h1 className="font-headline-lg text-headline-lg text-primary font-bold tracking-tight">{t("Tableau de Bord & Suivi des Recommandations d'Audit")}</h1>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-4xl">
            {t("Pilotage continu des plans d'action issus des missions d'audit interne, des inspections de la Commission Bancaire et des auditeurs externes légaux.")}
          </p>
        </div>
        <div className="flex items-center gap-space-sm shrink-0">
          <ToastButton
            toast={t("Rapport d'avancement généré")}
            toastDescription={t("Le rapport CODIR / CA (PDF) est disponible dans Rapports.")}
            className="flex items-center gap-2 h-9 px-space-md rounded bg-surface-container-lowest text-on-surface hover:bg-surface-container transition-colors font-label-sm text-label-sm font-semibold shadow-xs"
          >
            <span className="material-symbols-outlined text-icon-md text-outline">picture_as_pdf</span>
            <span>{t("Rapport d'avancement CODIR / CA (PDF)")}</span>
          </ToastButton>
          <ToastButton
            toast={t("Recommandation ad-hoc créée")}
            toastDescription={t("Brouillon REC-2025-08 ajouté à la colonne « À Lancer ».")}
            className="flex items-center gap-2 h-9 px-space-md rounded bg-primary-container text-on-primary hover:bg-primary transition-colors font-label-sm text-label-sm font-semibold shadow-xs"
          >
            <span className="material-symbols-outlined text-icon-md">add_circle</span>
            <span>{t("+ Nouvelle recommandation ad-hoc")}</span>
          </ToastButton>
        </div>
      </div>
    </div>
  );
}

const CARTE = "bg-surface-container-lowest p-space-xl rounded shadow-xs flex flex-col justify-between";
const ETIQUETTE = "font-caption text-caption uppercase tracking-wider font-semibold";

/** Quatre indicateurs de synthèse. */
export async function KpisRecommandations({ kpis }: { kpis: SuiviRecommandations["kpis"] }) {
  const t = await getT();
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-xl">
      <div className={CARTE}>
        <div className="flex items-center justify-between text-on-surface-variant">
          <span className={ETIQUETTE}>{t("Total Recommandations")}</span>
          <span className="material-symbols-outlined text-icon-lg text-outline">playlist_add_check</span>
        </div>
        <div className="mt-space-sm flex items-baseline gap-2">
          <span className="font-headline-xl text-headline-xl font-bold text-primary tabular">{kpis.total}</span>
          <span className="font-caption text-caption text-on-surface-variant">{t("sur {missionsActives} missions actives", { missionsActives: kpis.missionsActives })}</span>
        </div>
        <div className="mt-space-sm pt-space-xs text-on-surface-variant font-body-sm text-body-sm flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-secondary" />
          <span>{t("100 % enregistrées sous registre BCEAO")}</span>
        </div>
      </div>
      <div className={CARTE}>
        <div className="flex items-center justify-between text-on-surface-variant">
          <span className={ETIQUETTE}>{t("Taux de Réalisation Global")}</span>
          <span className="material-symbols-outlined text-icon-lg text-secondary">trending_up</span>
        </div>
        <div className="mt-space-sm flex items-baseline gap-2">
          <span className="font-headline-xl text-headline-xl font-bold text-secondary tabular">{pourcent(kpis.tauxRealisation)}</span>
          <span className="font-caption text-caption text-on-surface-variant">{t("{realisees} clôturées ou à vérifier", { realisees: kpis.realisees })}</span>
        </div>
        <div className="mt-space-sm w-full bg-surface-container rounded-full h-1.5 overflow-hidden">
          <div className="bg-secondary h-1.5 rounded-full" style={{ width: `${kpis.tauxRealisation}%` }} />
        </div>
      </div>
      <div className="bg-error-container text-on-error-container p-space-xl rounded shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="font-caption text-caption uppercase tracking-wider font-bold text-error">{t("Recommandations en Retard")}</span>
          <span className="material-symbols-outlined text-icon-xl text-error">error</span>
        </div>
        <div className="mt-space-sm flex items-baseline gap-2">
          <span className="font-headline-xl text-headline-xl font-bold text-error tabular">{kpis.enRetard}</span>
          <span className="px-2 py-0.5 rounded bg-error text-on-error font-caption text-mini font-bold tracking-wide uppercase">{t("Dépassement")}</span>
        </div>
        <div className="mt-space-sm text-error font-label-sm text-label-sm font-semibold flex items-center gap-1">
          <span className="material-symbols-outlined text-icon-sm">warning</span>
          <span>{t("Risque de notification régulateur (Injonction J+{delaiInjonction})", { delaiInjonction: kpis.delaiInjonction })}</span>
        </div>
      </div>
      <div className={CARTE}>
        <div className="flex items-center justify-between text-on-surface-variant">
          <span className={ETIQUETTE}>{t("Accès Auditeurs Externes")}</span>
          <span className="material-symbols-outlined text-icon-lg text-primary-container">shield_person</span>
        </div>
        <div className="mt-space-sm flex items-baseline gap-2">
          <span className="font-headline-xl text-headline-xl font-bold text-primary tabular">{kpis.auditeursActifs}</span>
          <span className="font-caption text-caption text-on-surface-variant">{t("Auditeurs actifs en session")}</span>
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
          <span className="text-caption text-on-surface-variant ml-auto">{t("2FA FIDO2")}</span>
        </div>
      </div>
    </div>
  );
}

/** Bandeau de pied : traçabilité WORM et synchronisation régulateur. */
export async function PiedRecommandations({ pied }: { pied: SuiviRecommandations["pied"] }) {
  const t = await getT();
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between py-space-sm px-space-md bg-surface-container-low rounded text-on-surface-variant font-caption text-caption gap-2">
      <div className="flex items-center gap-2">
        <span className="material-symbols-outlined text-icon-sm text-primary">security</span>
        <span>{pied.mention}</span>
      </div>
      <div className="flex items-center gap-4">
        <span>{t("Dernière synchronisation COBAC/BCEAO : {synchronisation}", { synchronisation: pied.synchronisation })}</span>
        <span className="font-bold text-primary">{t("Statut Intégrité : {integrite}", { integrite: pied.integrite })}</span>
      </div>
    </div>
  );
}
