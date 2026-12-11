"use client";

import { startTransition, useActionState, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Button, Field, Input, Modal, Select, Textarea, useToast } from "@/components/ui";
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

function Erreur({ etat }: { etat: EtatOperation }) {
  return etat.erreur ? (
    <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
      {etat.erreur}
    </p>
  ) : null;
}

/** Action serveur sans réinitialisation du formulaire (les champs restent remplis si l'API refuse). */
function useFormulaire(action: Operation, titre: string, apres?: () => void) {
  const toast = useToast();
  const [etat, agir, enCours] = useActionState<EtatOperation, FormData>(async (precedent, form) => {
    const suivant = await action(precedent, form);
    if (suivant.ok) {
      apres?.();
      toast({ title: titre, description: suivant.ok, tone: "success" });
    }
    return suivant;
  }, {});
  const soumettre = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const bouton = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    if (bouton?.name) form.set(bouton.name, bouton.value);
    startTransition(() => agir(form));
  };
  return { etat, soumettre, enCours };
}

const CADRE = "flex flex-col gap-space-sm rounded-xl border border-outline-variant/40 p-space-md";

/** Formulaire en modale déclenché par un bouton. */
function OperationModale({
  id,
  libelle,
  icone,
  titre,
  description,
  operation,
  toast,
  envoyer,
  variante = "secondary",
  children,
}: {
  id: string;
  libelle: string;
  icone: string;
  titre: string;
  description: string;
  operation: Operation;
  toast: string;
  envoyer: string;
  variante?: "primary" | "secondary" | "ghost";
  children: ReactNode;
}) {
  const tr = useT();
  const [ouvert, setOuvert] = useState(false);
  const { etat, soumettre, enCours } = useFormulaire(operation, toast, () => setOuvert(false));
  return (
    <>
      <Button type="button" variant={variante} icon={icone} onClick={() => setOuvert(true)} className="w-full justify-center">
        {libelle}
      </Button>
      <Modal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={titre}
        description={description}
        footer={
          <>
            <Button variant="ghost" type="button" onClick={() => setOuvert(false)}>
              {tr("Fermer")}
            </Button>
            <Button type="submit" form={id} disabled={enCours}>
              {enCours ? tr("Envoi…") : envoyer}
            </Button>
          </>
        }
      >
        <form id={id} onSubmit={soumettre} className="flex flex-col gap-space-md">
          {children}
          <Erreur etat={etat} />
        </form>
      </Modal>
    </>
  );
}

function Reponse({ api, operation, titre, texte, accepter, refuser }: { api: ExtraActionApi; operation: Operation; titre: string; texte: string; accepter: string; refuser: string }) {
  const t = useT();
  const [refus, setRefus] = useState(false);
  const { etat, soumettre, enCours } = useFormulaire(operation, titre);
  return (
    <form onSubmit={soumettre} className={CADRE}>
      <input type="hidden" name="actionId" value={api.id} />
      <p className="text-body-sm text-on-surface">{texte}</p>
      {refus && (
        <Field label={t("Motif du refus")} required htmlFor={`motif-${api.id}`} hint={t("20 caractères au moins.")}>
          <Textarea id={`motif-${api.id}`} name="reason" rows={2} required minLength={20} />
        </Field>
      )}
      <Erreur etat={etat} />
      <div className="flex justify-end gap-space-sm">
        {refus ? (
          <>
            <Button type="button" variant="ghost" size="sm" onClick={() => setRefus(false)}>
              {t("Retour")}
            </Button>
            <Button type="submit" size="sm" variant="secondary" icon="block" name="accept" value="non" disabled={enCours}>
              {refuser}
            </Button>
          </>
        ) : (
          <>
            <Button type="button" variant="ghost" size="sm" onClick={() => setRefus(true)}>
              {t("Refuser…")}
            </Button>
            <Button type="submit" size="sm" icon="check" name="accept" value="oui" disabled={enCours}>
              {enCours ? "…" : accepter}
            </Button>
          </>
        )}
      </div>
    </form>
  );
}

function Avancement({ api, avancement }: { api: ExtraActionApi; avancement: number }) {
  const t = useT();
  const { etat, soumettre, enCours } = useFormulaire(declarerAvancement, "Avancement publié");
  return (
    <form key={etat.envoi ?? 0} onSubmit={soumettre} className={CADRE}>
      <input type="hidden" name="actionId" value={api.id} />
      <span className="font-label-md text-label-md font-semibold text-primary">{t("Déclarer un point d’avancement")}</span>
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
        <Textarea id={`texte-${api.id}`} name="text" rows={2} required placeholder={t("Travaux réalisés, prochaines étapes, difficultés…")} />
      </Field>
      <Erreur etat={etat} />
      <div className="flex justify-end">
        <Button type="submit" size="sm" icon="send" disabled={enCours}>
          {enCours ? t("Publication…") : t("Publier")}
        </Button>
      </div>
    </form>
  );
}

function BoutonSimple({ api, operation, titre, libelle, icone }: { api: ExtraActionApi; operation: Operation; titre: string; libelle: string; icone: string }) {
  const { etat, soumettre, enCours } = useFormulaire(operation, titre);
  return (
    <form onSubmit={soumettre} className="flex flex-col gap-space-sm">
      <input type="hidden" name="actionId" value={api.id} />
      <Erreur etat={etat} />
      <Button type="submit" icon={icone} disabled={enCours} className="w-full justify-center">
        {enCours ? "…" : libelle}
      </Button>
    </form>
  );
}

/** Opérations proposées dans le panneau de détail selon l’état de l’action et mon rôle. */
export function OperationsActionApi({ api, avancement, aujourdHui }: { api: ExtraActionApi; avancement: number; aujourdHui: string }) {
  const t = useT();
  const active = ["open", "in-progress", "blocked"].includes(api.statut);
  const termine = ["closed", "done", "validated", "cancelled"].includes(api.statut);
  const blocs: ReactNode[] = [];

  if (api.brouillon) blocs.push(<BoutonSimple key="publier" api={api} operation={publierAction} titre={t("Action publiée")} libelle={t("Publier l’action")} icone="publish" />);
  if (api.aValider)
    blocs.push(
      <Reponse
        key="visa"
        api={api}
        operation={viserCloture}
        titre={t("Visa de clôture")}
        texte={t("La clôture de cette action vous est soumise : vérifiez la synthèse et les preuves avant de viser.")}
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
        texte={t("Cette action vous a été confiée : acceptez-la pour en prendre la charge, ou refusez-la en motivant.")}
        accepter={t("Accepter l’action")}
        refuser={t("Refuser l’action")}
      />,
    );
  if (!api.brouillon && api.accepte && api.responsable && active) {
    blocs.push(<Avancement key="avancement" api={api} avancement={avancement} />);
    blocs.push(
      <div key="boutons" className="grid grid-cols-1 gap-space-sm sm:grid-cols-2">
        <OperationModale
          id={`cloture-${api.id}`}
          libelle={t("Proposer la clôture")}
          icone="verified"
          variante="primary"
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
          <Field
            label={api.preuves.length ? t("Nouvelles preuves") : t("Preuves")}
            required={!api.preuves.length}
            htmlFor={`fichiers-${api.id}`}
            hint={t("PDF, PNG, JPEG, HEIC, DOCX, XLSX, CSV ou TXT · 25 Mo au plus par fichier. Empreinte SHA-256 figée à la proposition.")}
          >
            <Input id={`fichiers-${api.id}`} name="fichiers" type="file" multiple accept=".pdf,.png,.jpg,.jpeg,.heic,.docx,.xlsx,.csv,.txt" required={!api.preuves.length} className="w-full" />
          </Field>
        </OperationModale>
        <OperationModale
          id={`report-${api.id}`}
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
      </div>,
    );
  }
  if (["pending-validation", "closing", "closure-requested"].includes(api.statut) && !api.aValider)
    blocs.push(
      <p key="attente" className="rounded-lg bg-secondary-container/30 p-space-sm text-body-sm text-on-surface">
        {t("Clôture proposée : en attente du visa de la conformité.")}
      </p>,
    );
  if (!termine && !api.brouillon) blocs.push(<Reaffecter key="reaffecter" api={api} />);
  if (!termine && !api.aValider)
    blocs.push(
      <OperationModale
        key="annuler"
        id={`annulation-${api.id}`}
        libelle={t("Annuler l’action")}
        icone="cancel"
        variante="ghost"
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
      </OperationModale>,
    );
  if (termine)
    blocs.push(
      <p key="close" className="rounded-lg bg-surface-container-low p-space-sm text-body-sm text-on-surface-variant">
        {t("Action {v1} : plus aucune opération possible.", { v1: api.statutLibelle.toLowerCase() })}
      </p>,
    );
  return <div className="flex flex-col gap-space-md pt-2">{blocs}</div>;
}

/** Réaffecter l’action (créateur ou valideur) : liste des utilisateurs actifs chargée à la première ouverture. */
function Reaffecter({ api }: { api: ExtraActionApi }) {
  const t = useT();
  const [options, setOptions] = useState<{ value: string; label: string }[] | null>(null);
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

/** Bouton « Nouvelle action » et sa modale (`POST /actions`). */
export function NouvelleActionApi({ choix, className }: { choix: ChoixNouvelleAction; className: string }) {
  const tr = useT();
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const { etat, soumettre, enCours } = useFormulaire(creerAction, "Nouvelle action", () => setOuvert(false));
  return (
    <>
      <button type="button" className={className} onClick={() => setOuvert(true)}>
        <span className="material-symbols-outlined text-icon-md">add_task</span>
        <span>{t("Nouvelle action")}</span>
      </button>
      <Modal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={t("Nouvelle action")}
        description={t("Action libre du plan d’actions transverse. Son responsable l’accepte avant d’en déclarer l’avancement.")}
        footer={
          <>
            <Button variant="ghost" type="button" onClick={() => setOuvert(false)}>
              {tr("Annuler")}
            </Button>
            <Button icon="add_task" type="submit" form="form-nouvelle-action" disabled={enCours}>
              {enCours ? tr("Création…") : tr("Créer")}
            </Button>
          </>
        }
      >
        <form id="form-nouvelle-action" key={etat.envoi ?? 0} onSubmit={soumettre} className="flex flex-col gap-space-md">
          <Field label={t("Intitulé")} required htmlFor="act-titre">
            <Input id="act-titre" name="title" required minLength={5} className="w-full" />
          </Field>
          <Field label={t("Description")} htmlFor="act-description">
            <Textarea id="act-description" name="description" rows={3} />
          </Field>
          <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
            <Field label={t("Entité")} required htmlFor="act-entite">
              <Select id="act-entite" name="entityId" defaultValue={choix.entites[0]?.id} options={choix.entites.map((x) => ({ value: x.id, label: x.libelle }))} />
            </Field>
            <Field label={t("Responsable")} required htmlFor="act-responsable">
              <Select
                id="act-responsable"
                name="ownerId"
                required
                defaultValue=""
                options={[{ value: "", label: t("Choisir…") }, ...choix.responsables.map((x) => ({ value: x.id, label: x.libelle }))]}
              />
            </Field>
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
          <Erreur etat={etat} />
        </form>
      </Modal>
    </>
  );
}
