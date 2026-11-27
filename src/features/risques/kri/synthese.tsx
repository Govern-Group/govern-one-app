import Link from "next/link";
import { Badge } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { CategorieRisque } from "@/types/risques";
import type { StatutKri, TableauKri } from "@/types/risques-kri";
import { CARTE, CarteKpi, PIED_KPI, TITRE_CARTE, ValeurKpi } from "../vue-commune";
import { formatValeurKri, sensSeuil, STATUT_KRI } from "./commun";

/** Quatre indicateurs de synthèse du dispositif KRI. */
export function KpisKri({ synthese }: { synthese: TableauKri["synthese"] }) {
  const tolerance = synthese.total - synthese.alertes - synthese.vigilances - (synthese.nonMesures ?? 0);
  return (
    <div className="grid grid-cols-1 gap-space-xl md:grid-cols-2 xl:grid-cols-4">
      <CarteKpi
        titre="Indicateurs suivis"
        icone="monitoring"
        iconeClassName="bg-surface-container text-secondary"
        pied={
          <div className={PIED_KPI}>
            {synthese.automatiques} alimentés automatiquement • {synthese.total - synthese.automatiques} en saisie manuelle
          </div>
        }
      >
        <ValeurKpi>{synthese.total}</ValeurKpi>
        <span className="font-caption text-caption font-medium text-secondary">{tolerance} dans la tolérance</span>
      </CarteKpi>
      <CarteKpi
        titre="Limites franchies"
        icone="crisis_alert"
        iconeClassName="bg-error-container/60 text-error"
        pied={<div className={PIED_KPI}>Escalade automatique au propriétaire et au Comité des Risques</div>}
      >
        <ValeurKpi className="text-error">{synthese.alertes}</ValeurKpi>
        <span className="rounded bg-error px-2 py-0.5 text-mini leading-none font-bold text-on-error uppercase">Alerte</span>
      </CarteKpi>
      <CarteKpi
        titre="Zone de vigilance"
        icone="warning"
        iconeClassName="bg-warning-tint text-warning"
        pied={<div className={PIED_KPI}>Seuil de vigilance atteint, limite de tolérance non franchie</div>}
      >
        <ValeurKpi className="text-warning">{synthese.vigilances}</ValeurKpi>
        <span className="font-caption text-caption font-medium text-outline">sous surveillance renforcée</span>
      </CarteKpi>
      <CarteKpi
        titre="Collecte dans les délais"
        icone="schedule"
        iconeClassName="bg-secondary-container/50 text-primary-container"
        pied={
          <div className={cn(PIED_KPI, "flex items-center justify-between")}>
            <span>
              {synthese.aTemps} / {synthese.total} mesures à jour
            </span>
            <span className="font-semibold text-secondary">Cible 95 %</span>
          </div>
        }
      >
        <ValeurKpi>{synthese.tauxCollecte} %</ValeurKpi>
        <span className="font-caption text-caption font-medium text-outline">{synthese.total - synthese.aTemps} mesures en retard</span>
      </CarteKpi>
    </div>
  );
}

const STATUTS: StatutKri[] = ["alerte", "vigilance", "normal"];

/** Répartition des indicateurs par catégorie de risque et liste des limites franchies. */
export function SyntheseKri({ tableau, categories }: { tableau: TableauKri; categories: CategorieRisque[] }) {
  const alertes = tableau.kris.filter((k) => k.statut === "alerte");
  const lignes = categories
    .map((c) => {
      const liste = tableau.kris.filter((k) => k.categorie === c.id);
      return { ...c, total: liste.length, parStatut: STATUTS.map((s) => [s, liste.filter((k) => k.statut === s).length] as const) };
    })
    .filter((l) => l.total > 0);
  return (
    <div className="grid grid-cols-1 gap-space-xl xl:grid-cols-5">
      <section className={cn(CARTE, "xl:col-span-3")}>
        <div className="flex flex-wrap items-start justify-between gap-space-sm">
          <div>
            <h2 className={TITRE_CARTE}>Couverture par catégorie de risque</h2>
            <p className="mt-0.5 font-caption text-caption text-on-surface-variant">Statut des indicateurs à la dernière mesure, par famille du référentiel COSO ERM / Bâle.</p>
          </div>
          <div className="flex flex-wrap items-center gap-space-md font-caption text-caption text-on-surface-variant">
            {STATUTS.map((s) => (
              <span key={s} className="flex items-center gap-1.5">
                <span className={cn("h-2 w-2 rounded-full", STATUT_KRI[s].fond)} />
                {STATUT_KRI[s].libelle}
              </span>
            ))}
          </div>
        </div>
        <ul className="mt-space-lg space-y-space-md">
          {lignes.map((l) => (
            <li key={l.id} className="grid grid-cols-1 items-center gap-space-xs sm:grid-cols-12 sm:gap-space-md">
              <div className="flex items-center justify-between sm:col-span-4">
                <span className="truncate font-label-md text-label-md font-semibold text-on-surface">{l.libelle}</span>
                <span className="font-caption text-caption text-outline tabular sm:hidden">{l.total} KRI</span>
              </div>
              <div className="flex h-2.5 overflow-hidden rounded-full bg-surface-container-high sm:col-span-5">
                {l.parStatut.map(([s, n]) =>
                  n > 0 ? <div key={s} className={cn("h-full", STATUT_KRI[s].fond)} style={{ width: `${(n / l.total) * 100}%` }} title={`${n} ${STATUT_KRI[s].libelle}`} /> : null,
                )}
              </div>
              <div className="hidden items-center justify-end gap-space-sm font-caption text-caption tabular sm:col-span-3 sm:flex">
                {l.parStatut[0][1] > 0 && <span className="font-bold text-error">{l.parStatut[0][1]} en alerte</span>}
                <span className="text-outline">{l.total} KRI</span>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className={cn(CARTE, "flex flex-col xl:col-span-2")}>
        <div className="flex items-center justify-between gap-space-sm">
          <h2 className={TITRE_CARTE}>Limites de tolérance franchies</h2>
          <Badge tone="danger" size="sm">
            {alertes.length} alertes
          </Badge>
        </div>
        <ul className="mt-space-md flex-1 divide-y divide-outline-variant/30">
          {alertes.map((k) => (
            <li key={k.code} className="flex items-center justify-between gap-space-md py-space-sm first:pt-0 last:pb-0">
              <div className="min-w-0">
                <div className="flex items-center gap-space-xs">
                  <span className="font-mono font-label-sm text-label-sm font-semibold text-error">{k.code}</span>
                  <Link href={`/risques/${k.risqueId}`} className="font-caption text-caption text-outline hover:text-primary hover:underline">
                    {k.risqueReference ?? k.risqueId}
                  </Link>
                </div>
                <p className="truncate font-label-md text-label-md text-on-surface" title={k.libelle}>
                  {k.libelle}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <div className="font-label-md text-label-md font-bold text-error tabular">{formatValeurKri(k.valeur, k.unite)}</div>
                <div className="font-caption text-caption text-outline tabular">
                  Limite {sensSeuil(k)} {formatValeurKri(k.seuilAlerte, k.unite)}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
