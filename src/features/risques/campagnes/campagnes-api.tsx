"use client";

import Link from "next/link";
import { startTransition, useActionState, useState, type FormEvent } from "react";
import { Badge, type BadgeTone, Button, Field, Input, Modal, Select, Textarea, useToast } from "@/components/ui";
import type { CampagneReelle, CampagnesReelles, ElementRevue } from "@/lib/api/risques-campagnes-reelles";
import { cn } from "@/lib/cn";
import { CARTE, TITRE_CARTE } from "../vue-commune";
import { changerEtatCampagne, preparerCampagne, reaffecterElement, reconfirmerElement, type EtatCampagne } from "./actions-campagne";

const STATUT: Record<string, { libelle: string; ton: BadgeTone }> = {
  draft: { libelle: "Brouillon", ton: "muted" },
  active: { libelle: "En cours", ton: "primary-soft" },
  launched: { libelle: "En cours", ton: "primary-soft" },
  closed: { libelle: "Close", ton: "success" },
  cancelled: { libelle: "Annulée", ton: "danger-soft" },
};

const STATUT_ELEMENT: Record<string, { libelle: string; ton: BadgeTone }> = {
  pending: { libelle: "À revoir", ton: "warning" },
  open: { libelle: "À revoir", ton: "warning" },
  reconfirmed: { libelle: "Reconfirmé", ton: "success" },
  reassessed: { libelle: "Recoté", ton: "success" },
  "not-reviewed": { libelle: "Non revu", ton: "danger-soft" },
  unowned: { libelle: "Sans propriétaire", ton: "danger-soft" },
};

const BOUTON =
  "flex h-8 items-center gap-1.5 rounded bg-surface-container px-3 font-label-sm text-label-sm font-semibold text-primary-container transition-colors hover:bg-secondary-container/50 disabled:opacity-50";

function Erreur({ etat }: { etat: EtatCampagne }) {
  return etat.erreur ? (
    <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
      {etat.erreur}
    </p>
  ) : null;
}

/** Action serveur sans réinitialisation du formulaire, avec toast au succès et à l'échec (sans formulaire visible). */
function useOperation(action: (e: EtatCampagne, f: FormData) => Promise<EtatCampagne>, titre: string, options: { apres?: () => void; toastEchec?: boolean } = {}) {
  const toast = useToast();
  const [etat, agir, enCours] = useActionState<EtatCampagne, FormData>(async (precedent, form) => {
    const suivant = await action(precedent, form);
    if (suivant.ok) {
      options.apres?.();
      toast({ title: titre, description: suivant.ok, tone: "success" });
    } else if (options.toastEchec) toast({ title: "Opération refusée", description: suivant.erreur, tone: "danger" });
    return suivant;
  }, {});
  const soumettre = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    startTransition(() => agir(form));
  };
  return { etat, soumettre, enCours };
}

/** Bouton « Préparer une campagne » et sa modale (`POST /risk-campaigns`). */
export function PreparerCampagne({ donnees, className }: { donnees: CampagnesReelles; className: string }) {
  const [ouvert, setOuvert] = useState(false);
  const { etat, soumettre, enCours } = useOperation(preparerCampagne, "Campagne préparée", { apres: () => setOuvert(false) });
  const o = donnees.options;
  return (
    <>
      <button type="button" className={className} onClick={() => setOuvert(true)}>
        <span className="material-symbols-outlined text-icon-md">event</span>
        <span>Préparer une campagne</span>
      </button>
      <Modal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title="Préparer une campagne de revue"
        description="La campagne est créée en Brouillon. À son lancement, chaque risque non clos du périmètre devient un élément à revoir par son propriétaire."
        footer={
          <>
            <Button variant="ghost" type="button" onClick={() => setOuvert(false)}>
              Annuler
            </Button>
            <Button icon="event" type="submit" form="form-campagne" disabled={enCours}>
              {enCours ? "Préparation…" : "Préparer"}
            </Button>
          </>
        }
      >
        <form id="form-campagne" key={etat.envoi ?? 0} onSubmit={soumettre} className="flex flex-col gap-space-md">
          <Field label="Nom" required htmlFor="camp-nom">
            <Input id="camp-nom" name="name" required minLength={3} placeholder="Revue trimestrielle T4 2026" className="w-full" />
          </Field>
          <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
            <Field label="Début" required htmlFor="camp-debut">
              <Input id="camp-debut" name="startDate" type="date" required min={donnees.aujourdHui} defaultValue={donnees.aujourdHui} className="w-full" />
            </Field>
            <Field label="Fin" required htmlFor="camp-fin" hint="90 jours au plus après le début.">
              <Input id="camp-fin" name="endDate" type="date" required min={donnees.aujourdHui} className="w-full" />
            </Field>
          </div>
          <fieldset className="flex flex-col gap-space-xs">
            <legend className="mb-1 font-label-md text-label-md font-semibold text-on-surface">Entités</legend>
            {o.entites.map((e, k) => (
              <label key={e.id} className="flex items-center gap-space-sm text-body-sm text-on-surface">
                <input type="checkbox" name="entityIds" value={e.id} defaultChecked={k === 0} /> {e.libelle}
              </label>
            ))}
          </fieldset>
          <fieldset className="flex flex-col gap-space-xs">
            <legend className="mb-1 font-label-md text-label-md font-semibold text-on-surface">Catégories (facultatif : toutes par défaut)</legend>
            <div className="grid grid-cols-1 gap-x-space-md gap-y-1 sm:grid-cols-2">
              {o.categories.map((c) => (
                <label key={c.id} className="flex items-center gap-space-sm text-body-sm text-on-surface">
                  <input type="checkbox" name="categoryCodes" value={c.id} /> {c.libelle}
                </label>
              ))}
            </div>
          </fieldset>
          <Erreur etat={etat} />
        </form>
      </Modal>
    </>
  );
}

/** Campagnes de revue de l'API : en cours et Brouillon d'abord, puis historique. */
export function CampagnesApi({ donnees }: { donnees: CampagnesReelles }) {
  const ordre = (c: CampagneReelle) => ({ active: 0, launched: 0, draft: 1, closed: 2, cancelled: 3 })[c.statut] ?? 4;
  const campagnes = [...donnees.campagnes].sort((a, b) => ordre(a) - ordre(b));
  if (!campagnes.length) {
    return (
      <section className={cn(CARTE, "text-center")}>
        <span className="material-symbols-outlined text-icon-xl text-outline">event_busy</span>
        <h2 className={cn(TITRE_CARTE, "mt-space-sm")}>Aucune campagne de revue</h2>
        <p className="mt-1 text-body-sm text-on-surface-variant">Préparez une campagne : chaque propriétaire reconfirmera ou recotera ses risques avant la date de fin.</p>
      </section>
    );
  }
  return (
    <div className="flex flex-col gap-space-xl">
      {campagnes.map((c) => (
        <Campagne key={c.id} c={c} donnees={donnees} />
      ))}
    </div>
  );
}

function Campagne({ c, donnees }: { c: CampagneReelle; donnees: CampagnesReelles }) {
  const s = STATUT[c.statut] ?? { libelle: c.statut, ton: "neutral" as BadgeTone };
  const ouverte = c.statut !== "closed" && c.statut !== "cancelled";
  const enCours = c.statut === "active" || c.statut === "launched";
  const revus = c.revus ?? c.elements.filter((e) => e.statut === "reconfirmed" || e.statut === "reassessed").length;
  const total = c.total ?? c.elements.length;
  const taux = c.completion ?? (total ? Math.round((revus / total) * 100) : 0);
  return (
    <section className={CARTE}>
      <div className="flex flex-col justify-between gap-space-md sm:flex-row sm:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-space-sm">
            <h2 className={TITRE_CARTE}>{c.nom}</h2>
            <Badge tone={s.ton} size="sm">
              {s.libelle}
            </Badge>
          </div>
          <p className="mt-1 text-caption text-on-surface-variant">
            Du <span className="tabular">{c.debut}</span> au <span className="tabular">{c.fin}</span> • {c.entites.join(", ") || "—"}
            {c.categories.length > 0 && ` • ${c.categories.join(", ")}`}
          </p>
          {c.empreinte && <p className="mt-1 font-mono text-mini text-outline">Instantané de la cartographie : {c.empreinte.slice(0, 16)}…</p>}
        </div>
        {ouverte && (
          <div className="flex flex-wrap gap-2">
            {c.statut === "draft" && <Operation c={c} operation="lancer" />}
            {enCours && <Operation c={c} operation="clore" />}
            <Operation c={c} operation="annuler" />
          </div>
        )}
      </div>
      {c.statut !== "draft" && (
        <div className="mt-space-md">
          <div className="flex items-center justify-between font-label-sm text-label-sm">
            <span className="font-semibold text-on-surface">Complétion</span>
            <span className="font-mono font-bold text-primary-container tabular">
              {taux} % • {revus}/{total} revus
            </span>
          </div>
          <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-surface-container-highest">
            <div className="h-full rounded-full bg-primary-container" style={{ width: `${taux}%` }} />
          </div>
        </div>
      )}
      {c.elements.length > 0 && (
        <ul className="mt-space-md divide-y divide-outline-variant/30">
          {c.elements.map((e) => (
            <Element key={e.id} e={e} c={c} donnees={donnees} ouverte={enCours} />
          ))}
        </ul>
      )}
    </section>
  );
}

function Element({ e, c, donnees, ouverte }: { e: ElementRevue; c: CampagneReelle; donnees: CampagnesReelles; ouverte: boolean }) {
  const s = STATUT_ELEMENT[e.statut] ?? { libelle: e.statut, ton: "neutral" as BadgeTone };
  const aRevoir = e.statut === "pending" || e.statut === "open" || e.statut === "unowned";
  return (
    <li className="flex flex-col justify-between gap-2 py-space-sm sm:flex-row sm:items-center">
      <div className="min-w-0">
        <Link href={`/risques/${e.riskId}`} className="font-label-md text-label-md font-semibold text-on-surface hover:text-primary hover:underline">
          {e.risque}
        </Link>
        <p className="text-caption text-on-surface-variant">
          {e.proprietaire}
          {e.revuLe && ` • revu le ${e.revuLe}`}
          {e.commentaire && ` • « ${e.commentaire} »`}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Badge tone={s.ton} size="sm">
          {s.libelle}
        </Badge>
        {ouverte && aRevoir && e.proprietaireId && e.proprietaireId === donnees.moi && <Reconfirmation e={e} c={c} />}
        {ouverte && aRevoir && !e.proprietaireId && <Reaffectation e={e} c={c} responsables={donnees.options.responsables} />}
      </div>
    </li>
  );
}

const OPERATION = {
  lancer: { libelle: "Lancer", icone: "rocket_launch", titre: "Campagne lancée", variante: "primary" },
  clore: { libelle: "Clore", icone: "task_alt", titre: "Campagne close", variante: "primary" },
  annuler: { libelle: "Annuler la campagne", icone: "cancel", titre: "Campagne annulée", variante: "ghost" },
} as const;

function Operation({ c, operation }: { c: CampagneReelle; operation: keyof typeof OPERATION }) {
  const o = OPERATION[operation];
  const { soumettre, enCours } = useOperation(changerEtatCampagne, o.titre, { toastEchec: true });
  return (
    <form onSubmit={soumettre}>
      <input type="hidden" name="campagneId" value={c.id} />
      <input type="hidden" name="operation" value={operation} />
      <Button type="submit" size="sm" variant={o.variante} icon={o.icone} disabled={enCours}>
        {enCours ? "…" : o.libelle}
      </Button>
    </form>
  );
}

function Reconfirmation({ e, c }: { e: ElementRevue; c: CampagneReelle }) {
  const [ouvert, setOuvert] = useState(false);
  const { etat, soumettre, enCours } = useOperation(reconfirmerElement, "Cotation reconfirmée", { apres: () => setOuvert(false) });
  return (
    <>
      <button type="button" className={BOUTON} onClick={() => setOuvert(true)}>
        <span className="material-symbols-outlined text-icon-sm">verified</span>
        <span>Reconfirmer</span>
      </button>
      <Modal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title="Reconfirmer la cotation"
        description={`${e.risque} : la cotation validée reste en vigueur pour cette campagne. Pour la modifier, révisez plutôt la cotation depuis la fiche du risque.`}
        footer={
          <>
            <Button variant="ghost" type="button" onClick={() => setOuvert(false)}>
              Retour
            </Button>
            <Button icon="verified" type="submit" form={`form-reconf-${e.id}`} disabled={enCours}>
              {enCours ? "…" : "Reconfirmer"}
            </Button>
          </>
        }
      >
        <form id={`form-reconf-${e.id}`} onSubmit={soumettre} className="flex flex-col gap-space-md">
          <input type="hidden" name="campagneId" value={c.id} />
          <input type="hidden" name="itemId" value={e.id} />
          <Field label="Commentaire" htmlFor={`reconf-${e.id}`} hint="Facultatif.">
            <Textarea id={`reconf-${e.id}`} name="comment" rows={2} placeholder="Contrôles inchangés, pas d’incident sur la période…" />
          </Field>
          <Erreur etat={etat} />
        </form>
      </Modal>
    </>
  );
}

function Reaffectation({ e, c, responsables }: { e: ElementRevue; c: CampagneReelle; responsables: { id: string; nom: string }[] }) {
  const [ouvert, setOuvert] = useState(false);
  const { etat, soumettre, enCours } = useOperation(reaffecterElement, "Élément réaffecté", { apres: () => setOuvert(false) });
  return (
    <>
      <button type="button" className={BOUTON} onClick={() => setOuvert(true)}>
        <span className="material-symbols-outlined text-icon-sm">person_add</span>
        <span>Réaffecter</span>
      </button>
      <Modal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title="Réaffecter l’élément de revue"
        description={e.risque}
        footer={
          <>
            <Button variant="ghost" type="button" onClick={() => setOuvert(false)}>
              Retour
            </Button>
            <Button icon="person_add" type="submit" form={`form-reaff-${e.id}`} disabled={enCours}>
              {enCours ? "…" : "Réaffecter"}
            </Button>
          </>
        }
      >
        <form id={`form-reaff-${e.id}`} onSubmit={soumettre} className="flex flex-col gap-space-md">
          <input type="hidden" name="campagneId" value={c.id} />
          <input type="hidden" name="itemId" value={e.id} />
          <Field label="Nouveau propriétaire" required htmlFor={`reaff-${e.id}`}>
            <Select id={`reaff-${e.id}`} name="ownerId" required defaultValue="" options={[{ value: "", label: "Choisir…" }, ...responsables.map((r) => ({ value: r.id, label: r.nom }))]} />
          </Field>
          <Field label="Motif" required htmlFor={`reaff-motif-${e.id}`}>
            <Textarea id={`reaff-motif-${e.id}`} name="reason" rows={2} required />
          </Field>
          <Erreur etat={etat} />
        </form>
      </Modal>
    </>
  );
}
