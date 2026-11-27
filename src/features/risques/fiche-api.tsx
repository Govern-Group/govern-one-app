"use client";

import type { ReactNode } from "react";
import { Badge, Button, Field, Input, Select, Textarea } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { ComplementsFiche } from "@/lib/api/risques-fiche-reelle";
import { BOUTON_OPERATION, Motif, Operation, PETIT_BOUTON_OPERATION } from "./operation";
import { changerStatut, deciderCotation, ecarterSignal, lierObligation, modifierRisque, retirerLien } from "./actions-fiche";

const BOUTON = BOUTON_OPERATION;
const PETIT_BOUTON = PETIT_BOUTON_OPERATION;

const STATUTS: { value: string; label: string }[] = [
  { value: "identified", label: "Identifié — à coter" },
  { value: "assessed", label: "Évalué" },
  { value: "treating", label: "En traitement" },
  { value: "review", label: "À réexaminer" },
  { value: "closed", label: "Clos" },
  { value: "draft", label: "Brouillon" },
];

/** Boutons d’en-tête : modifier la description, changer le statut. */
export function ActionsEnTeteRisque({ c }: { c: ComplementsFiche }) {
  const v = c.valeurs;
  return (
    <>
      <Operation
        titre={`Modifier ${c.reference}`}
        description="Chaque modification crée une nouvelle version du risque, tracée dans l’historique. La cotation se fait à part."
        action={modifierRisque}
        caches={{ riskId: c.riskId, ...Object.fromEntries(Object.entries(v).map(([k, x]) => [`avant-${k}`, x])) }}
        envoi="Enregistrer"
        iconeEnvoi="save"
        toast="Risque modifié"
        declencheur={(ouvrir) => (
          <button type="button" className={BOUTON} onClick={ouvrir} disabled={!c.peut.ecrire} title={c.peut.ecrire ? undefined : "Droit risks.write requis."}>
            <span className="material-symbols-outlined text-icon-md text-secondary">edit</span>
            <span>Modifier</span>
          </button>
        )}
      >
        <Field label="Intitulé" required htmlFor="mr-titre" hint="5 à 200 caractères.">
          <Input id="mr-titre" name="title" defaultValue={v.title} required minLength={5} maxLength={200} className="w-full" />
        </Field>
        <Field label="Cause" required htmlFor="mr-cause" hint="10 caractères au moins.">
          <Textarea id="mr-cause" name="cause" defaultValue={v.cause} required minLength={10} />
        </Field>
        <Field label="Événement" required htmlFor="mr-evenement" hint="10 caractères au moins.">
          <Textarea id="mr-evenement" name="event" defaultValue={v.event} required minLength={10} />
        </Field>
        <Field label="Conséquence" required htmlFor="mr-consequence" hint="10 caractères au moins.">
          <Textarea id="mr-consequence" name="consequence" defaultValue={v.consequence} required minLength={10} />
        </Field>
        <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
          <Field label="Catégorie" htmlFor="mr-categorie">
            <Select id="mr-categorie" name="categoryCode" defaultValue={v.categoryCode} options={c.options.categories} className="w-full" />
          </Field>
          <Field label="Processus" htmlFor="mr-processus">
            <Select id="mr-processus" name="processId" defaultValue={v.processId} options={c.options.processus} className="w-full" />
          </Field>
        </div>
        <Field label="Propriétaire" htmlFor="mr-proprietaire" hint="Utilisateur actif ayant accès aux risques de l’entité.">
          <Select id="mr-proprietaire" name="ownerId" defaultValue={v.ownerId} options={c.options.proprietaires} className="w-full" />
        </Field>
      </Operation>

      <Operation
        titre="Changer le statut"
        description={`Statut actuel : ${c.statutLibelle}. Les transitions possibles sont fixées par la plateforme ; un changement refusé est expliqué.`}
        action={changerStatut}
        caches={{ riskId: c.riskId, statutActuel: c.statut }}
        envoi="Appliquer"
        iconeEnvoi="sync_alt"
        toast="Statut modifié"
        declencheur={(ouvrir) => (
          <button type="button" className={BOUTON} onClick={ouvrir} disabled={!c.peut.ecrire && !c.peut.valider}>
            <span className="material-symbols-outlined text-icon-md text-secondary">sync_alt</span>
            <span>Statut</span>
          </button>
        )}
      >
        <Field label="Nouveau statut" required htmlFor="ms-statut">
          <Select id="ms-statut" name="status" required defaultValue="" options={[{ value: "", label: "Choisir…" }, ...STATUTS.filter((s) => s.value !== c.statut)]} className="w-full" />
        </Field>
        <Motif id="ms-motif" requis={false} aide="Facultatif, sauf pour clore ou rouvrir (20 caractères)." />
      </Operation>
    </>
  );
}

/** Bandeau de la cotation en attente (niveau Critique) : validation par une autre personne, ou refus motivé. */
export function CotationEnAttenteApi({ c }: { c: ComplementsFiche }) {
  const a = c.enAttente;
  if (!a) return null;
  const caches = { riskId: c.riskId, assessmentId: a.id };
  return (
    <div className="flex flex-col gap-space-md rounded-xl border border-warning-line bg-warning-tint p-space-lg text-on-surface shadow-xs sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <span className="material-symbols-outlined text-icon-xl">pending_actions</span>
        <div className="flex flex-col gap-0.5">
          <span className="font-label-md text-label-md font-bold">Cotation n° {a.seq} en attente de validation</span>
          <span className="text-body-sm">
            Inhérent <strong className="tabular">{a.inherent}</strong> • résiduel <strong className="tabular">{a.residuel}</strong> • proposée par {a.auteur} le {a.le}
          </span>
          {a.justification && <span className="text-body-sm italic">« {a.justification} »</span>}
          {a.moi && <span className="text-caption">Vous êtes l’auteur : la validation doit venir d’une autre personne (séparation des tâches).</span>}
        </div>
      </div>
      {c.peut.valider && (
        <div className="flex shrink-0 gap-2">
          <Operation
            titre="Refuser la cotation"
            description="La cotation officielle précédente reste en vigueur ; le motif est transmis à l’auteur."
            action={deciderCotation}
            caches={{ ...caches, operation: "refuser" }}
            envoi="Refuser"
            iconeEnvoi="block"
            toast="Cotation refusée"
            declencheur={(ouvrir) => (
              <Button type="button" variant="ghost" icon="block" onClick={ouvrir}>
                Refuser
              </Button>
            )}
          >
            <Motif id="rc-motif" />
          </Operation>
          <Operation
            titre="Valider la cotation"
            description={`La cotation n° ${a.seq} (résiduel ${a.residuel}) deviendra la cotation officielle du risque.`}
            action={deciderCotation}
            caches={{ ...caches, operation: "valider" }}
            envoi="Valider"
            iconeEnvoi="verified"
            toast="Cotation validée"
            declencheur={(ouvrir) => (
              <Button type="button" icon="verified" onClick={ouvrir} disabled={a.moi}>
                Valider
              </Button>
            )}
          />
        </div>
      )}
    </div>
  );
}

function Panneau({ icone, titre, compteur, droite, children }: { icone: string; titre: string; compteur?: number; droite?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 rounded-xl bg-surface-container-lowest p-5 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 font-label-md text-label-md font-bold text-primary">
          <span className="material-symbols-outlined text-icon-lg text-primary-container">{icone}</span>
          {titre}
          {compteur !== undefined && <span className="rounded-full bg-surface-container px-2 py-0.5 text-caption font-semibold text-on-surface-variant tabular">{compteur}</span>}
        </h3>
        {droite}
      </div>
      {children}
    </div>
  );
}

/** Signaux de réévaluation ouverts (incident, KRI au rouge…) : réévaluer le risque ou écarter le signal. */
export function SignauxRisque({ c }: { c: ComplementsFiche }) {
  if (!c.signaux.length) return null;
  return (
    <Panneau icone="notification_important" titre="Signaux de réévaluation" compteur={c.signaux.length}>
      <p className="font-caption text-caption text-on-surface-variant">Une nouvelle cotation clôt le signal ; sinon, écartez-le avec un motif.</p>
      <ul className="flex flex-col gap-2">
        {c.signaux.map((s) => (
          <li key={s.id} className="flex items-center justify-between gap-2 rounded-lg bg-surface-container-low p-3">
            <div className="flex min-w-0 flex-col">
              <span className="font-label-sm text-label-sm font-semibold text-on-surface">
                {s.cause}
                {s.detail && <span className="ml-1 font-mono text-on-surface-variant">{s.detail}</span>}
              </span>
              <span className="font-caption text-caption text-outline">{s.le}</span>
            </div>
            <Operation
              titre="Écarter le signal"
              description={`${s.cause}${s.detail ? ` ${s.detail}` : ""} : le risque ne sera pas réévalué pour ce signal.`}
              action={ecarterSignal}
              caches={{ riskId: c.riskId, signalId: s.id }}
              envoi="Écarter"
              iconeEnvoi="do_not_disturb_on"
              toast="Signal écarté"
              declencheur={(ouvrir) => (
                <button type="button" className={PETIT_BOUTON} onClick={ouvrir} disabled={!c.peut.ecrire && !c.peut.valider}>
                  Écarter
                </button>
              )}
            >
              <Motif id={`sig-${s.id}`} />
            </Operation>
          </li>
        ))}
      </ul>
    </Panneau>
  );
}

/** Obligations (et contrôles) rattachées au risque, avec ajout et retrait motivé. */
export function ExigencesApi({ c }: { c: ComplementsFiche }) {
  return (
    <Panneau
      icone="policy"
      titre="Exigences réglementaires"
      compteur={c.liens.length}
      droite={
        c.peut.ecrire &&
        c.options.obligations.length > 0 && (
          <Operation
            titre="Rattacher une obligation"
            description="Obligations des packs réglementaires activés sur votre organisation."
            action={lierObligation}
            caches={{ riskId: c.riskId }}
            envoi="Rattacher"
            iconeEnvoi="link"
            toast="Obligation rattachée"
            declencheur={(ouvrir) => (
              <button type="button" className={PETIT_BOUTON} onClick={ouvrir}>
                <span className="material-symbols-outlined text-icon-sm">add_link</span>
                Rattacher
              </button>
            )}
          >
            <Field label="Obligation" required htmlFor="lo-obligation">
              <Select id="lo-obligation" name="targetId" required defaultValue="" options={[{ value: "", label: "Choisir…" }, ...c.options.obligations]} className="w-full" />
            </Field>
          </Operation>
        )
      }
    >
      {c.liens.length ? (
        <ul className="flex flex-col gap-2.5">
          {c.liens.map((l) => (
            <li key={l.id} className="flex items-start justify-between gap-2 rounded-lg bg-surface-container-low p-3">
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="flex items-center gap-2">
                  <Badge tone="primary" size="xs" mono>
                    {l.cible}
                  </Badge>
                  <span className="font-caption text-tiny font-bold tracking-wider text-on-surface-variant uppercase">{l.type}</span>
                </span>
                <span className="font-label-sm text-label-sm font-semibold text-on-surface">{l.titre}</span>
                {l.le && <span className="font-caption text-caption text-outline">Rattachée le {l.le}</span>}
              </div>
              {c.peut.ecrire && (
                <Operation
                  titre="Retirer le lien"
                  description={`${l.type} ${l.cible} ne sera plus rattachée à ${c.reference}.`}
                  action={retirerLien}
                  caches={{ riskId: c.riskId, linkId: l.id }}
                  envoi="Retirer"
                  iconeEnvoi="link_off"
                  toast="Lien retiré"
                  declencheur={(ouvrir) => (
                    <button type="button" className={cn(PETIT_BOUTON, "shrink-0")} onClick={ouvrir} aria-label={`Retirer ${l.cible}`}>
                      <span className="material-symbols-outlined text-icon-sm">link_off</span>
                    </button>
                  )}
                >
                  <Motif id={`rl-${l.id}`} />
                </Operation>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-lg bg-surface-container-low p-4 text-center font-caption text-caption text-outline">Aucune obligation rattachée.</p>
      )}
    </Panneau>
  );
}

/** Appétence au risque de la catégorie : seuil et éventuel dépassement. */
export function AppetenceRisque({ c }: { c: ComplementsFiche }) {
  const a = c.appetence;
  return (
    <div className={cn("flex items-center gap-3 rounded-xl p-4 shadow-xs", a.depassement ? "bg-error-container text-on-error-container" : "bg-surface-container-lowest text-on-surface")}>
      <span className={cn("material-symbols-outlined text-icon-xl", a.depassement ? "text-error" : "text-secondary")}>{a.depassement ? "warning" : "speed"}</span>
      <div className="flex flex-col">
        <span className="font-label-md text-label-md font-bold">Appétence au risque</span>
        <span className="text-body-sm">
          {a.libelle}
          {a.seuil && ` (seuil : ${a.seuil})`}
        </span>
        {a.statut === "absent" && <span className="font-caption text-caption text-on-surface-variant">Aucun seuil n’est défini pour la catégorie de ce risque.</span>}
      </div>
    </div>
  );
}
