import { Badge, ProgressBar } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { CampagneEnCours, StatutPhase } from "@/types/risques-campagnes";
import { CARTE, CarteKpi, PIED_KPI, TITRE_CARTE, ValeurKpi } from "../vue-commune";
import { Initiales } from "../filtres-vue";

/** Indicateurs de la campagne en cours. */
export function KpisCampagne({ donnees }: { donnees: CampagneEnCours }) {
  const { synthese, campagne } = donnees;
  return (
    <div className="grid grid-cols-1 gap-space-xl md:grid-cols-2 xl:grid-cols-4">
      <CarteKpi
        titre="Avancement de la campagne"
        icone="event_repeat"
        iconeClassName="bg-surface-container text-primary-container"
        pied={
          <div className={cn(PIED_KPI, "space-y-1.5")}>
            <ProgressBar value={campagne.taux} size="sm" barClassName="bg-secondary" label="Avancement de la campagne" />
            <span className="tabular">
              {synthese.validees} / {synthese.total} revues validées
            </span>
          </div>
        }
      >
        <ValeurKpi>{campagne.taux} %</ValeurKpi>
        <span className="font-caption text-caption font-medium text-outline">{campagne.libelle}</span>
      </CarteKpi>
      <CarteKpi
        titre="Revues à valider"
        icone="rule"
        iconeClassName="bg-warning-tint text-warning"
        pied={<div className={PIED_KPI}>Soumises par les propriétaires, en attente de la 2nde ligne</div>}
      >
        <ValeurKpi className="text-warning">{synthese.soumises}</ValeurKpi>
        <span className="font-caption text-caption font-medium text-outline">revues en validation</span>
      </CarteKpi>
      <CarteKpi
        titre="Tendances en hausse"
        icone="trending_up"
        iconeClassName="bg-error-container/60 text-error"
        pied={
          <div className={cn(PIED_KPI, "flex items-center justify-between")}>
            <span>{synthese.total - synthese.aggraves - synthese.ameliores} stables</span>
            <span className="font-semibold text-secondary">{synthese.ameliores} en baisse</span>
          </div>
        }
      >
        <ValeurKpi className="text-error">{synthese.aggraves}</ValeurKpi>
        <span className="font-caption text-caption font-medium text-outline">risques signalés par les propriétaires</span>
      </CarteKpi>
      <CarteKpi
        titre="Clôture de la campagne"
        icone="flag"
        iconeClassName="bg-secondary-container/50 text-primary-container"
        pied={<div className={PIED_KPI}>Comité des Risques le 27/03/2025</div>}
      >
        <ValeurKpi>{donnees.echeance.slice(0, 5)}</ValeurKpi>
        <span className="rounded bg-primary-container px-2 py-0.5 text-mini leading-none font-bold text-on-primary uppercase">J-{donnees.joursRestants}</span>
      </CarteKpi>
    </div>
  );
}

const PHASE: Record<StatutPhase, { pastille: string; icone: string; texte: string; trait: string }> = {
  terminee: { pastille: "bg-secondary text-on-secondary", icone: "check", texte: "text-on-surface", trait: "bg-secondary" },
  "en-cours": { pastille: "bg-primary-container text-on-primary ring-4 ring-primary-container/20", icone: "more_horiz", texte: "text-primary", trait: "bg-outline-variant" },
  "a-venir": { pastille: "border border-outline-variant bg-surface-container-lowest text-outline", icone: "schedule", texte: "text-on-surface-variant", trait: "bg-outline-variant" },
};

/** Frise des phases de la campagne. */
export function PhasesCampagne({ donnees }: { donnees: CampagneEnCours }) {
  return (
    <section className={CARTE}>
      <div className="flex flex-wrap items-start justify-between gap-space-sm">
        <div>
          <h2 className={TITRE_CARTE}>
            {donnees.campagne.libelle} <span className="font-mono font-label-sm text-label-sm font-normal text-outline">{donnees.campagne.id}</span>
          </h2>
          <p className="mt-0.5 font-caption text-caption text-on-surface-variant tabular">
            Période {donnees.campagne.periode} • {donnees.campagne.risques} risques du registre dans le périmètre
          </p>
        </div>
        <Badge tone="info" icon="sync" size="sm">
          Revue de 2nde ligne en cours
        </Badge>
      </div>
      <ol className="mt-space-lg grid grid-cols-1 gap-space-md md:grid-cols-5 md:gap-0">
        {donnees.phases.map((p, i) => {
          const s = PHASE[p.statut];
          return (
            <li key={p.libelle} className="relative flex gap-space-sm md:flex-col md:pr-space-md">
              {i < donnees.phases.length - 1 && <span className={cn("absolute top-4 left-8 hidden h-0.5 w-full md:block", s.trait)} aria-hidden="true" />}
              <span className={cn("relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full", s.pastille)}>
                <span className="material-symbols-outlined text-icon-sm">{s.icone}</span>
              </span>
              <div className="min-w-0">
                <div className={cn("font-label-md text-label-md font-semibold", s.texte)}>{p.libelle}</div>
                <div className="font-caption text-caption text-outline tabular">{p.debut === p.fin ? p.debut : `${p.debut.slice(0, 5)} → ${p.fin.slice(0, 5)}`}</div>
                <p className="mt-0.5 font-caption text-caption text-on-surface-variant">{p.description}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Ligne({ libelle, sousTitre, total, validees, avatar }: { libelle: string; sousTitre?: string; total: number; validees: number; avatar?: string }) {
  const taux = total ? Math.round((validees / total) * 100) : 0;
  return (
    <li className="flex items-center gap-space-sm">
      {avatar && <Initiales initiales={avatar} />}
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-space-sm">
          <span className="truncate font-label-sm text-label-sm font-semibold text-on-surface">
            {libelle} {sousTitre && <span className="font-normal text-outline">• {sousTitre}</span>}
          </span>
          <span className="shrink-0 font-caption text-caption text-on-surface-variant tabular">
            {validees}/{total} • <span className={cn("font-semibold", taux === 100 ? "text-secondary" : "text-warning")}>{taux} %</span>
          </span>
        </div>
        <ProgressBar value={taux} size="xs" barClassName={taux === 100 ? "bg-secondary" : "bg-warning"} className="mt-1" label={`Avancement ${libelle}`} />
      </div>
    </li>
  );
}

/** Avancement par propriétaire et par entité, et historique des campagnes. */
export function AvancementCampagne({ donnees }: { donnees: CampagneEnCours }) {
  return (
    <div className="grid grid-cols-1 gap-space-xl lg:grid-cols-2 xl:grid-cols-3">
      <section className={CARTE}>
        <h2 className={TITRE_CARTE}>Par propriétaire</h2>
        <ul className="mt-space-md space-y-space-md">
          {donnees.parProprietaire.map((l) => (
            <Ligne key={l.proprietaire.utilisateurId} libelle={l.proprietaire.nom} sousTitre={l.proprietaire.role} total={l.total} validees={l.validees} avatar={l.proprietaire.initiales} />
          ))}
        </ul>
      </section>
      <section className={CARTE}>
        <h2 className={TITRE_CARTE}>Par entité</h2>
        <p className="mt-0.5 font-caption text-caption text-on-surface-variant">Un risque peut couvrir plusieurs entités du Groupe.</p>
        <ul className="mt-space-md space-y-space-md">
          {donnees.parEntite.map((l) => (
            <Ligne key={l.id} libelle={l.libelle} total={l.total} validees={l.validees} />
          ))}
        </ul>
      </section>
      <section className={cn(CARTE, "lg:col-span-2 xl:col-span-1")}>
        <h2 className={TITRE_CARTE}>Campagnes précédentes</h2>
        <ul className="mt-space-md divide-y divide-outline-variant/30">
          {donnees.historique.map((c) => (
            <li key={c.id} className="py-space-sm first:pt-0 last:pb-0">
              <div className="flex items-center justify-between gap-space-sm">
                <span className="font-label-md text-label-md font-semibold text-on-surface">{c.libelle}</span>
                <Badge tone="success" icon="lock" size="xs">
                  Clôturée
                </Badge>
              </div>
              <div className="mt-0.5 font-caption text-caption text-outline tabular">
                {c.risques} risques • {c.taux} % revus • {c.reevaluations} réévaluations
              </div>
              <div className="font-caption text-caption text-on-surface-variant">Validée en {c.validation}</div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
