"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Button, ChampFichier, Field, Input, MenuActions, Select, Textarea, type ElementMenu } from "@/components/ui";
import { cn } from "@/lib/cn";
import { Recap } from "@/features/commun/confirmation";
import { ModaleOperation, type EtapeModale } from "@/features/commun/modale-operation";
import type { ChoixNouvelleAction } from "@/lib/api/actions-reelles";
import type { ExtraActionApi } from "@/types/actions";
import {
  annulerAction,
  creerAction,
  lireResponsablesActifs,
  reaffecterAction,
  declarerAvancement,
  proposerCloture,
  publierAction,
  repondreAction,
  reporterAction,
  viserCloture,
  type EtatOperation,
} from "./operations-action";
import { useT } from "@/i18n/client";
import { TEXTES_ACTIONS } from "./textes";

type Operation = (e: EtatOperation, f: FormData) => Promise<EtatOperation>;

/** Ouvre une fenêtre d’opération montée hors du menu « ⋯ » (le menu se ferme au clic). */
const ouvrirCachee = (id: string) => document.getElementById(id)?.click();

/**
 * Fenêtre partagée autour d’une opération sur l’action. Le déclencheur est un bouton visible,
 * ou un bouton caché (`cache`) que le menu « ⋯ » actionne.
 */
function OperationModale({
  libelle,
  icone,
  variante = "secondary",
  cache,
  classe,
  ...rest
}: {
  id?: string;
  libelle: string;
  icone: string;
  titre: string;
  description: string;
  operation: Operation;
  toast: string;
  envoyer: string;
  variante?: "primary" | "secondary" | "ghost";
  /** Identifiant du déclencheur caché (opération ouverte depuis le menu « ⋯ »). */
  cache?: string;
  classe?: string;
  etapes?: EtapeModale[];
  children?: ReactNode;
}) {
  return (
    <ModaleOperation
      {...rest}
      icone={icone}
      declencheur={(ouvrir) =>
        cache ? (
          <button type="button" hidden id={cache} onClick={ouvrir} aria-label={libelle} />
        ) : (
          <Button type="button" variant={variante} icon={icone} onClick={ouvrir} className={cn("justify-center", classe)}>
            {libelle}
          </Button>
        )
      }
    />
  );
}

/** Accepter ou refuser (réponse du responsable, visa de clôture) : chaque choix passe par sa fenêtre. */
function Reponse({ api, operation, titre, texte, accepter, refuser }: { api: ExtraActionApi; operation: Operation; titre: string; texte: string; accepter: string; refuser: string }) {
  const t = useT();
  return (
    <>
      <OperationModale libelle={accepter} icone="check" variante="primary" classe="flex-1" titre={accepter} description={texte} operation={operation} toast={titre} envoyer={accepter}>
        <input type="hidden" name="actionId" value={api.id} />
        <input type="hidden" name="accept" value="oui" />
        <Recap lignes={[["Action", api.id]]} />
      </OperationModale>
      <OperationModale
        libelle={refuser}
        icone="block"
        titre={refuser}
        description={t("Le refus et son motif sont tracés ; le créateur de l’action est notifié.")}
        operation={operation}
        toast={titre}
        envoyer={refuser}
      >
        <input type="hidden" name="actionId" value={api.id} />
        <input type="hidden" name="accept" value="non" />
        <Field label={t("Motif du refus")} required htmlFor={`motif-${api.id}`} hint={t("20 caractères au moins.")}>
          <Textarea id={`motif-${api.id}`} name="reason" rows={3} required minLength={20} />
        </Field>
      </OperationModale>
    </>
  );
}

/** Point d’avancement : bouton « Point » du pied du panneau. */
function Avancement({ api, avancement }: { api: ExtraActionApi; avancement: number }) {
  const t = useT(TEXTES_ACTIONS);
  return (
    <OperationModale
      libelle={t("Point")}
      icone="add_comment"
      titre={t("Déclarer un point d’avancement")}
      description={t("Le point est publié dans le fil d’avancement, visible par tous les intervenants.")}
      operation={declarerAvancement}
      toast={t("Avancement publié")}
      envoyer={t("Publier")}
    >
      <input type="hidden" name="actionId" value={api.id} />
      <div className="grid grid-cols-2 gap-space-sm">
        <Field label={t("Statut")} htmlFor={`statut-${api.id}`}>
          <Select
            id={`statut-${api.id}`}
            name="status"
            defaultValue={api.statut === "open" || api.statut === "blocked" ? api.statut : "in-progress"}
            options={[
              { value: "open", label: t("Ouverte") },
              { value: "in-progress", label: t("En cours") },
              { value: "blocked", label: t("Bloquée") },
            ]}
          />
        </Field>
        <Field label={t("Avancement (%)")} htmlFor={`progression-${api.id}`}>
          <Input id={`progression-${api.id}`} name="progress" type="number" min={0} max={100} step={5} defaultValue={avancement} className="w-full" />
        </Field>
      </div>
      <Field label={t("Point d’avancement")} required htmlFor={`texte-${api.id}`} hint={t("Un blocage se décrit en 20 caractères au moins.")}>
        <Textarea id={`texte-${api.id}`} name="text" rows={3} required placeholder={t("Travaux réalisés, prochaines étapes, difficultés…")} />
      </Field>
    </OperationModale>
  );
}

/**
 * Opérations du pied du panneau selon l’état de l’action et mon rôle : l’opération principale,
 * le point d’avancement, et les autres dans le menu « ⋯ » (report, réaffectation, annulation).
 */
export function OperationsActionApi({ api, avancement, aujourdHui }: { api: ExtraActionApi; avancement: number; aujourdHui: string }) {
  const t = useT();
  const active = ["open", "in-progress", "blocked"].includes(api.statut);
  const termine = ["closed", "done", "validated", "cancelled"].includes(api.statut);
  const enCharge = !api.brouillon && api.accepte && api.responsable && active;
  const ids = { report: `report-${api.id}`, reaffecter: `reaffectation-${api.id}`, annuler: `annulation-${api.id}` };
  const menu: ElementMenu[] = [];
  if (enCharge) menu.push({ libelle: t("Reporter l’échéance"), icone: "event_repeat", onSelect: () => ouvrirCachee(ids.report) });
  if (!termine && !api.brouillon) menu.push({ libelle: t("Réaffecter l’action"), icone: "person_search", onSelect: () => ouvrirCachee(ids.reaffecter) });
  if (!termine && !api.aValider) {
    if (menu.length) menu.push("separateur");
    menu.push({ libelle: t("Annuler l’action"), icone: "cancel", danger: true, onSelect: () => ouvrirCachee(ids.annuler) });
  }

  let boutons: ReactNode = null;
  if (api.brouillon)
    boutons = (
      <OperationModale
        libelle={t("Publier l’action")}
        icone="publish"
        variante="primary"
        classe="flex-1"
        titre={t("Publier l’action")}
        description={t("Confirmez l’opération ; elle est tracée dans l’historique de l’action.")}
        operation={publierAction}
        toast={t("Action publiée")}
        envoyer={t("Publier l’action")}
      >
        <input type="hidden" name="actionId" value={api.id} />
        <Recap lignes={[["Action", api.id]]} />
      </OperationModale>
    );
  else if (api.aValider)
    boutons = (
      <Reponse
        api={api}
        operation={viserCloture}
        titre={t("Visa de clôture")}
        texte={t("La clôture de cette action vous est soumise : vérifiez la synthèse et les preuves avant de viser.")}
        accepter={t("Viser la clôture")}
        refuser={t("Refuser")}
      />
    );
  else if (!api.accepte && api.responsable)
    boutons = (
      <Reponse
        api={api}
        operation={repondreAction}
        titre={t("Réponse enregistrée")}
        texte={t("Cette action vous a été confiée : acceptez-la pour en prendre la charge, ou refusez-la en motivant.")}
        accepter={t("Accepter l’action")}
        refuser={t("Refuser")}
      />
    );
  else if (enCharge)
    boutons = (
      <>
        <OperationModale
          id={`cloture-${api.id}`}
          libelle={t("Proposer la clôture")}
          icone="task_alt"
          variante="primary"
          classe="flex-1"
          titre={t("Proposer la clôture")}
          description={t("Synthèse et au moins une preuve non expirée, soumises au visa de la conformité (une autre personne que vous).")}
          operation={proposerCloture}
          toast={t("Clôture proposée")}
          envoyer={t("Proposer")}
        >
          <input type="hidden" name="actionId" value={api.id} />
          <input type="hidden" name="entityId" value={api.entityId} />
          <Field label={t("Synthèse de clôture")} required htmlFor={`synthese-${api.id}`} hint={t("Ce qui a été réalisé (20 caractères au moins).")}>
            <Textarea id={`synthese-${api.id}`} name="summary" rows={4} required minLength={20} />
          </Field>
          {api.preuves.length > 0 && (
            <fieldset className="flex flex-col gap-space-xs">
              <legend className="mb-space-xs font-label-md text-label-md font-semibold text-on-surface">{t("Preuves déjà liées")}</legend>
              {api.preuves.map((p) => (
                <label key={p.id} className="flex items-center gap-space-sm text-body-sm text-on-surface">
                  <input type="checkbox" name="evidenceIds" value={p.id} defaultChecked /> {p.nom}
                </label>
              ))}
            </fieldset>
          )}
          <Field label={api.preuves.length ? t("Nouvelles preuves") : t("Preuves")} required={!api.preuves.length} htmlFor={`fichiers-${api.id}`} hint={t("Empreinte SHA-256 figée à la proposition.")}>
            <ChampFichier
              id={`fichiers-${api.id}`}
              name="fichiers"
              multiple
              accept=".pdf,.png,.jpg,.jpeg,.heic,.docx,.xlsx,.csv,.txt"
              required={!api.preuves.length}
              aide={t("25 Mo au plus par fichier")}
            />
          </Field>
        </OperationModale>
        <Avancement api={api} avancement={avancement} />
      </>
    );

  return (
    <div className="flex flex-col gap-space-sm">
      {(boutons || menu.length > 0) && (
        <div className="flex items-center gap-space-sm">
          {boutons}
          {!boutons && <span className="flex-1" />}
          {menu.length > 0 && <MenuActions label={t("Plus d’opérations")} elements={menu} className="shrink-0 border border-outline-variant bg-surface-container-lowest" />}
        </div>
      )}
      {termine && <p className="text-body-sm text-on-surface-variant">{t("Action {v1} : plus aucune opération possible.", { v1: api.statutLibelle.toLowerCase() })}</p>}

      {/* Fenêtres ouvertes depuis le menu « ⋯ » */}
      {enCharge && (
        <OperationModale
          cache={ids.report}
          libelle={t("Reporter l’échéance")}
          icone="event_repeat"
          titre={t("Reporter l’échéance")}
          description={
            api.reports
              ? t("Cette action a déjà été reportée {reports} fois : chaque report est tracé.", { reports: api.reports })
              : t("Le report et son motif sont tracés dans l’historique de l’action.")
          }
          operation={reporterAction}
          toast={t("Échéance reportée")}
          envoyer={t("Reporter")}
        >
          <input type="hidden" name="actionId" value={api.id} />
          <Field label={t("Nouvelle échéance")} required htmlFor={`echeance-${api.id}`}>
            <Input id={`echeance-${api.id}`} name="dueDate" type="date" required min={api.echeanceIso > aujourdHui ? api.echeanceIso : aujourdHui} className="w-full" />
          </Field>
          <Field label={t("Motif")} required htmlFor={`motif-report-${api.id}`} hint={t("10 caractères au moins.")}>
            <Textarea id={`motif-report-${api.id}`} name="reason" rows={2} required minLength={10} />
          </Field>
        </OperationModale>
      )}
      {!termine && !api.brouillon && <Reaffecter api={api} cache={ids.reaffecter} />}
      {!termine && !api.aValider && (
        <OperationModale
          cache={ids.annuler}
          libelle={t("Annuler l’action")}
          icone="cancel"
          titre={t("Annuler l’action")}
          description={t("L’annulation est définitive et tracée ; elle requiert le droit de gestion des actions.")}
          operation={annulerAction}
          toast={t("Action annulée")}
          envoyer={t("Annuler l’action")}
        >
          <input type="hidden" name="actionId" value={api.id} />
          <Field label={t("Motif")} required htmlFor={`motif-annulation-${api.id}`} hint={t("10 caractères au moins.")}>
            <Textarea id={`motif-annulation-${api.id}`} name="reason" rows={2} required minLength={10} />
          </Field>
        </OperationModale>
      )}
    </div>
  );
}

/** Réaffecter l’action (créateur ou valideur) : liste des utilisateurs actifs chargée à la première ouverture. */
function Reaffecter({ api, cache }: { api: ExtraActionApi; cache: string }) {
  const t = useT();
  const [options, setOptions] = useState<{ value: string; label: string }[] | null>(null);
  const [voulu, setVoulu] = useState(false);
  useEffect(() => {
    if (voulu && options === null) lireResponsablesActifs().then(setOptions);
  }, [voulu, options]);
  return (
    <div onClickCapture={() => setVoulu(true)} className="contents">
      <OperationModale
        cache={cache}
        libelle={t("Réaffecter l’action")}
        icone="person_search"
        titre={t("Réaffecter l’action")}
        description={t("Réservé au créateur de l’action ou à son valideur. Le nouveau responsable doit accepter l’action ; la réaffectation et son motif sont tracés.")}
        operation={reaffecterAction}
        toast={t("Action réaffectée")}
        envoyer={t("Réaffecter")}
      >
        <input type="hidden" name="actionId" value={api.id} />
        <Field label={t("Nouveau responsable")} required htmlFor={`responsable-${api.id}`}>
          <Select
            id={`responsable-${api.id}`}
            name="ownerId"
            required
            defaultValue=""
            options={[{ value: "", label: options === null ? t("Chargement…") : t("Choisir…") }, ...(options ?? [])]}
            className="w-full"
          />
        </Field>
        <Field label={t("Motif")} required htmlFor={`motif-reaffectation-${api.id}`} hint={t("20 caractères au moins.")}>
          <Textarea id={`motif-reaffectation-${api.id}`} name="reason" rows={2} required minLength={20} />
        </Field>
      </OperationModale>
    </div>
  );
}

/** Bouton « Nouvelle action » et sa fenêtre en trois étapes (`POST /actions`). */
export function NouvelleActionApi({ choix, className }: { choix: ChoixNouvelleAction; className: string }) {
  const t = useT();
  return (
    <ModaleOperation
      ancre="nouvelle-action"
      titre={t("Nouvelle action")}
      description={t("Action libre du plan d’actions transverse. Son responsable l’accepte avant d’en déclarer l’avancement.")}
      icone="add_task"
      operation={creerAction}
      toast={t("Nouvelle action")}
      envoyer={t("Créer")}
      declencheur={(ouvrir) => (
        <button type="button" className={className} onClick={ouvrir}>
          <span className="material-symbols-outlined text-icon-md">add_task</span>
          <span>{t("Nouvelle action")}</span>
        </button>
      )}
      etapes={[
        {
          id: "description",
          label: t("Description"),
          contenu: (
            <>
              <Field label={t("Intitulé")} required htmlFor="act-titre">
                <Input id="act-titre" name="title" required minLength={5} className="w-full" />
              </Field>
              <Field label={t("Description")} htmlFor="act-description">
                <Textarea id="act-description" name="description" rows={3} />
              </Field>
            </>
          ),
        },
        {
          id: "responsable",
          label: t("Responsable"),
          contenu: (
            <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
              <Field label={t("Entité")} required htmlFor="act-entite">
                <Select
                  id="act-entite"
                  name="entityId"
                  defaultValue={choix.entites[0]?.id}
                  options={choix.entites.map((x) => ({
                    value: x.id,
                    label: x.libelle,
                  }))}
                />
              </Field>
              <Field label={t("Responsable")} required htmlFor="act-responsable">
                <Select
                  id="act-responsable"
                  name="ownerId"
                  required
                  defaultValue=""
                  options={[
                    { value: "", label: t("Choisir…") },
                    ...choix.responsables.map((x) => ({
                      value: x.id,
                      label: x.libelle,
                    })),
                  ]}
                />
              </Field>
            </div>
          ),
        },
        {
          id: "echeance",
          label: t("Échéance"),
          contenu: (
            <>
              <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
                <Field label={t("Échéance")} required htmlFor="act-echeance">
                  <Input id="act-echeance" name="dueDate" type="date" required min={choix.aujourdHui} className="w-full" />
                </Field>
                <Field label={t("Priorité")} htmlFor="act-priorite">
                  <Select
                    id="act-priorite"
                    name="priority"
                    defaultValue="medium"
                    options={[
                      { value: "low", label: t("Basse") },
                      { value: "medium", label: t("Moyenne") },
                      { value: "high", label: t("Haute") },
                      { value: "critical", label: t("Critique") },
                    ]}
                  />
                </Field>
              </div>
              <label className="flex items-center gap-space-sm text-body-sm text-on-surface">
                <input type="checkbox" name="draft" /> {t("Enregistrer en brouillon (ni notification ni relance)")}
              </label>
            </>
          ),
        },
      ]}
    />
  );
}
