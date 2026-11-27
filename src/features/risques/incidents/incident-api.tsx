"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { Badge, Button, Field, Input, Modal, Select, Textarea, useToast } from "@/components/ui";
import type { ChoixIncident } from "@/lib/api/risques-incidents-reels";
import type { ExtraIncidentApi } from "@/types/risques-incidents";
import { Motif, Operation, PETIT_BOUTON_OPERATION } from "../operation";
import { avancerDeclaration, declarerIncident, lierActionIncident, proposerCloture, qualifierIncident, rouvrirIncident, traiterIncident, validerCloture, type EtatIncident } from "./actions-incident";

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
  return { etat, soumettre, enCours };
}

/** Bouton « Déclarer un incident » et sa modale (`POST /incidents`). */
export function DeclarerIncidentApi({ choix, className }: { choix: ChoixIncident; className: string }) {
  const [ouvert, setOuvert] = useState(false);
  const [entite, setEntite] = useState(choix.entites[0]?.id ?? "");
  const { etat, soumettre, enCours } = useFormulaire(declarerIncident, "Incident déclaré", () => setOuvert(false));
  const gravites = choix.gravites[entite] ?? [];
  return (
    <>
      <button type="button" className={className} onClick={() => setOuvert(true)}>
        <span className="material-symbols-outlined text-icon-md">add_alert</span>
        <span>Déclarer un incident</span>
      </button>
      <Modal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title="Déclarer un incident"
        description="Événement de risque opérationnel, perte avérée ou quasi-incident. La qualification (causes, pertes, risques liés) vient ensuite."
        footer={
          <>
            <Button variant="ghost" type="button" onClick={() => setOuvert(false)}>
              Annuler
            </Button>
            <Button icon="send" type="submit" form="form-incident-api" disabled={enCours}>
              {enCours ? "Déclaration…" : "Déclarer"}
            </Button>
          </>
        }
      >
        <form id="form-incident-api" key={etat.envoi ?? 0} onSubmit={soumettre} className="flex flex-col gap-space-md">
          <Field label="Description" required htmlFor="inc-description" hint="20 caractères au moins : circonstances, impacts constatés, premières mesures.">
            <Textarea id="inc-description" name="description" rows={3} required minLength={20} />
          </Field>
          <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
            <Field label="Entité" required htmlFor="inc-entite">
              <Select id="inc-entite" name="entityId" value={entite} onChange={(e) => setEntite(e.target.value)} options={choix.entites.map((x) => ({ value: x.id, label: x.libelle }))} />
            </Field>
            <Field label="Processus" required htmlFor="inc-processus">
              <Select id="inc-processus" name="processId" required defaultValue="" options={[{ value: "", label: "Choisir…" }, ...choix.processus.map((x) => ({ value: x.id, label: x.libelle }))]} />
            </Field>
            <Field label="Catégorie" required htmlFor="inc-categorie">
              <Select
                id="inc-categorie"
                name="categoryCode"
                required
                defaultValue=""
                options={[{ value: "", label: "Choisir…" }, ...choix.categories.map((x) => ({ value: x.id, label: x.libelle }))]}
              />
            </Field>
            <Field label="Gravité estimée" htmlFor="inc-gravite" hint="Échelle de la méthode de l’entité.">
              <Select
                id="inc-gravite"
                name="severity"
                defaultValue=""
                options={[{ value: "", label: "Non estimée" }, ...gravites.map((g, k) => ({ value: String(k + 1), label: `${k + 1} — ${g}` }))]}
              />
            </Field>
          </div>
          <div className="grid grid-cols-1 gap-space-md sm:grid-cols-3">
            <Field label="Survenue" required htmlFor="inc-survenue">
              <Input id="inc-survenue" name="occurredAt" type="datetime-local" required className="w-full" />
            </Field>
            <Field label="Détection" htmlFor="inc-detection">
              <Input id="inc-detection" name="detectedAt" type="datetime-local" className="w-full" />
            </Field>
            <Field label="Prise de connaissance" htmlFor="inc-connaissance">
              <Input id="inc-connaissance" name="knownAt" type="datetime-local" className="w-full" />
            </Field>
          </div>
          <p className="text-caption text-on-surface-variant">Ordre attendu : survenue ≤ détection ≤ prise de connaissance ≤ déclaration (maintenant).</p>
          <div className="flex flex-col gap-space-xs text-body-sm text-on-surface">
            <label className="flex items-center gap-space-sm">
              <input type="checkbox" name="personalData" /> Des données personnelles sont concernées
            </label>
            <label className="flex items-center gap-space-sm">
              <input type="checkbox" name="sensitive" /> Incident sensible (accès nominatif restreint)
            </label>
          </div>
          <Erreur etat={etat} />
        </form>
      </Modal>
    </>
  );
}

/** Suivi d'un incident de l'API dans son tiroir : qualification, traitement, actions, déclarations, clôture et réouverture. */
export function SuiviIncidentApi({
  incident,
  gravites,
  risques,
  actions,
}: {
  incident: ExtraIncidentApi;
  gravites: string[];
  risques: { id: string; libelle: string }[];
  actions: { id: string; libelle: string }[];
}) {
  const { id, statutApi } = incident;
  return (
    <>
      {statutApi === "declared" && <Qualification incidentId={id} gravites={gravites} risques={risques} />}
      {statutApi === "qualified" && <Traitement incidentId={id} />}
      {incident.declarations.length > 0 && <Declarations incident={incident} />}
      {(statutApi === "treating" || statutApi === "closure-proposed" || statutApi === "closed") && <Cloture incident={incident} actions={actions} />}
    </>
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

function Declarations({ incident }: { incident: ExtraIncidentApi }) {
  return (
    <div className="space-y-space-sm rounded-lg border border-outline-variant/40 p-space-md">
      <h3 className="font-label-md text-label-md font-semibold text-primary">Déclarations aux autorités</h3>
      <ul className="flex flex-col gap-2">
        {incident.declarations.map((d) => {
          const caches = { incidentId: incident.id, declarationId: d.id };
          const finie = d.statut === "declared" || d.statut === "not-required";
          return (
            <li key={d.id} className="flex flex-col gap-2 rounded-lg bg-surface-container-low p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-label-sm text-label-sm font-semibold text-on-surface">{d.autorite}</span>
                <Badge tone={finie ? "success" : "warning"} size="xs">
                  {ETAT_DECLARATION[d.statut] ?? d.statut}
                </Badge>
              </div>
              <span className="font-caption text-caption text-on-surface-variant">
                {d.echeance && `Échéance ${d.echeance}`}
                {d.reference && ` • accusé ${d.reference}`}
              </span>
              {!finie && (
                <div className="flex flex-wrap gap-2">
                  {d.statut !== "to-declare" && d.statut !== "countersigned" && (
                    <Operation
                      titre="À déclarer"
                      description={`La déclaration à ${d.autorite} est requise.`}
                      action={avancerDeclaration}
                      caches={{ ...caches, etape: "a-declarer" }}
                      envoi="Confirmer"
                      iconeEnvoi="flag"
                      toast="Déclaration à faire"
                      declencheur={(o) => (
                        <button type="button" className={PETIT_BOUTON_OPERATION} onClick={o}>
                          À déclarer
                        </button>
                      )}
                    />
                  )}
                  {d.statut !== "countersigned" && (
                    <Operation
                      titre="Déclaration non requise"
                      description={`Aucune déclaration à ${d.autorite} pour cet incident.`}
                      action={avancerDeclaration}
                      caches={{ ...caches, etape: "non-requise" }}
                      envoi="Confirmer"
                      iconeEnvoi="block"
                      toast="Déclaration non requise"
                      declencheur={(o) => (
                        <button type="button" className={PETIT_BOUTON_OPERATION} onClick={o}>
                          Non requise
                        </button>
                      )}
                    >
                      <Motif id={`nr-${d.id}`} />
                    </Operation>
                  )}
                  {d.statut === "to-declare" && (
                    <Operation
                      titre="Contre-signer"
                      description="La contre-signature doit venir d’une autre personne que l’auteur."
                      action={avancerDeclaration}
                      caches={{ ...caches, etape: "contresigner" }}
                      envoi="Contre-signer"
                      iconeEnvoi="draw"
                      toast="Déclaration contre-signée"
                      declencheur={(o) => (
                        <button type="button" className={PETIT_BOUTON_OPERATION} onClick={o}>
                          Contre-signer
                        </button>
                      )}
                    />
                  )}
                  {(d.statut === "to-declare" || d.statut === "countersigned") && (
                    <Operation
                      titre="Consigner la déclaration"
                      description={`Déclaration faite à ${d.autorite} hors de l’outil.`}
                      action={avancerDeclaration}
                      caches={{ ...caches, etape: "declaree" }}
                      envoi="Consigner"
                      iconeEnvoi="task_alt"
                      toast="Déclaration consignée"
                      declencheur={(o) => (
                        <button type="button" className={PETIT_BOUTON_OPERATION} onClick={o}>
                          Déclarée
                        </button>
                      )}
                    >
                      <Field label="Date et heure de la déclaration" required htmlFor={`dd-${d.id}`}>
                        <Input id={`dd-${d.id}`} name="declaredAt" type="datetime-local" required className="w-full" />
                      </Field>
                      <Field label="Canal" required htmlFor={`dc-${d.id}`} hint="Portail, courrier, e-mail…">
                        <Input id={`dc-${d.id}`} name="channel" required className="w-full" />
                      </Field>
                      <Field label="Référence d’accusé de réception" htmlFor={`dr-${d.id}`}>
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
    </div>
  );
}

function Cloture({ incident, actions }: { incident: ExtraIncidentApi; actions: { id: string; libelle: string }[] }) {
  const caches = { incidentId: incident.id };
  const c = incident.cloture;
  const disponibles = actions.filter((a) => !incident.actions.includes(a.id));
  return (
    <div className="space-y-space-sm rounded-lg border border-outline-variant/40 p-space-md">
      <h3 className="font-label-md text-label-md font-semibold text-primary">Traitement et clôture</h3>
      {incident.actions.length > 0 && (
        <p className="text-body-sm text-on-surface-variant">Actions rattachées : {incident.actions.map((a) => actions.find((x) => x.id === a)?.libelle ?? a).join(" • ")}</p>
      )}
      {c && (
        <div className="rounded-lg bg-surface-container-low p-3 text-body-sm text-on-surface">
          <p>
            <strong>Cause racine :</strong> {c.causeRacine}
          </p>
          {c.retex && (
            <p className="mt-1">
              <strong>Retour d’expérience :</strong> {c.retex}
            </p>
          )}
          <p className="mt-1 font-caption text-caption text-on-surface-variant">
            Proposée par {c.proposePar}
            {c.proposeLe && ` le ${c.proposeLe}`}
            {c.valideePar && ` • validée par ${c.valideePar}`}
          </p>
        </div>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        {incident.statutApi === "treating" && disponibles.length > 0 && (
          <Operation
            titre="Rattacher une action"
            description="Action corrective suivie dans Mes actions."
            action={lierActionIncident}
            caches={caches}
            envoi="Rattacher"
            iconeEnvoi="link"
            toast="Action rattachée"
            declencheur={(o) => (
              <button type="button" className={PETIT_BOUTON_OPERATION} onClick={o}>
                Rattacher une action
              </button>
            )}
          >
            <Field label="Action" required htmlFor="li-action">
              <Select
                id="li-action"
                name="actionId"
                required
                defaultValue=""
                options={[{ value: "", label: "Choisir…" }, ...disponibles.map((a) => ({ value: a.id, label: a.libelle }))]}
                className="w-full"
              />
            </Field>
          </Operation>
        )}
        {incident.statutApi === "treating" && (
          <Operation
            titre="Proposer la clôture"
            description="La clôture est validée par une autre personne que vous."
            action={proposerCloture}
            caches={caches}
            envoi="Proposer"
            iconeEnvoi="task_alt"
            toast="Clôture proposée"
            declencheur={(o) => (
              <Button type="button" size="sm" icon="task_alt" onClick={o}>
                Proposer la clôture
              </Button>
            )}
          >
            <Field label="Cause racine" required htmlFor="pc-cause" hint="100 caractères au moins.">
              <Textarea id="pc-cause" name="rootCause" rows={4} required minLength={100} />
            </Field>
            <Field label="Retour d’expérience" htmlFor="pc-retex" hint="Obligatoire (100 caractères) pour les deux gravités les plus hautes.">
              <Textarea id="pc-retex" name="lessons" rows={3} />
            </Field>
          </Operation>
        )}
        {incident.statutApi === "closure-proposed" && (
          <Operation
            titre="Valider la clôture"
            description="L’incident passera Clos. La validation ne peut pas venir de la personne qui a proposé la clôture."
            action={validerCloture}
            caches={caches}
            envoi="Valider"
            iconeEnvoi="verified"
            toast="Incident clos"
            declencheur={(o) => (
              <Button type="button" size="sm" icon="verified" onClick={o}>
                Valider la clôture
              </Button>
            )}
          />
        )}
        {incident.statutApi === "closed" && (
          <Operation
            titre="Rouvrir l’incident"
            description="L’incident repasse En traitement."
            action={rouvrirIncident}
            caches={caches}
            envoi="Rouvrir"
            iconeEnvoi="undo"
            toast="Incident rouvert"
            declencheur={(o) => (
              <button type="button" className={PETIT_BOUTON_OPERATION} onClick={o}>
                Rouvrir
              </button>
            )}
          >
            <Motif id="ri-motif" />
          </Operation>
        )}
      </div>
    </div>
  );
}

function Qualification({ incidentId, gravites, risques }: { incidentId: string; gravites: string[]; risques: { id: string; libelle: string }[] }) {
  const { etat, soumettre, enCours } = useFormulaire(qualifierIncident, "Incident qualifié");
  return (
    <form onSubmit={soumettre} className="space-y-space-sm rounded-lg border border-outline-variant/40 p-space-md">
      <input type="hidden" name="incidentId" value={incidentId} />
      <h3 className="font-label-md text-label-md font-semibold text-primary">Qualifier l’incident</h3>
      <div className="grid grid-cols-1 gap-space-sm sm:grid-cols-2">
        <Field label="Gravité" required htmlFor="qual-gravite">
          <Select
            id="qual-gravite"
            name="severity"
            required
            defaultValue=""
            options={[{ value: "", label: "Choisir…" }, ...gravites.map((g, k) => ({ value: String(k + 1), label: `${k + 1} — ${g}` }))]}
          />
        </Field>
        <Field label="Risque lié" htmlFor="qual-risque" hint="Le risque reçoit un signal de réévaluation.">
          <Select id="qual-risque" name="riskId" defaultValue="" options={[{ value: "", label: "Aucun" }, ...risques.map((r) => ({ value: r.id, label: r.libelle }))]} />
        </Field>
      </div>
      <Field label="Causes" required htmlFor="qual-causes" hint="Une cause par ligne, 20 caractères au moins chacune.">
        <Textarea id="qual-causes" name="causes" rows={3} required />
      </Field>
      <Erreur etat={etat} />
      <div className="flex justify-end">
        <Button type="submit" size="sm" icon="fact_check" disabled={enCours}>
          {enCours ? "Qualification…" : "Qualifier"}
        </Button>
      </div>
    </form>
  );
}

function Traitement({ incidentId }: { incidentId: string }) {
  const { etat, soumettre, enCours } = useFormulaire(traiterIncident, "Incident en traitement");
  return (
    <form onSubmit={soumettre} className="flex flex-col gap-space-sm rounded-lg border border-outline-variant/40 p-space-md">
      <input type="hidden" name="incidentId" value={incidentId} />
      <p className="text-body-sm text-on-surface-variant">Incident qualifié : passez-le En traitement pour engager les actions correctives (transition sans retour).</p>
      <Erreur etat={etat} />
      <div className="flex justify-end">
        <Button type="submit" size="sm" icon="build" disabled={enCours}>
          {enCours ? "…" : "Passer En traitement"}
        </Button>
      </div>
    </form>
  );
}
