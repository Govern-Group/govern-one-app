import Link from "next/link";
import { RiskChip } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatMillionsFcfa, formatNombre } from "@/lib/format";
import type { PortefeuillePlans, StatutPlan, StrategieTraitement } from "@/types/risques-plans";
import { CARTE, CarteKpi, PIED_KPI, TITRE_CARTE, ValeurKpi } from "../vue-commune";
import { STATUT_PLAN, STRATEGIE } from "./commun";

/** Indicateurs de synthèse des plans de traitement. */
export function KpisPlans({ synthese, reel = false }: { synthese: PortefeuillePlans["synthese"]; /** Données de l’API : libellés sans budget ni seuils des maquettes. */ reel?: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-space-xl md:grid-cols-2 xl:grid-cols-4">
      <CarteKpi titre="Plans actifs" icone="assignment" iconeClassName="bg-surface-container text-secondary" pied={<div className={PIED_KPI}>{synthese.actions} actions de traitement rattachées</div>}>
        <ValeurKpi>{synthese.total}</ValeurKpi>
        <span className="font-caption text-caption font-medium text-secondary">{reel ? "plans Brouillon et actifs" : "risques critiques, élevés et modérés hauts"}</span>
      </CarteKpi>
      <CarteKpi
        titre="Urgences & plans à définir"
        icone="emergency"
        iconeClassName="bg-error-container/60 text-error"
        pied={<div className={PIED_KPI}>{synthese.aDefinir > 1 ? `${synthese.aDefinir} risques orphelins sans plan validé` : `${synthese.aDefinir} risque orphelin sans plan validé`}</div>}
      >
        <ValeurKpi className="text-error">{synthese.urgences + synthese.aDefinir}</ValeurKpi>
        <span className="rounded bg-error px-2 py-0.5 text-mini leading-none font-bold text-on-error uppercase">Suivi CODIR</span>
      </CarteKpi>
      <CarteKpi
        titre="Plans en retard"
        icone="schedule"
        iconeClassName="bg-warning-tint text-warning"
        pied={<div className={PIED_KPI}>{reel ? "Relances automatiques à J-7, J et escalade à J+7" : "Relance automatique des responsables à J+3"}</div>}
      >
        <ValeurKpi className="text-warning">{synthese.retards}</ValeurKpi>
        <span className="font-caption text-caption font-medium text-outline">échéances dépassées</span>
      </CarteKpi>
      <CarteKpi
        titre="Avancement moyen"
        icone="donut_large"
        iconeClassName="bg-secondary-container/50 text-primary-container"
        pied={
          <div className={cn(PIED_KPI, "flex items-center justify-between")}>
            <span>{reel ? "Actions rattachées" : "Budget alloué"}</span>
            <span className="font-semibold text-secondary tabular">{reel ? synthese.actions : formatMillionsFcfa(synthese.budget)}</span>
          </div>
        }
      >
        <ValeurKpi>{synthese.avancementMoyen} %</ValeurKpi>
        <span className="font-caption text-caption font-medium text-outline">pondéré par plan</span>
      </CarteKpi>
    </div>
  );
}

const STATUTS: StatutPlan[] = ["urgence", "a-definir", "retard", "en-cours"];
const STRATEGIES: StrategieTraitement[] = ["reduire", "transferer", "eviter"];

/** Répartition par stratégie et statut, et prochaines échéances. */
export function AnalysePlans({ portefeuille }: { portefeuille: PortefeuillePlans }) {
  const { plans } = portefeuille;
  const date = (fr: string) => fr.split("/").reverse().join("-");
  const prochaines = portefeuille.reel
    ? plans
        .filter((p) => p.echeance)
        .sort((a, b) => date(a.echeance).localeCompare(date(b.echeance)))
        .slice(0, 6)
    : plans
        .filter((p) => p.echeance === "15/04/2025" || p.echeance === "30/04/2025")
        .sort((a, b) => a.echeance.localeCompare(b.echeance) || a.avancement - b.avancement)
        .slice(0, 6);
  return (
    <div className="grid grid-cols-1 gap-space-xl xl:grid-cols-5">
      <section className={cn(CARTE, "xl:col-span-3")}>
        <h2 className={TITRE_CARTE}>Stratégies de traitement</h2>
        <p className="mt-0.5 font-caption text-caption text-on-surface-variant">Répartition des plans actifs par réponse au risque (COSO ERM) et par statut d&apos;exécution.</p>
        <div className="mt-space-lg grid grid-cols-1 gap-space-md md:grid-cols-3">
          {STRATEGIES.map((s) => {
            const liste = plans.filter((p) => p.strategie === s);
            return (
              <div key={s} className="rounded-lg border border-outline-variant/40 p-space-md">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-space-xs font-label-md text-label-md font-semibold text-on-surface">
                    <span className="material-symbols-outlined text-icon-md text-secondary">{STRATEGIE[s].icone}</span>
                    {STRATEGIE[s].libelle}
                  </span>
                  <span className="font-headline-sm text-headline-sm font-bold text-primary tabular">{liste.length}</span>
                </div>
                <p className="mt-space-xs min-h-8 font-caption text-caption text-outline">{STRATEGIE[s].description}</p>
                <div className="mt-space-sm flex h-2 overflow-hidden rounded-full bg-surface-container-high">
                  {STATUTS.map((st) => {
                    const n = liste.filter((p) => p.statut === st).length;
                    return n ? (
                      <div key={st} className={cn("h-full", STATUT_PLAN[st].barre)} style={{ width: `${(n / Math.max(liste.length, 1)) * 100}%` }} title={`${n} ${STATUT_PLAN[st].libelle}`} />
                    ) : null;
                  })}
                </div>
                {!portefeuille.reel && <div className="mt-space-xs font-caption text-caption text-outline tabular">{formatMillionsFcfa(liste.reduce((t, p) => t + p.budget, 0))}</div>}
              </div>
            );
          })}
        </div>
        <div className="mt-space-md flex flex-wrap items-center gap-space-md font-caption text-caption text-on-surface-variant">
          {STATUTS.map((st) => (
            <span key={st} className="flex items-center gap-1.5">
              <span className={cn("h-2 w-2 rounded-full", STATUT_PLAN[st].point)} />
              {STATUT_PLAN[st].libelle} <span className="tabular">({plans.filter((p) => p.statut === st).length})</span>
            </span>
          ))}
        </div>
      </section>
      <section className={cn(CARTE, "xl:col-span-2")}>
        <h2 className={TITRE_CARTE}>{portefeuille.reel ? "Prochaines échéances" : "Échéances d’avril 2025"}</h2>
        <ul className="mt-space-md divide-y divide-outline-variant/30">
          {prochaines.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-space-md py-space-sm first:pt-0 last:pb-0">
              <div className="min-w-0">
                <div className="flex items-center gap-space-xs">
                  <Link href={`/risques/${p.risqueId}`} className="font-mono font-label-sm text-label-sm font-semibold text-primary hover:underline">
                    {p.id}
                  </Link>
                  <RiskChip niveau={p.niveau} score={p.score} size="sm" />
                </div>
                <p className="truncate font-label-md text-label-md text-on-surface" title={p.risqueLibelle}>
                  {p.risqueLibelle}
                </p>
              </div>
              <div className="w-24 shrink-0 text-right">
                <div className="font-label-sm text-label-sm font-semibold text-on-surface tabular">{p.echeance}</div>
                <div className={cn("font-caption text-caption tabular", p.avancement < 50 ? "text-error" : "text-secondary")}>{formatNombre(p.avancement)} % réalisé</div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
