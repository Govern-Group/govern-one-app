import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { KpisPolitiques } from "@/types/gouvernance";
import { getT } from "@/i18n/serveur";

function CarteKpi({ libelle, valeur, icone, iconeClasse, pied }: { libelle: string; valeur: ReactNode; icone: string; iconeClasse: string; pied: ReactNode }) {
  return (
    <div className="flex flex-col justify-between rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="flex items-start justify-between">
        <div className="flex flex-col">
          <span className="font-caption text-caption font-medium tracking-wider text-on-surface-variant uppercase">{libelle}</span>
          {valeur}
        </div>
        <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg bg-surface-container-low", iconeClasse)}>
          <span className="material-symbols-outlined text-icon-lg">{icone}</span>
        </div>
      </div>
      <div className="-mx-space-xl mt-space-md -mb-space-xl flex items-center justify-between rounded-b-xl bg-surface-container-low/60 px-space-xl pt-space-sm pb-space-sm">{pied}</div>
    </div>
  );
}

const VALEUR = "tabular font-headline-md text-headline-md font-semibold";

/** Indicateurs du référentiel des politiques. */
export async function KpisPolitiquesSection({ kpis, formatTaux }: { kpis: KpisPolitiques; formatTaux: string }) {
  const tr = await getT();
  const t = await getT();
  const conforme = kpis.attestation.taux >= kpis.attestation.seuil;
  return (
    <div className="grid grid-cols-1 gap-space-xl sm:grid-cols-2 lg:grid-cols-4">
      <CarteKpi
        libelle={t("Référentiel en vigueur")}
        valeur={<span className={cn(VALEUR, "mt-1 text-on-surface")}>{kpis.referentiel.valeur}</span>}
        icone="menu_book"
        iconeClasse="text-primary-container"
        pied={
          <>
            <span className="flex items-center gap-1 font-caption text-caption font-medium text-on-surface">
              <span className="h-2 w-2 rounded-full bg-secondary" />
              {kpis.referentiel.mention}
            </span>
            <span className="font-caption text-caption text-on-surface-variant">{tr("{enRevision} en révision", { enRevision: kpis.referentiel.enRevision })}</span>
          </>
        }
      />
      <CarteKpi
        libelle={t("Taux moyen d'attestation")}
        valeur={
          <div className="mt-1 flex items-baseline gap-space-xs">
            <span className={cn(VALEUR, "text-on-surface")}>{formatTaux} %</span>
            <span className="flex items-center font-caption text-caption font-medium text-secondary">
              <span className="material-symbols-outlined text-icon-xs">trending_up</span>+{kpis.attestation.variation}%
            </span>
          </div>
        }
        icone="assignment_turned_in"
        iconeClasse="text-secondary"
        pied={
          <>
            <span className="font-caption text-caption text-on-surface-variant">
              {tr("Seuil minimal prudentiel :")} <strong className="text-on-surface">{kpis.attestation.seuil} %</strong>
            </span>
            <span className={cn("rounded px-1.5 py-0.5 text-tiny font-semibold", conforme ? "bg-secondary-fixed text-on-secondary-fixed-variant" : "bg-error-container text-on-error-container")}>
              {conforme ? tr("Conforme") : tr("Sous le seuil")}
            </span>
          </>
        }
      />
      <CarteKpi
        libelle={t("Échéances < 60 jours")}
        valeur={<span className={cn(VALEUR, "mt-1 text-on-surface")}>{kpis.echeances.valeur} politiques</span>}
        icone="pending_actions"
        iconeClasse="text-risk-eleve-fg"
        pied={
          <>
            <span className="max-w-52.5 truncate font-caption text-caption text-on-surface-variant" title={kpis.echeances.detail}>
              {kpis.echeances.mention}
            </span>
            <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">arrow_forward</span>
          </>
        }
      />
      <CarteKpi
        libelle={t("Non-attestés en cours")}
        valeur={
          <div className="mt-1 flex items-baseline gap-space-xs">
            <span className={cn(VALEUR, "text-error")}>{kpis.nonAttestes.valeur}</span>
            <span className="font-caption text-caption text-on-surface-variant">collaborateurs</span>
          </div>
        }
        icone="notification_important"
        iconeClasse="text-error"
        pied={
          <>
            <span className="font-caption text-caption text-on-surface-variant">{tr("Relance automatique")}</span>
            <span className="font-caption text-caption font-semibold text-primary">{kpis.nonAttestes.relance}</span>
          </>
        }
      />
    </div>
  );
}
