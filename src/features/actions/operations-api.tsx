"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Button, Field, Input, Select, Textarea } from "@/components/ui";
import { Recap } from "@/features/commun/confirmation";
import {
  ModaleOperation,
  type EtapeModale,
} from "@/features/commun/modale-operation";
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

type Operation = (e: EtatOperation, f: FormData) => Promise<EtatOperation>;

/** Bouton qui ouvre la fenêtre partagée autour d’une opération sur l’action. */
function OperationModale({
  libelle,
  icone,
  variante = "secondary",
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
  etapes?: EtapeModale[];
  children?: ReactNode;
}) {
  return (
    <ModaleOperation
      {...rest}
      icone={icone}
      declencheur={(ouvrir) => (
        <Button
          type="button"
          variant={variante}
          icon={icone}
          onClick={ouvrir}
          className="w-full justify-center"
        >
          {libelle}
        </Button>
      )}
    />
  );
}

const CADRE =
  "flex flex-col gap-space-sm rounded-xl border border-outline-variant/40 p-space-md";

/** Accepter ou refuser (réponse du responsable, visa de clôture) : chaque choix passe par sa fenêtre. */
function Reponse({
  api,
  operation,
  titre,
  texte,
  accepter,
  refuser,
}: {
  api: ExtraActionApi;
  operation: Operation;
  titre: string;
  texte: string;
  accepter: string;
  refuser: string;
}) {
  const t = useT();
  return (
    <div className={CADRE}>
      <p className="text-body-sm text-on-surface">{texte}</p>
      <div className="grid grid-cols-1 gap-space-sm sm:grid-cols-2">
        <OperationModale
          libelle={refuser}
          icone="block"
          variante="ghost"
          titre={refuser}
          description={t(
            "Le refus et son motif sont tracés ; le créateur de l’action est notifié.",
          )}
          operation={operation}
          toast={titre}
          envoyer={refuser}
        >
          <input type="hidden" name="actionId" value={api.id} />
          <input type="hidden" name="accept" value="non" />
          <Field
            label={t("Motif du refus")}
            required
            htmlFor={`motif-${api.id}`}
            hint={t("20 caractères au moins.")}
          >
            <Textarea
              id={`motif-${api.id}`}
              name="reason"
              rows={3}
              required
              minLength={20}
            />
          </Field>
        </OperationModale>
        <OperationModale
          libelle={accepter}
          icone="check"
          variante="primary"
          titre={accepter}
          description={texte}
          operation={operation}
          toast={titre}
          envoyer={accepter}
        >
          <input type="hidden" name="actionId" value={api.id} />
          <input type="hidden" name="accept" value="oui" />
          <Recap lignes={[["Action", api.id]]} />
        </OperationModale>
      </div>
    </div>
  );
}

function Avancement({
  api,
  avancement,
}: {
  api: ExtraActionApi;
  avancement: number;
}) {
  const t = useT();
  return (
    <OperationModale
      libelle={t("Déclarer un point d’avancement")}
      icone="send"
      titre={t("Déclarer un point d’avancement")}
      description={t(
        "Le point est publié dans le fil d’avancement, visible par tous les intervenants.",
      )}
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
            defaultValue={
              api.statut === "open" || api.statut === "blocked"
                ? api.statut
                : "in-progress"
            }
            options={[
              { value: "open", label: t("Ouverte") },
              { value: "in-progress", label: t("En cours") },
              { value: "blocked", label: t("Bloquée") },
            ]}
          />
        </Field>
        <Field label={t("Avancement (%)")} htmlFor={`progression-${api.id}`}>
          <Input
            id={`progression-${api.id}`}
            name="progress"
            type="number"
            min={0}
            max={100}
            step={5}
            defaultValue={avancement}
            className="w-full"
          />
        </Field>
      </div>
      <Field
        label={t("Point d’avancement")}
        required
        htmlFor={`texte-${api.id}`}
        hint={t("Un blocage se décrit en 20 caractères au moins.")}
      >
        <Textarea
          id={`texte-${api.id}`}
          name="text"
          rows={3}
          required
          placeholder={t("Travaux réalisés, prochaines étapes, difficultés…")}
        />
      </Field>
    </OperationModale>
  );
}

function BoutonSimple({
  api,
  operation,
  titre,
  libelle,
  icone,
}: {
  api: ExtraActionApi;
  operation: Operation;
  titre: string;
  libelle: string;
  icone: string;
}) {
  const t = useT();
  return (
    <OperationModale
      libelle={libelle}
      icone={icone}
      variante="primary"
      titre={libelle}
      description={t(
        "Confirmez l’opération ; elle est tracée dans l’historique de l’action.",
      )}
      operation={operation}
      toast={titre}
      envoyer={libelle}
    >
      <input type="hidden" name="actionId" value={api.id} />
      <Recap lignes={[["Action", api.id]]} />
    </OperationModale>
  );
}

/** Opérations proposées dans le panneau de détail selon l’état de l’action et mon rôle. */
export function OperationsActionApi({
  api,
  avancement,
  aujourdHui,
}: {
  api: ExtraActionApi;
  avancement: number;
  aujourdHui: string;
}) {
  const t = useT();
  const active = ["open", "in-progress", "blocked"].includes(api.statut);
  const termine = ["closed", "done", "validated", "cancelled"].includes(
    api.statut,
  );
  const blocs: ReactNode[] = [];

  if (api.brouillon)
    blocs.push(
      <BoutonSimple
        key="publier"
        api={api}
        operation={publierAction}
        titre={t("Action publiée")}
        libelle={t("Publier l’action")}
        icone="publish"
      />,
    );
  if (api.aValider)
    blocs.push(
      <Reponse
        key="visa"
        api={api}
        operation={viserCloture}
        titre={t("Visa de clôture")}
        texte={t(
          "La clôture de cette action vous est soumise : vérifiez la synthèse et les preuves avant de viser.",
        )}
        accepter={t("Viser la clôture")}
        refuser={t("Refuser la clôture")}
      />,
    );
  if (!api.brouillon && !api.accepte && api.responsable)
    blocs.push(
      <Reponse
        key="reponse"
        api={api}
        operation={repondreAction}
        titre={t("Réponse enregistrée")}
        texte={t(
          "Cette action vous a été confiée : acceptez-la pour en prendre la charge, ou refusez-la en motivant.",
        )}
        accepter={t("Accepter l’action")}
        refuser={t("Refuser l’action")}
      />,
    );
  if (!api.brouillon && api.accepte && api.responsable && active) {
    blocs.push(
      <Avancement key="avancement" api={api} avancement={avancement} />,
    );
    blocs.push(
      <div
        key="boutons"
        className="grid grid-cols-1 gap-space-sm sm:grid-cols-2"
      >
        <OperationModale
          id={`cloture-${api.id}`}
          libelle={t("Proposer la clôture")}
          icone="verified"
          variante="primary"
          titre={t("Proposer la clôture")}
          description={t(
            "Synthèse et au moins une preuve non expirée, soumises au visa de la conformité (une autre personne que vous).",
          )}
          operation={proposerCloture}
          toast={t("Clôture proposée")}
          envoyer={t("Proposer")}
        >
          <input type="hidden" name="actionId" value={api.id} />
          <input type="hidden" name="entityId" value={api.entityId} />
          <Field
            label={t("Synthèse de clôture")}
            required
            htmlFor={`synthese-${api.id}`}
            hint={t("Ce qui a été réalisé (20 caractères au moins).")}
          >
            <Textarea
              id={`synthese-${api.id}`}
              name="summary"
              rows={4}
              required
              minLength={20}
            />
          </Field>
          {api.preuves.length > 0 && (
            <fieldset className="flex flex-col gap-space-xs">
              <legend className="mb-space-xs font-label-md text-label-md font-semibold text-on-surface">
                {t("Preuves déjà liées")}
              </legend>
              {api.preuves.map((p) => (
                <label
                  key={p.id}
                  className="flex items-center gap-space-sm text-body-sm text-on-surface"
                >
                  <input
                    type="checkbox"
                    name="evidenceIds"
                    value={p.id}
                    defaultChecked
                  />{" "}
                  {p.nom}
                </label>
              ))}
            </fieldset>
          )}
          <Field
            label={api.preuves.length ? t("Nouvelles preuves") : t("Preuves")}
            required={!api.preuves.length}
            htmlFor={`fichiers-${api.id}`}
            hint={t(
              "PDF, PNG, JPEG, HEIC, DOCX, XLSX, CSV ou TXT · 25 Mo au plus par fichier. Empreinte SHA-256 figée à la proposition.",
            )}
          >
            <Input
              id={`fichiers-${api.id}`}
              name="fichiers"
              type="file"
              multiple
              accept=".pdf,.png,.jpg,.jpeg,.heic,.docx,.xlsx,.csv,.txt"
              required={!api.preuves.length}
              className="w-full"
            />
          </Field>
        </OperationModale>
        <OperationModale
          id={`report-${api.id}`}
          libelle={t("Reporter l’échéance")}
          icone="event_repeat"
          titre={t("Reporter l’échéance")}
          description={
            api.reports
              ? t(
                  "Cette action a déjà été reportée {reports} fois : chaque report est tracé.",
                  { reports: api.reports },
                )
              : t(
                  "Le report et son motif sont tracés dans l’historique de l’action.",
                )
          }
          operation={reporterAction}
          toast={t("Échéance reportée")}
          envoyer={t("Reporter")}
        >
          <input type="hidden" name="actionId" value={api.id} />
          <Field
            label={t("Nouvelle échéance")}
            required
            htmlFor={`echeance-${api.id}`}
          >
            <Input
              id={`echeance-${api.id}`}
              name="dueDate"
              type="date"
              required
              min={api.echeanceIso > aujourdHui ? api.echeanceIso : aujourdHui}
              className="w-full"
            />
          </Field>
          <Field
            label={t("Motif")}
            required
            htmlFor={`motif-report-${api.id}`}
            hint={t("10 caractères au moins.")}
          >
            <Textarea
              id={`motif-report-${api.id}`}
              name="reason"
              rows={2}
              required
              minLength={10}
            />
          </Field>
        </OperationModale>
      </div>,
    );
  }
  if (
    ["pending-validation", "closing", "closure-requested"].includes(
      api.statut,
    ) &&
    !api.aValider
  )
    blocs.push(
      <p
        key="attente"
        className="rounded-lg bg-secondary-container/30 p-space-sm text-body-sm text-on-surface"
      >
        {t("Clôture proposée : en attente du visa de la conformité.")}
      </p>,
    );
  if (!termine && !api.brouillon)
    blocs.push(<Reaffecter key="reaffecter" api={api} />);
  if (!termine && !api.aValider)
    blocs.push(
      <OperationModale
        key="annuler"
        id={`annulation-${api.id}`}
        libelle={t("Annuler l’action")}
        icone="cancel"
        variante="ghost"
        titre={t("Annuler l’action")}
        description={t(
          "L’annulation est définitive et tracée ; elle requiert le droit de gestion des actions.",
        )}
        operation={annulerAction}
        toast={t("Action annulée")}
        envoyer={t("Annuler l’action")}
      >
        <input type="hidden" name="actionId" value={api.id} />
        <Field
          label={t("Motif")}
          required
          htmlFor={`motif-annulation-${api.id}`}
          hint={t("10 caractères au moins.")}
        >
          <Textarea
            id={`motif-annulation-${api.id}`}
            name="reason"
            rows={2}
            required
            minLength={10}
          />
        </Field>
      </OperationModale>,
    );
  if (termine)
    blocs.push(
      <p
        key="close"
        className="rounded-lg bg-surface-container-low p-space-sm text-body-sm text-on-surface-variant"
      >
        {t("Action {v1} : plus aucune opération possible.", {
          v1: api.statutLibelle.toLowerCase(),
        })}
      </p>,
    );
  return <div className="flex flex-col gap-space-md pt-2">{blocs}</div>;
}

/** Réaffecter l’action (créateur ou valideur) : liste des utilisateurs actifs chargée à la première ouverture. */
function Reaffecter({ api }: { api: ExtraActionApi }) {
  const t = useT();
  const [options, setOptions] = useState<
    { value: string; label: string }[] | null
  >(null);
  const [voulu, setVoulu] = useState(false);
  useEffect(() => {
    if (voulu && options === null) lireResponsablesActifs().then(setOptions);
  }, [voulu, options]);
  return (
    <div onClickCapture={() => setVoulu(true)}>
      <OperationModale
        id={`reaffectation-${api.id}`}
        libelle={t("Réaffecter l’action")}
        icone="person_search"
        variante="ghost"
        titre={t("Réaffecter l’action")}
        description={t(
          "Réservé au créateur de l’action ou à son valideur. Le nouveau responsable doit accepter l’action ; la réaffectation et son motif sont tracés.",
        )}
        operation={reaffecterAction}
        toast={t("Action réaffectée")}
        envoyer={t("Réaffecter")}
      >
        <input type="hidden" name="actionId" value={api.id} />
        <Field
          label={t("Nouveau responsable")}
          required
          htmlFor={`responsable-${api.id}`}
        >
          <Select
            id={`responsable-${api.id}`}
            name="ownerId"
            required
            defaultValue=""
            options={[
              {
                value: "",
                label: options === null ? t("Chargement…") : t("Choisir…"),
              },
              ...(options ?? []),
            ]}
            className="w-full"
          />
        </Field>
        <Field
          label={t("Motif")}
          required
          htmlFor={`motif-reaffectation-${api.id}`}
          hint={t("20 caractères au moins.")}
        >
          <Textarea
            id={`motif-reaffectation-${api.id}`}
            name="reason"
            rows={2}
            required
            minLength={20}
          />
        </Field>
      </OperationModale>
    </div>
  );
}

/** Bouton « Nouvelle action » et sa fenêtre en trois étapes (`POST /actions`). */
export function NouvelleActionApi({
  choix,
  className,
}: {
  choix: ChoixNouvelleAction;
  className: string;
}) {
  const t = useT();
  return (
    <ModaleOperation
      ancre="nouvelle-action"
      titre={t("Nouvelle action")}
      description={t(
        "Action libre du plan d’actions transverse. Son responsable l’accepte avant d’en déclarer l’avancement.",
      )}
      icone="add_task"
      operation={creerAction}
      toast={t("Nouvelle action")}
      envoyer={t("Créer")}
      declencheur={(ouvrir) => (
        <button type="button" className={className} onClick={ouvrir}>
          <span className="material-symbols-outlined text-icon-md">
            add_task
          </span>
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
                <Input
                  id="act-titre"
                  name="title"
                  required
                  minLength={5}
                  className="w-full"
                />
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
              <Field
                label={t("Responsable")}
                required
                htmlFor="act-responsable"
              >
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
                  <Input
                    id="act-echeance"
                    name="dueDate"
                    type="date"
                    required
                    min={choix.aujourdHui}
                    className="w-full"
                  />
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
                <input type="checkbox" name="draft" />{" "}
                {t("Enregistrer en brouillon (ni notification ni relance)")}
              </label>
            </>
          ),
        },
      ]}
    />
  );
}
