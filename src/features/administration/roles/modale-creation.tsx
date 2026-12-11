"use client";

import { useState, type FormEvent } from "react";
import { Checkbox, Field, Input, Modal, Select, Textarea } from "@/components/ui";
import type { NiveauRisque } from "@/types/commun";
import { CRITICITE } from "./catalogue";
import { useRoles } from "./contexte";
import { useT } from "@/i18n/client";

/** Modale « Créer un rôle » : le rôle est ajouté localement au catalogue, sans membre. */
export function ModaleCreationRole() {
  const t = useT();
  const { creationOuverte, fermerCreation, donnees } = useRoles();
  return (
    <Modal
      open={creationOuverte}
      onClose={fermerCreation}
      title={t("Créer un rôle")}
      description={
        donnees.api
          ? t("Le rôle est créé sans membre, avec les droits du modèle ; affectez-le ensuite depuis la fiche utilisateur.")
          : t("Le rôle est créé sans membre ; sa matrice reste modifiable puis soumise à double validation.")
      }
    >
      {creationOuverte && <FormulaireRole />}
    </Modal>
  );
}

function FormulaireRole() {
  const t = useT();
  const { roles, donnees, creer, fermerCreation, enCours } = useRoles();
  /** En mode API, périmètre et criticité ne sont pas des attributs du rôle (périmètre = affectation, criticité = déduite). */
  const api = Boolean(donnees.api);
  const [libelle, setLibelle] = useState("");
  const [description, setDescription] = useState("");
  const [criticite, setCriticite] = useState<NiveauRisque>("modere");
  const [modeleId, setModeleId] = useState("");
  const [perimetre, setPerimetre] = useState<string[]>([]);
  const [soumis, setSoumis] = useState(false);

  const nom = libelle.trim();
  const erreurLibelle = !nom ? "Le libellé est obligatoire." : roles.some((r) => r.libelle.toLowerCase() === nom.toLowerCase()) ? "Un rôle porte déjà ce libellé." : null;
  const erreurPerimetre = !api && perimetre.length === 0 ? "Choisissez au moins une entité." : null;

  const valider = (e: FormEvent) => {
    e.preventDefault();
    setSoumis(true);
    if (erreurLibelle || erreurPerimetre) return;
    creer({ libelle: nom, description: description.trim(), criticite, perimetre, modeleId });
  };

  return (
    <form onSubmit={valider} noValidate className="flex flex-col gap-space-md">
      <Field label={t("Libellé du rôle")} required htmlFor="role-libelle" error={soumis && erreurLibelle}>
        <Input
          id="role-libelle"
          value={libelle}
          onChange={(e) => setLibelle(e.target.value)}
          placeholder={t("Ex. Correspondant LCB-FT filiale")}
          invalid={soumis && Boolean(erreurLibelle)}
          autoFocus
        />
      </Field>
      <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
        <Field label={t("Modèle de départ")} htmlFor="role-modele" hint={t("La matrice du modèle est recopiée.")}>
          <Select
            id="role-modele"
            value={modeleId}
            onChange={(e) => setModeleId(e.target.value)}
            options={[{ value: "", label: t("Socle lecture seule") }, ...roles.map((r) => ({ value: r.id, label: r.libelle }))]}
          />
        </Field>
        {!api && (
          <Field label={t("Criticité")} htmlFor="role-criticite">
            <Select
              id="role-criticite"
              value={criticite}
              onChange={(e) => setCriticite(e.target.value as NiveauRisque)}
              options={(Object.keys(CRITICITE) as NiveauRisque[]).map((n) => ({ value: n, label: CRITICITE[n].libelle }))}
            />
          </Field>
        )}
      </div>
      {api && !donnees.api?.rolesPersonnalises && (
        <p role="alert" className="rounded-lg border border-warning-line bg-warning-tint p-space-sm text-body-sm text-on-surface">
          {t("L’Édition {edition} ne permet que les rôles par défaut : la création sera refusée.", { edition: donnees.api?.edition })}
        </p>
      )}
      <fieldset hidden={api} className="flex flex-col gap-1">
        <legend className="mb-1 text-label-sm text-on-surface-variant">
          {t("Périmètre")} <span className="text-error">*</span>
        </legend>
        <div className="flex flex-wrap gap-x-space-lg gap-y-2">
          {donnees.entites.map((entite) => (
            <Checkbox key={entite} label={entite} checked={perimetre.includes(entite)} onChange={(e) => setPerimetre((p) => (e.target.checked ? [...p, entite] : p.filter((x) => x !== entite)))} />
          ))}
        </div>
        {soumis && erreurPerimetre && <p className="text-label-sm text-danger">{erreurPerimetre}</p>}
      </fieldset>
      <Field label={t("Description")} htmlFor="role-description">
        <Textarea id="role-description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder={t("Missions couvertes, limites et justification réglementaire.")} />
      </Field>
      <div className="-mx-space-xl -mb-space-lg mt-space-sm flex items-center justify-end gap-space-sm border-t border-line px-space-xl py-space-md">
        <button
          type="button"
          onClick={fermerCreation}
          className="h-control-sm rounded border border-outline-variant/70 bg-surface-container-low px-space-md font-label-md text-label-sm font-medium text-on-surface transition-colors hover:bg-surface-container"
        >
          {t("Annuler")}
        </button>
        <button
          type="submit"
          disabled={enCours}
          className="flex h-control-sm items-center gap-1.5 rounded bg-primary-container px-space-md font-label-md text-label-sm font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary"
        >
          <span className="material-symbols-outlined text-icon-sm">add_moderator</span>
          {enCours ? t("Création…") : t("Créer le rôle")}
        </button>
      </div>
    </form>
  );
}
