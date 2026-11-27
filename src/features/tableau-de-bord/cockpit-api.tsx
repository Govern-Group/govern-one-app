"use client";

import Link from "next/link";
import { startTransition, useActionState, useState, type FormEvent } from "react";
import { Badge, type BadgeTone, Button, Field, Icon, Input, KpiCard, Modal, Select, useToast } from "@/components/ui";
import type { CockpitReel, IndicateurPilotage } from "@/lib/api/tableau-de-bord-reel";
import { cn } from "@/lib/cn";
import { definirIndicateur, mesurerIndicateurs, type EtatCockpit } from "./actions-cockpit";

const CARTE = "rounded-xl bg-surface-container-lowest p-space-xl shadow-xs";
const PASTILLE = "rounded px-2 py-0.5 text-tiny font-bold tracking-wider uppercase";
const LIEN = "flex items-center gap-1 text-body-sm font-semibold text-primary hover:underline";

function pied(gauche: string, pastille: string, ton: string) {
  return (
    <div className="flex items-center justify-between gap-2 text-body-sm">
      <span className="text-mini text-on-surface-variant">{gauche}</span>
      <span className={cn(PASTILLE, ton)}>{pastille}</span>
    </div>
  );
}

const ALERTE = "bg-error-container text-on-error-container";
const OK = "bg-secondary-fixed text-on-secondary-fixed-variant";
const NEUTRE = "bg-surface-container-high text-on-surface-variant";

/** Quatre indicateurs de l’accueil, calculés sur les modules de l’Édition. */
export function KpisCockpitApi({ kpis }: { kpis: CockpitReel["kpis"] }) {
  const { risques: r, actions: a, preuves: p, indicateurs: i } = kpis;
  return (
    <section className="grid grid-cols-1 gap-space-xl md:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        label="Risques critiques résiduels"
        icon="crisis_alert"
        iconClassName={r.critiquesResiduels ? "text-error" : "text-secondary"}
        value={r.critiquesResiduels}
        valueClassName={r.critiquesResiduels ? "text-error" : "text-primary"}
        suffix={<span className="text-body-sm font-medium text-on-surface-variant">sur {r.total} au registre</span>}
      >
        {pied(`${r.critiquesInherents} critique(s) en inhérent`, r.nonEvalues ? `${r.nonEvalues} à évaluer` : "Registre évalué", r.nonEvalues ? NEUTRE : OK)}
      </KpiCard>
      <KpiCard
        label="Actions en retard"
        icon="pending_actions"
        iconClassName={a.enRetard ? "text-error" : "text-secondary"}
        value={a.enRetard}
        valueClassName={a.enRetard ? "text-error" : "text-on-surface"}
        suffix={<span className="text-body-sm font-medium text-on-surface-variant">sur {a.actives} à ma charge</span>}
      >
        {pied(`${a.imminentes} échéance(s) sous 7 jours`, a.aValider ? `${a.aValider} visa(s) en attente` : "Aucun visa en attente", a.aValider ? NEUTRE : OK)}
      </KpiCard>
      <KpiCard label="Preuves" icon="folder_supervised" value={p.total} suffix={<span className="text-body-sm font-medium text-on-surface-variant">pièces au coffre</span>}>
        {pied(`${p.aQualifier} à qualifier • ${p.sansLien} sans lien`, p.aRenouveler ? `${p.aRenouveler} à renouveler` : "Validités à jour", p.aRenouveler ? ALERTE : OK)}
      </KpiCard>
      <KpiCard
        label="Indicateurs hors seuil"
        icon="monitoring"
        iconClassName={i.horsSeuil ? "text-error" : "text-secondary"}
        value={i.horsSeuil}
        valueClassName={i.horsSeuil ? "text-error" : "text-primary-container"}
        suffix={<span className="text-body-sm font-medium text-on-surface-variant">sur {i.definis} suivi(s)</span>}
      >
        {pied("Mesure quotidienne automatique", i.definis ? (i.horsSeuil ? "Seuil rouge franchi" : "Dans les seuils") : "Aucun indicateur", i.horsSeuil ? ALERTE : i.definis ? OK : NEUTRE)}
      </KpiCard>
    </section>
  );
}

const STATUT: Record<IndicateurPilotage["statut"], { libelle: string; ton: BadgeTone }> = {
  vert: { libelle: "Dans le seuil", ton: "success" },
  orange: { libelle: "Vigilance", ton: "warning" },
  rouge: { libelle: "Hors seuil", ton: "danger" },
  inconnu: { libelle: "Non mesuré", ton: "muted" },
};

const TENDANCE = { hausse: "trending_up", baisse: "trending_down", stable: "trending_flat" } as const;

function Erreur({ etat }: { etat: EtatCockpit }) {
  return etat.erreur ? (
    <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
      {etat.erreur}
    </p>
  ) : null;
}

/** Indicateurs de pilotage (`/dashboard`) : dernière mesure, statut, tendance ; définition et mesure immédiate. */
export function IndicateursPilotage({ cockpit }: { cockpit: CockpitReel }) {
  const toast = useToast();
  const [etatMesure, mesurer, mesureEnCours] = useActionState<EtatCockpit, FormData>(async (precedent) => {
    const suivant = await mesurerIndicateurs(precedent);
    toast(suivant.ok ? { title: "Indicateurs mesurés", description: suivant.ok, tone: "success" } : { title: "Mesure refusée", description: suivant.erreur, tone: "danger" });
    return suivant;
  }, {});
  return (
    <section className={CARTE}>
      <div className="mb-space-md flex flex-col justify-between gap-space-sm sm:flex-row sm:items-center">
        <div className="flex items-center gap-space-sm">
          <Icon name="monitoring" size="xl" className="text-primary-container" />
          <div>
            <h2 className="text-headline-sm text-primary">Indicateurs de pilotage</h2>
            <p className="text-caption text-on-surface-variant">Mesurés chaque jour sur votre périmètre ; les seuils et formules sont versionnés.</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-space-sm">
          {cockpit.indicateurs.length > 0 && (
            <form action={mesurer}>
              <Button type="submit" size="sm" variant="secondary" icon="refresh" disabled={mesureEnCours}>
                {mesureEnCours ? "Mesure…" : "Mesurer maintenant"}
              </Button>
            </form>
          )}
          <DefinirIndicateur catalogue={cockpit.catalogue} />
        </div>
      </div>
      {etatMesure.erreur && <Erreur etat={etatMesure} />}
      {cockpit.indicateurs.length === 0 ? (
        <div className="rounded-lg bg-surface-container-low p-space-lg text-center">
          <p className="text-body-sm font-medium text-on-surface">Aucun indicateur défini.</p>
          <p className="mt-1 text-caption text-on-surface-variant">Choisissez une mesure du catalogue (actions en retard, risques élevés, preuves expirées…) et fixez ses seuils vert et rouge.</p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-space-sm sm:grid-cols-2">
          {cockpit.indicateurs.map((k) => (
            <li key={k.cle} className="flex flex-col gap-1 rounded-xl bg-surface-container-low p-space-md">
              <div className="flex items-start justify-between gap-2">
                <span className="text-body-sm font-semibold text-on-surface">{k.libelle}</span>
                <Badge tone={STATUT[k.statut].ton}>{STATUT[k.statut].libelle}</Badge>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-headline-md font-bold text-primary tabular">{k.valeur}</span>
                {k.tendance && <Icon name={TENDANCE[k.tendance]} size="sm" className="text-on-surface-variant" />}
              </div>
              <p className="text-mini text-on-surface-variant">
                {k.sens === "down" ? "Plus bas est meilleur" : k.sens === "up" ? "Plus haut est meilleur" : ""}
                {k.seuils && ` • ${k.seuils}`}
                {k.mesureLe && ` • mesuré le ${k.mesureLe}`}
                {k.perimee && " • mesure périmée"}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function DefinirIndicateur({ catalogue }: { catalogue: CockpitReel["catalogue"] }) {
  const toast = useToast();
  const [ouvert, setOuvert] = useState(false);
  const [metric, setMetric] = useState(catalogue[0]?.metric ?? "");
  const [sens, setSens] = useState<"up" | "down">("down");
  const choix = catalogue.find((c) => c.metric === metric);
  const [etat, agir, enCours] = useActionState<EtatCockpit, FormData>(async (precedent, form) => {
    const suivant = await definirIndicateur(precedent, form);
    if (suivant.ok) {
      setOuvert(false);
      toast({ title: "Indicateur défini", description: suivant.ok, tone: "success" });
    }
    return suivant;
  }, {});
  const soumettre = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    startTransition(() => agir(form));
  };
  const unite = choix?.unite === "%" ? "%" : "nombre";
  return (
    <>
      <Button type="button" size="sm" icon="add_chart" onClick={() => setOuvert(true)} disabled={!catalogue.length}>
        Définir un indicateur
      </Button>
      <Modal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title="Définir un indicateur"
        description="Une mesure du catalogue, un sens de lecture et deux seuils. L’indicateur est mesuré aussitôt, puis chaque jour."
        footer={
          <>
            <Button variant="ghost" type="button" onClick={() => setOuvert(false)}>
              Annuler
            </Button>
            <Button type="submit" form="form-indicateur" icon="add_chart" disabled={enCours}>
              {enCours ? "Définition…" : "Définir"}
            </Button>
          </>
        }
      >
        <form id="form-indicateur" key={etat.envoi ?? 0} onSubmit={soumettre} className="flex flex-col gap-space-md">
          <Field label="Mesure" required htmlFor="ind-mesure">
            <Select
              id="ind-mesure"
              name="metric"
              value={metric}
              onChange={(e) => {
                setMetric(e.target.value);
                setSens(e.target.value.endsWith("effective-rate") ? "up" : "down");
              }}
              options={catalogue.map((c) => ({ value: c.metric, label: `${c.libelle} (${c.unite === "count" ? "nombre" : c.unite})` }))}
            />
          </Field>
          <Field label="Libellé" required htmlFor="ind-libelle">
            <Input id="ind-libelle" name="label" required minLength={3} defaultValue={choix?.libelle} key={metric} className="w-full" />
          </Field>
          {choix?.params.includes("minScore") && (
            <Field label="Score résiduel minimal" required htmlFor="ind-score" hint="Un risque compte à partir de ce score (probabilité × impact).">
              <Input id="ind-score" name="minScore" type="number" min={1} max={25} defaultValue={15} required className="w-full" />
            </Field>
          )}
          <Field label="Sens de lecture" htmlFor="ind-sens">
            <Select
              id="ind-sens"
              name="direction"
              value={sens}
              onChange={(e) => setSens(e.target.value === "up" ? "up" : "down")}
              options={[
                { value: "down", label: "Plus bas est meilleur" },
                { value: "up", label: "Plus haut est meilleur" },
              ]}
            />
          </Field>
          <div className="grid grid-cols-2 gap-space-md">
            <Field label={`Seuil vert (${unite})`} required htmlFor="ind-vert" hint={sens === "down" ? "Vert jusqu’à cette valeur." : "Vert à partir de cette valeur."}>
              <Input id="ind-vert" name="green" type="number" step="any" required defaultValue={sens === "down" ? 0 : 90} key={`v-${sens}`} className="w-full" />
            </Field>
            <Field label={`Seuil rouge (${unite})`} required htmlFor="ind-rouge" hint={sens === "down" ? "Rouge à partir de cette valeur." : "Rouge en dessous de cette valeur."}>
              <Input id="ind-rouge" name="red" type="number" step="any" required defaultValue={sens === "down" ? 5 : 70} key={`r-${sens}`} className="w-full" />
            </Field>
          </div>
          <Erreur etat={etat} />
        </form>
      </Modal>
    </>
  );
}

/** Packs réglementaires du catalogue : disponibles et activés (le détail est dans « Packs réglementaires »). */
export function PacksCockpit({ packs }: { packs: CockpitReel["packs"] }) {
  const actifs = packs.filter((p) => p.actif).length;
  return (
    <section className={CARTE}>
      <div className="mb-space-md flex items-center justify-between gap-space-sm">
        <div className="flex items-center gap-space-sm">
          <Icon name="menu_book" size="xl" className="text-primary-container" />
          <h2 className="text-headline-sm text-primary">Packs réglementaires</h2>
        </div>
        <span className="font-mono text-caption text-on-surface-variant">
          {actifs} activé(s) / {packs.length}
        </span>
      </div>
      {packs.length === 0 ? (
        <p className="text-body-sm text-on-surface-variant">Aucun pack disponible pour votre organisation.</p>
      ) : (
        <ul className="space-y-space-sm">
          {packs.map((p) => (
            <li key={p.cle} className="flex items-start justify-between gap-2 rounded-lg bg-surface-container-low p-space-sm">
              <div className="min-w-0">
                <p className="text-body-sm font-semibold text-on-surface">{p.titre}</p>
                <p className="text-mini text-on-surface-variant">
                  <span className="font-mono">{p.cle}</span> • {p.juridiction}
                  {p.maturite === "beta" && " • bêta"}
                </p>
              </div>
              <Badge tone={p.actif ? "success" : "muted"}>{p.actif ? "Activé" : "Disponible"}</Badge>
            </li>
          ))}
        </ul>
      )}
      <Link href="/packs" className={cn(LIEN, "mt-space-md")}>
        <span>Ouvrir les packs</span>
        <Icon name="arrow_forward" size="sm" />
      </Link>
    </section>
  );
}
