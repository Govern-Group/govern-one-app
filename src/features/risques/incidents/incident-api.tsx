"use client";

import { type ReactNode, startTransition, useActionState, useState, type FormEvent } from "react";
import { Badge, Button, Field, Input, Select, Textarea, useToast, WizardModal } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { ChoixIncident } from "@/lib/api/risques-incidents-reels";
import type { ExtraIncidentApi } from "@/types/risques-incidents";
import { Motif, Operation, PETIT_BOUTON_OPERATION } from "../operation";
import {
  avancerDeclaration,
  declarerDepuisAvis,
  declarerIncident,
  joindrePieceIncident,
  lierActionIncident,
  proposerCloture,
  qualifierIncident,
  rouvrirIncident,
  traiterIncident,
  validerCloture,
  type EtatIncident,
} from "./actions-incident";
import { useT } from "@/i18n/client";

function Erreur({ etat }: { etat: EtatIncident }) {
  return etat.erreur ? (
    <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
      {etat.erreur}
    </p>
  ) : null;
}

/** Action serveur sans réinitialisation du formulaire (les champs restent remplis si l'API refuse). */
function useFormulaire(action: (e: EtatIncident, f: FormData) => Promise<EtatIncident>, titre: string, apres?: () => void) {
  const toast = useToast();
  const [etat, agir, enCours] = useActionState<EtatIncident, FormData>(async (precedent, form) => {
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
    startTransition(() => agir(form));
  };
  /** Envoi depuis la fenêtre partagée (valeurs déjà rassemblées). */
  const envoyer = (form: FormData) => startTransition(() => agir(form));
  return { etat, soumettre, envoyer, enCours };
}

/**
 * Bouton « Déclarer un incident » et sa modale (`POST /incidents`) ; avec `depuisAvis`, déclaration à partir d’un avis
 * de Govern One (`POST /incidents/from-notice/{noticeId}`, une fois par avis).
 */
export function DeclarerIncidentApi({ choix, className, depuisAvis = false }: { choix: ChoixIncident; className: string; depuisAvis?: boolean }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const [entite, setEntite] = useState(choix.entites[0]?.id ?? "");
  const { etat, envoyer, enCours } = useFormulaire(depuisAvis ? declarerDepuisAvis : declarerIncident, "Incident déclaré", () => setOuvert(false));
  const p = depuisAvis ? "inc-avis" : "inc";
  const gravites = choix.gravites[entite] ?? [];
  return (
    <>
      <button type="button" className={className} onClick={() => setOuvert(true)}>
        <span className="material-symbols-outlined text-icon-md">{depuisAvis ? "campaign" : "add_alert"}</span>
        <span>{depuisAvis ? t("Depuis un avis Govern One") : t("Déclarer un incident")}</span>
      </button>
      <WizardModal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={depuisAvis ? t("Déclarer un incident depuis un avis de Govern One") : t("Déclarer un incident")}
        description={
          depuisAvis
            ? t("Incident chez Govern One qui vous affecte : le texte publié de l’avis est rattaché à l’incident ; un avis ne donne lieu qu’à un incident. La qualification vient ensuite.")
            : t("Événement de risque opérationnel, perte avérée ou quasi-incident. La qualification (causes, pertes, risques liés) vient ensuite.")
        }
        icon="send"
        onSubmit={envoyer}
        submitting={enCours}
        steps={[
          {
            id: "formulaire",
            label: depuisAvis ? t("Déclarer un incident depuis un avis de Govern One") : t("Déclarer un incident"),
            nextLabel: "Déclarer",
            nextIcon: "send",
            content: (
              <>
                {depuisAvis && (
                  <Field label={t("Référence de l’avis")} required htmlFor={`${p}-avis`} hint={t("Identifiant indiqué dans l’avis reçu de Govern One.")}>
                    <Input id={`${p}-avis`} name="noticeId" required autoComplete="off" className="tabular w-full" />
                  </Field>
                )}
                <Field
                  label={depuisAvis ? t("Impacts chez vous") : t("Description")}
                  required
                  htmlFor={`${p}-description`}
                  hint={
                    depuisAvis
                      ? t("20 caractères au moins : services touchés, effets constatés, premières mesures.")
                      : t("20 caractères au moins : circonstances, impacts constatés, premières mesures.")
                  }
                >
                  <Textarea id={`${p}-description`} name="description" rows={3} required minLength={20} />
                </Field>
                <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
                  <Field label={t("Entité")} required htmlFor={`${p}-entite`}>
                    <Select id={`${p}-entite`} name="entityId" value={entite} onChange={(e) => setEntite(e.target.value)} options={choix.entites.map((x) => ({ value: x.id, label: x.libelle }))} />
                  </Field>
                  <Field label={t("Processus")} required htmlFor={`${p}-processus`}>
                    <Select
                      id={`${p}-processus`}
                      name="processId"
                      required
                      defaultValue=""
                      options={[{ value: "", label: t("Choisir…") }, ...choix.processus.map((x) => ({ value: x.id, label: x.libelle }))]}
                    />
                  </Field>
                  <Field label={t("Catégorie")} required htmlFor={`${p}-categorie`}>
                    <Select
                      id={`${p}-categorie`}
                      name="categoryCode"
                      required
                      defaultValue=""
                      options={[{ value: "", label: t("Choisir…") }, ...choix.categories.map((x) => ({ value: x.id, label: x.libelle }))]}
                    />
                  </Field>
                  <Field label={t("Gravité estimée")} htmlFor={`${p}-gravite`} hint={t("Échelle de la méthode de l’entité.")}>
                    <Select
                      id={`${p}-gravite`}
                      name="severity"
                      defaultValue=""
                      options={[{ value: "", label: t("Non estimée") }, ...gravites.map((g, k) => ({ value: String(k + 1), label: `${k + 1} · ${g}` }))]}
                    />
                  </Field>
                </div>
                <div className="grid grid-cols-1 gap-space-md sm:grid-cols-3">
                  <Field label={t("Survenue")} required htmlFor={`${p}-survenue`}>
                    <Input id={`${p}-survenue`} name="occurredAt" type="datetime-local" required className="w-full" />
                  </Field>
                  <Field label={t("Détection")} htmlFor={`${p}-detection`}>
                    <Input id={`${p}-detection`} name="detectedAt" type="datetime-local" className="w-full" />
                  </Field>
                  <Field label={t("Prise de connaissance")} htmlFor={`${p}-connaissance`}>
                    <Input id={`${p}-connaissance`} name="knownAt" type="datetime-local" className="w-full" />
                  </Field>
                </div>
                <p className="text-caption text-on-surface-variant">{t("Ordre attendu : survenue ≤ détection ≤ prise de connaissance ≤ déclaration (maintenant).")}</p>
                <div className="flex flex-col gap-space-xs text-body-sm text-on-surface">
                  <label className="flex items-center gap-space-sm">
                    <input type="checkbox" name="personalData" /> {t("Des données personnelles sont concernées")}
                  </label>
                  <label className="flex items-center gap-space-sm">
                    <input type="checkbox" name="sensitive" /> {t("Incident sensible (accès nominatif restreint)")}
                  </label>
                </div>
                <Erreur etat={etat} />
              </>
            ),
          },
        ]}
      />
    </>
  );
}

const CARTE = "rounded-2xl border border-line bg-surface-container-lowest p-space-lg";
const TITRE = "text-body-lg font-semibold text-ink";

/** Qualification d’un incident Déclaré : gravité, risque lié et causes. */
export function QualifierIncident({ incidentId, gravites, risques }: { incidentId: string; gravites: string[]; risques: { id: string; libelle: string }[] }) {
  const t = useT();
  const { etat, soumettre, enCours } = useFormulaire(qualifierIncident, "Incident qualifié");
  return (
    <form onSubmit={soumettre} className={cn(CARTE, "flex flex-col gap-space-md border-warning-line")}>
      <input type="hidden" name="incidentId" value={incidentId} />
      <div>
        <h2 className={TITRE}>{t("Qualifier l’incident")}</h2>
        <p className="mt-0.5 text-body-sm text-on-surface-variant">{t("Gravité, risque lié et causes : la qualification ouvre le traitement.")}</p>
      </div>
      <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
        <Field label={t("Gravité")} required htmlFor="qual-gravite">
          <Select
            id="qual-gravite"
            name="severity"
            required
            defaultValue=""
            options={[{ value: "", label: t("Choisir…") }, ...gravites.map((g, k) => ({ value: String(k + 1), label: `${k + 1} · ${g}` }))]}
          />
        </Field>
        <Field label={t("Risque lié")} htmlFor="qual-risque" hint={t("Le risque reçoit un signal de réévaluation.")}>
          <Select id="qual-risque" name="riskId" defaultValue="" options={[{ value: "", label: t("Aucun") }, ...risques.map((r) => ({ value: r.id, label: r.libelle }))]} />
        </Field>
      </div>
      <Field label={t("Causes")} required htmlFor="qual-causes" hint={t("Une cause par ligne, 20 caractères au moins chacune.")}>
        <Textarea id="qual-causes" name="causes" rows={3} required />
      </Field>
      <Erreur etat={etat} />
      <div className="flex justify-end">
        <Button type="submit" size="sm" icon="fact_check" disabled={enCours}>
          {enCours ? t("Qualification…") : t("Qualifier")}
        </Button>
      </div>
    </form>
  );
}

/** Passage En traitement d’un incident qualifié (transition sans retour). */
export function TraiterIncident({ incidentId }: { incidentId: string }) {
  const t = useT();
  const { etat, soumettre, enCours } = useFormulaire(traiterIncident, "Incident en traitement");
  return (
    <form onSubmit={soumettre} className={cn(CARTE, "flex flex-wrap items-center gap-space-md border-warning-line bg-warning-tint")}>
      <input type="hidden" name="incidentId" value={incidentId} />
      <span aria-hidden className="material-symbols-outlined text-icon-lg text-warning">
        build
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-body-md font-semibold text-ink">{t("Incident qualifié")}</p>
        <p className="text-body-sm text-on-surface-variant">{t("Passez-le En traitement pour engager les actions correctives (transition sans retour).")}</p>
      </div>
      <Button type="submit" size="sm" icon="build" disabled={enCours}>
        {enCours ? "…" : t("Passer En traitement")}
      </Button>
      <div className="basis-full empty:hidden">
        <Erreur etat={etat} />
      </div>
    </form>
  );
}

const ETAT_DECLARATION: Record<string, string> = {
  pending: "À examiner",
  "to-review": "À examiner",
  "to-declare": "À déclarer",
  "not-required": "Non requise",
  countersigned: "Contre-signée",
  declared: "Déclarée",
};

/** Déclarations aux autorités exigées pour l’incident, avec leurs étapes. */
export function DeclarationsIncident({ incident }: { incident: ExtraIncidentApi }) {
  const t = useT();
  return (
    <section className={CARTE}>
      <h2 className={TITRE}>{t("Déclarations aux autorités")}</h2>
      {incident.declarations.length === 0 ? (
        <p className="mt-space-xs text-body-sm text-on-surface-variant">{t("Aucune déclaration exigée pour cet incident.")}</p>
      ) : (
        <ul className="mt-space-sm flex flex-col gap-space-sm">
          {incident.declarations.map((d) => {
            const caches = { incidentId: incident.id, declarationId: d.id };
            const finie = d.statut === "declared" || d.statut === "not-required";
            return (
              <li key={d.id} className="flex flex-col gap-space-xs rounded-xl bg-surface-container-low p-space-md">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-body-sm font-semibold text-ink">{d.autorite}</span>
                  <Badge tone={finie ? "success" : "warning"} size="xs">
                    {t(ETAT_DECLARATION[d.statut] ?? d.statut)}
                  </Badge>
                </div>
                {(d.echeance || d.reference) && (
                  <span className="text-caption text-on-surface-variant">
                    {d.echeance && t("Échéance {echeance}", { echeance: d.echeance })}
                    {d.reference && t(" • accusé {reference}", { reference: d.reference })}
                  </span>
                )}
                {!finie && (
                  <div className="flex flex-wrap gap-2">
                    {d.statut !== "to-declare" && d.statut !== "countersigned" && (
                      <Operation
                        titre={t("À déclarer")}
                        description={t("La déclaration à {autorite} est requise.", { autorite: d.autorite })}
                        action={avancerDeclaration}
                        caches={{ ...caches, etape: "a-declarer" }}
                        envoi={t("Confirmer")}
                        iconeEnvoi="flag"
                        toast={t("Déclaration à faire")}
                        declencheur={(o) => (
                          <button type="button" className={PETIT_BOUTON_OPERATION} onClick={o}>
                            {t("À déclarer")}
                          </button>
                        )}
                      />
                    )}
                    {d.statut !== "countersigned" && (
                      <Operation
                        titre={t("Déclaration non requise")}
                        description={t("Aucune déclaration à {autorite} pour cet incident.", { autorite: d.autorite })}
                        action={avancerDeclaration}
                        caches={{ ...caches, etape: "non-requise" }}
                        envoi={t("Confirmer")}
                        iconeEnvoi="block"
                        toast={t("Déclaration non requise")}
                        declencheur={(o) => (
                          <button type="button" className={PETIT_BOUTON_OPERATION} onClick={o}>
                            {t("Non requise")}
                          </button>
                        )}
                      >
                        <Motif id={`nr-${d.id}`} />
                      </Operation>
                    )}
                    {d.statut === "to-declare" && (
                      <Operation
                        titre={t("Contre-signer")}
                        description={t("La contre-signature doit venir d’une autre personne que l’auteur.")}
                        action={avancerDeclaration}
                        caches={{ ...caches, etape: "contresigner" }}
                        envoi={t("Contre-signer")}
                        iconeEnvoi="draw"
                        toast={t("Déclaration contre-signée")}
                        declencheur={(o) => (
                          <button type="button" className={PETIT_BOUTON_OPERATION} onClick={o}>
                            {t("Contre-signer")}
                          </button>
                        )}
                      />
                    )}
                    {(d.statut === "to-declare" || d.statut === "countersigned") && (
                      <Operation
                        titre={t("Consigner la déclaration")}
                        description={t("Déclaration faite à {autorite} hors de l’outil.", { autorite: d.autorite })}
                        action={avancerDeclaration}
                        caches={{ ...caches, etape: "declaree" }}
                        envoi={t("Consigner")}
                        iconeEnvoi="task_alt"
                        toast={t("Déclaration consignée")}
                        declencheur={(o) => (
                          <button type="button" className={PETIT_BOUTON_OPERATION} onClick={o}>
                            {t("Déclarée")}
                          </button>
                        )}
                      >
                        <Field label={t("Date et heure de la déclaration")} required htmlFor={`dd-${d.id}`}>
                          <Input id={`dd-${d.id}`} name="declaredAt" type="datetime-local" required className="w-full" />
                        </Field>
                        <Field label={t("Canal")} required htmlFor={`dc-${d.id}`} hint={t("Portail, courrier, e-mail…")}>
                          <Input id={`dc-${d.id}`} name="channel" required className="w-full" />
                        </Field>
                        <Field label={t("Référence d’accusé de réception")} htmlFor={`dr-${d.id}`}>
                          <Input id={`dr-${d.id}`} name="reference" className="w-full" />
                        </Field>
                      </Operation>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** Clôture : proposition (cause racine, retour d’expérience), validation par une autre personne, réouverture. */
export function ClotureIncident({ incident }: { incident: ExtraIncidentApi }) {
  const t = useT();
  const statut = incident.statutApi;
  if (statut !== "treating" && statut !== "closure-proposed" && statut !== "closed") return null;
  const caches = { incidentId: incident.id };
  const c = incident.cloture;
  const aValider = statut === "closure-proposed";
  return (
    <section className={cn(CARTE, aValider && "border-warning-line")}>
      <div className="flex flex-wrap items-center gap-space-sm">
        <h2 className={cn(TITRE, "flex-1")}>{statut === "closed" ? t("Clôture") : aValider ? t("Clôture proposée") : t("Clôturer l’incident")}</h2>
        {aValider && (
          <Badge tone="warning" size="sm">
            {t("À valider")}
          </Badge>
        )}
      </div>
      {c ? (
        <div className="mt-space-sm flex flex-col gap-space-xs text-body-sm text-on-surface">
          <p>
            <strong>{t("Cause racine :")}</strong> {c.causeRacine}
          </p>
          {c.retex && (
            <p>
              <strong>{t("Retour d’expérience :")}</strong> {c.retex}
            </p>
          )}
          <p className="text-caption text-on-surface-variant">
            {t("Proposée par {proposePar}", { proposePar: c.proposePar })}
            {c.proposeLe && t(" le {d}", { d: c.proposeLe })}
            {c.valideePar && t(" • validée par {valideePar}", { valideePar: c.valideePar })}
          </p>
        </div>
      ) : (
        <p className="mt-space-xs text-body-sm text-on-surface-variant">{t("Proposez la clôture quand les actions correctives sont terminées, avec la cause racine et le retour d’expérience.")}</p>
      )}
      <div className="mt-space-md flex flex-wrap justify-end gap-2">
        {statut === "treating" && (
          <Operation
            titre={t("Proposer la clôture")}
            description={t("La clôture est validée par une autre personne que vous.")}
            action={proposerCloture}
            caches={caches}
            envoi={t("Proposer")}
            iconeEnvoi="task_alt"
            toast={t("Clôture proposée")}
            declencheur={(o) => (
              <Button type="button" size="sm" icon="task_alt" onClick={o}>
                {t("Proposer la clôture")}
              </Button>
            )}
          >
            <Field label={t("Cause racine")} required htmlFor="pc-cause" hint={t("100 caractères au moins.")}>
              <Textarea id="pc-cause" name="rootCause" rows={4} required minLength={100} />
            </Field>
            <Field label={t("Retour d’expérience")} htmlFor="pc-retex" hint={t("Obligatoire (100 caractères) pour les deux gravités les plus hautes.")}>
              <Textarea id="pc-retex" name="lessons" rows={3} />
            </Field>
          </Operation>
        )}
        {aValider && (
          <Operation
            titre={t("Valider la clôture")}
            description={t("L’incident passera Clos. La validation ne peut pas venir de la personne qui a proposé la clôture.")}
            action={validerCloture}
            caches={caches}
            envoi={t("Valider")}
            iconeEnvoi="verified"
            toast={t("Incident clos")}
            declencheur={(o) => (
              <Button type="button" size="sm" icon="verified" onClick={o}>
                {t("Valider la clôture")}
              </Button>
            )}
          />
        )}
        {statut === "closed" && (
          <Operation
            titre={t("Rouvrir l’incident")}
            description={t("L’incident repasse En traitement.")}
            action={rouvrirIncident}
            caches={caches}
            envoi={t("Rouvrir")}
            iconeEnvoi="undo"
            toast={t("Incident rouvert")}
            declencheur={(o) => (
              <button type="button" className={PETIT_BOUTON_OPERATION} onClick={o}>
                {t("Rouvrir")}
              </button>
            )}
          >
            <Motif id="ri-motif" />
          </Operation>
        )}
      </div>
    </section>
  );
}

/** Rattachement d’une action corrective ouverte (suivie dans Mes actions). */
export function RattacherActionIncident({
  incident,
  actions,
  declencheur,
}: {
  incident: ExtraIncidentApi;
  actions: { id: string; libelle: string }[];
  declencheur: (ouvrir: () => void) => ReactNode;
}) {
  const t = useT();
  const disponibles = actions.filter((a) => !incident.actions.includes(a.id));
  return (
    <Operation
      titre={t("Rattacher une action")}
      description={t("Action corrective suivie dans Mes actions.")}
      action={lierActionIncident}
      caches={{ incidentId: incident.id }}
      envoi={t("Rattacher")}
      iconeEnvoi="link"
      toast={t("Action rattachée")}
      declencheur={declencheur}
    >
      <Field label={t("Action")} required htmlFor="li-action" hint={disponibles.length ? undefined : t("Aucune action ouverte à rattacher : créez-la d’abord dans Mes actions.")}>
        <Select
          id="li-action"
          name="actionId"
          required
          defaultValue=""
          options={[{ value: "", label: t("Choisir…") }, ...disponibles.map((a) => ({ value: a.id, label: a.libelle }))]}
          className="w-full"
        />
      </Field>
    </Operation>
  );
}

const taillePiece = (o: number) => (o >= 1024 * 1024 ? `${(o / 1024 / 1024).toFixed(1).replace(".", ",")} Mo` : `${Math.max(1, Math.round(o / 1024))} Ko`);

/** Pièces jointes de l’incident : une vignette par pièce et le dépôt d’une nouvelle (JPEG, PNG ou PDF, 10 Mo, 5 pièces). */
export function PiecesIncident({ incident }: { incident: ExtraIncidentApi }) {
  const t = useT();
  const { etat, soumettre, enCours } = useFormulaire(joindrePieceIncident, "Pièce jointe");
  const pleine = incident.pieces.length >= 5;
  const close = incident.statutApi === "closed";
  return (
    <section className={CARTE}>
      <div className="flex flex-wrap items-baseline justify-between gap-space-sm">
        <h2 className={TITRE}>{t("{n} pièce(s) sur 5 possibles", { n: incident.pieces.length })}</h2>
        <span className="text-caption text-on-surface-variant">{t("JPEG, PNG ou PDF, 10 Mo au plus chacune")}</span>
      </div>
      <ul className="mt-space-md grid grid-cols-1 gap-space-md sm:grid-cols-2 xl:grid-cols-3">
        {incident.pieces.map((p) => {
          const pdf = p.type === "application/pdf";
          return (
            <li key={p.id} className="overflow-hidden rounded-xl border border-line">
              <div className={cn("flex h-24 items-center justify-center", pdf ? "bg-error-container/30" : "bg-forest-tint")}>
                <span aria-hidden className={cn("material-symbols-outlined text-icon-xl", pdf ? "text-error" : "text-primary-container")}>
                  {pdf ? "picture_as_pdf" : "image"}
                </span>
              </div>
              <div className="p-space-sm">
                <p className="truncate text-body-sm font-semibold text-ink" title={p.nom}>
                  {p.nom}
                </p>
                <p className="text-caption text-on-surface-variant">
                  {[pdf ? "PDF" : p.type.replace("image/", "").toUpperCase(), p.taille ? taillePiece(p.taille) : "", p.ajouteLe].filter(Boolean).join(" · ")}
                </p>
                <a href={`/risques/incidents/${incident.id}/pieces/${p.id}`} className="mt-space-xs inline-flex items-center gap-0.5 text-body-sm font-semibold text-primary-container hover:underline">
                  <span aria-hidden className="material-symbols-outlined text-icon-sm">
                    download
                  </span>
                  {t("Télécharger")}
                </a>
              </div>
            </li>
          );
        })}
        {!pleine && !close && (
          <li className="rounded-xl border-2 border-dashed border-outline-variant">
            <form key={etat.envoi ?? 0} onSubmit={soumettre} className="flex h-full min-h-44 flex-col items-center justify-center gap-space-xs p-space-md text-center">
              <input type="hidden" name="incidentId" value={incident.id} />
              <span aria-hidden className="material-symbols-outlined text-icon-xl text-primary-container">
                upload_file
              </span>
              <label htmlFor={`piece-${incident.id}`} className="text-body-sm font-semibold text-forest-darker">
                {t("Joindre une pièce")}
              </label>
              <Input id={`piece-${incident.id}`} name="fichier" type="file" accept="image/jpeg,image/png,application/pdf" required className="w-full text-caption" />
              <Button type="submit" size="sm" variant="secondary" icon="attach_file" disabled={enCours}>
                {enCours ? t("Envoi…") : t("Joindre")}
              </Button>
            </form>
          </li>
        )}
      </ul>
      {incident.pieces.length === 0 && (pleine || close) && <p className="mt-space-sm text-body-sm text-on-surface-variant">{t("Aucune pièce jointe.")}</p>}
      <div className="mt-space-sm empty:hidden">
        <Erreur etat={etat} />
      </div>
    </section>
  );
}
