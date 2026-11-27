import { ProgressBar } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatMillionsFcfa, formatNombre } from "@/lib/format";
import type { RegistreIncidents } from "@/types/risques-incidents";
import { CARTE, CarteKpi, PIED_KPI, TITRE_CARTE, ValeurKpi } from "../vue-commune";

/** Indicateurs de synthèse de la base incidents. */
export function KpisIncidents({ synthese }: { synthese: RegistreIncidents["synthese"] }) {
  const tauxRecuperation = synthese.perteBrute ? Math.round((synthese.recuperation / synthese.perteBrute) * 100) : 0;
  const consommation = synthese.appetenceAnnuelle ? Math.round((synthese.perteNette / synthese.appetenceAnnuelle) * 100) : 0;
  return (
    <div className="grid grid-cols-1 gap-space-xl md:grid-cols-2 xl:grid-cols-4">
      <CarteKpi
        titre="Incidents déclarés"
        icone="report"
        iconeClassName="bg-surface-container text-secondary"
        pied={
          <div className={PIED_KPI}>
            {synthese.ouverts} ouverts • détection moyenne en {formatNombre(synthese.delaiDetectionMoyen)} jours
          </div>
        }
      >
        <ValeurKpi>{synthese.total}</ValeurKpi>
        <span className="rounded bg-error px-2 py-0.5 text-mini leading-none font-bold text-on-error uppercase">{synthese.majeurs} majeurs</span>
      </CarteKpi>
      <CarteKpi
        titre="Pertes brutes cumulées"
        icone="payments"
        iconeClassName="bg-error-container/60 text-error"
        pied={<div className={PIED_KPI}>{synthese.declaresRegulateur} incidents déclarés aux autorités de supervision</div>}
      >
        <ValeurKpi className="text-error">{formatNombre(synthese.perteBrute)}</ValeurKpi>
        <span className="font-caption text-caption font-medium text-outline">M FCFA</span>
      </CarteKpi>
      <CarteKpi
        titre="Récupérations"
        icone="savings"
        iconeClassName="bg-secondary-container/50 text-primary-container"
        pied={<div className={PIED_KPI}>Assurances, rappels de fonds et pénalités contractuelles</div>}
      >
        <ValeurKpi>{formatNombre(synthese.recuperation)}</ValeurKpi>
        <span className="font-caption text-caption font-semibold text-secondary">{tauxRecuperation} % des pertes brutes</span>
      </CarteKpi>
      <CarteKpi
        titre="Pertes nettes / appétence"
        icone="speed"
        iconeClassName="bg-surface-container text-primary-container"
        pied={
          <div className={cn(PIED_KPI, "space-y-1.5")}>
            <ProgressBar value={consommation} size="sm" barClassName={consommation >= 80 ? "bg-error" : consommation >= 50 ? "bg-warning" : "bg-secondary"} label="Consommation de l'appétence" />
            <div className="flex justify-between">
              <span>Enveloppe {formatMillionsFcfa(synthese.appetenceAnnuelle)}</span>
              <span className="font-semibold text-secondary">{consommation} %</span>
            </div>
          </div>
        }
      >
        <ValeurKpi>{formatNombre(synthese.perteNette)}</ValeurKpi>
        <span className="font-caption text-caption font-medium text-outline">M FCFA nets</span>
      </CarteKpi>
    </div>
  );
}

/** Pertes nettes par catégorie Bâle et évolution mensuelle. */
export function AnalysePertes({ registre }: { registre: RegistreIncidents }) {
  const parCategorie = registre.categories
    .map((c) => {
      const liste = registre.incidents.filter((i) => i.categorie === c.id);
      return { ...c, nombre: liste.length, brute: liste.reduce((t, i) => t + i.perteBrute, 0), nette: liste.reduce((t, i) => t + i.perteNette, 0) };
    })
    .sort((a, b) => b.nette - a.nette);
  const maxCategorie = Math.max(...parCategorie.map((c) => c.brute), 1);
  const maxMois = Math.max(...registre.mois.map((m) => m.perteNette), 1);
  return (
    <div className="grid grid-cols-1 gap-space-xl xl:grid-cols-5">
      <section className={cn(CARTE, "xl:col-span-3")}>
        <div className="flex flex-wrap items-start justify-between gap-space-sm">
          <div>
            <h2 className={TITRE_CARTE}>Pertes par catégorie d&apos;événement</h2>
            <p className="mt-0.5 font-caption text-caption text-on-surface-variant">Montants cumulés de la base, en millions de FCFA.</p>
          </div>
          <div className="flex items-center gap-space-md font-caption text-caption text-on-surface-variant">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-error" /> Perte nette
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-error/25" /> Récupérée
            </span>
          </div>
        </div>
        <ul className="mt-space-lg space-y-space-md">
          {parCategorie.map((c) => (
            <li key={c.id} className="grid grid-cols-1 items-center gap-space-xs sm:grid-cols-12 sm:gap-space-md">
              <div className="flex min-w-0 items-center gap-space-sm sm:col-span-6">
                <span className="material-symbols-outlined text-icon-md text-outline">{c.icone}</span>
                <span className="truncate font-label-md text-label-md font-semibold text-on-surface" title={c.libelle}>
                  {c.libelle}
                </span>
                <span className="shrink-0 font-caption text-caption text-outline tabular">({c.nombre})</span>
              </div>
              <div className="flex h-2.5 overflow-hidden rounded-full bg-surface-container-high sm:col-span-4">
                <div className="h-full bg-error" style={{ width: `${(c.nette / maxCategorie) * 100}%` }} />
                <div className="h-full bg-error/25" style={{ width: `${((c.brute - c.nette) / maxCategorie) * 100}%` }} />
              </div>
              <div className="text-right font-label-sm text-label-sm font-semibold text-on-surface tabular sm:col-span-2">{formatNombre(c.nette)}</div>
            </li>
          ))}
        </ul>
      </section>
      <section className={cn(CARTE, "flex flex-col xl:col-span-2")}>
        <h2 className={TITRE_CARTE}>Évolution mensuelle</h2>
        <p className="mt-0.5 font-caption text-caption text-on-surface-variant">Nombre d&apos;incidents et pertes nettes par mois de survenance.</p>
        <div className="mt-space-lg flex flex-1 items-end justify-around gap-space-lg border-b border-outline-variant/50">
          {registre.mois.map((m) => (
            <div key={m.libelle} className="flex h-40 w-16 flex-col items-center justify-end gap-space-xs">
              <span className="font-label-sm text-label-sm font-bold text-primary tabular">{formatNombre(m.perteNette)}</span>
              <div className="w-full rounded-t-md bg-primary-container" style={{ height: `${Math.max(4, (m.perteNette / maxMois) * 80)}%` }} />
            </div>
          ))}
        </div>
        <div className="mt-space-xs flex justify-around gap-space-lg">
          {registre.mois.map((m) => (
            <div key={m.libelle} className="w-16 text-center">
              <div className="font-caption text-caption whitespace-nowrap text-on-surface-variant">{m.libelle.split(" ")[0]}</div>
              <div className="font-caption text-caption text-outline tabular">{m.nombre} incid.</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
