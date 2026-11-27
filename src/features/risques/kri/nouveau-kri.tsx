"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { Button, Field, Input, Modal, Select, Textarea, useToast } from "@/components/ui";
import { creerKri, type EtatKri } from "./actions-kri";

export type ChoixNouveauKri = {
  risques: { id: string; libelle: string; entityId: string }[];
  responsables: { id: string; nom: string }[];
};

const UNITES = [
  { value: "number", label: "Nombre" },
  { value: "percent", label: "Pourcentage (%)" },
  { value: "ratio", label: "Ratio" },
  { value: "days", label: "Jours" },
  { value: "amount", label: "Montant" },
];

const FREQUENCES = [
  { value: "daily", label: "Quotidienne" },
  { value: "weekly", label: "Hebdomadaire" },
  { value: "monthly", label: "Mensuelle" },
  { value: "quarterly", label: "Trimestrielle" },
  { value: "semiannual", label: "Semestrielle" },
  { value: "annual", label: "Annuelle" },
];

/** Bouton « Nouvel indicateur » et sa modale (`POST /kris`). */
export function NouveauKri({ choix, className }: { choix: ChoixNouveauKri; className: string }) {
  const toast = useToast();
  const [ouvert, setOuvert] = useState(false);
  const [riskId, setRiskId] = useState("");
  const [sens, setSens] = useState("higher-worse");
  const [etat, agir, enCours] = useActionState<EtatKri, FormData>(async (precedent, form) => {
    const suivant = await creerKri(precedent, form);
    if (suivant.ok) {
      setOuvert(false);
      toast({ title: "Indicateur créé", description: suivant.ok, tone: "success" });
    }
    return suivant;
  }, {});
  const risque = choix.risques.find((r) => r.id === riskId);
  // Soumission sans réinitialisation du formulaire : les champs restent remplis si l'API refuse.
  const soumettre = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    startTransition(() => agir(form));
  };
  const haut = sens === "higher-worse";
  return (
    <>
      <button type="button" className={className} onClick={() => setOuvert(true)}>
        <span className="material-symbols-outlined text-icon-md">add</span>
        <span>Nouvel indicateur</span>
      </button>
      <Modal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title="Définir un indicateur clé de risque"
        description="Le KRI est créé en Brouillon ; ses seuils (version 1) doivent être approuvés par une autre personne pour qu’il devienne actif et mesurable."
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setOuvert(false)}>
              Annuler
            </Button>
            <Button type="submit" form="form-nouveau-kri" icon="add" disabled={enCours}>
              {enCours ? "Création…" : "Créer l’indicateur"}
            </Button>
          </>
        }
      >
        <form id="form-nouveau-kri" key={etat.envoi ?? 0} onSubmit={soumettre} className="flex flex-col gap-space-md">
          <input type="hidden" name="entityId" value={risque?.entityId ?? ""} />
          <Field label="Libellé" required htmlFor="kri-nom">
            <Input id="kri-nom" name="name" required minLength={3} maxLength={120} placeholder="Taux de virements urgents sans double validation" className="w-full" />
          </Field>
          <Field label="Risque suivi" required htmlFor="kri-risque" hint="L’indicateur est rattaché à l’entité du risque.">
            <Select
              id="kri-risque"
              name="riskId"
              required
              value={riskId}
              onChange={(e) => setRiskId(e.target.value)}
              options={[{ value: "", label: "Choisir…" }, ...choix.risques.map((r) => ({ value: r.id, label: r.libelle }))]}
            />
          </Field>
          <Field label="Formule (documentation)" htmlFor="kri-formule" hint="10 caractères au moins ; jamais calculée par l’application.">
            <Textarea id="kri-formule" name="formula" rows={2} placeholder="Virements urgents sans seconde validation / virements urgents du mois" />
          </Field>
          <div className="grid grid-cols-1 gap-space-md sm:grid-cols-3">
            <Field label="Unité" htmlFor="kri-unite">
              <Select id="kri-unite" name="unit" defaultValue="percent" options={UNITES} />
            </Field>
            <Field label="Fréquence" htmlFor="kri-frequence">
              <Select id="kri-frequence" name="frequency" defaultValue="monthly" options={FREQUENCES} />
            </Field>
            <Field label="Délai de saisie (jours)" htmlFor="kri-delai" hint="0 à 30 après la période.">
              <Input id="kri-delai" name="entryDelayDays" type="number" min={0} max={30} defaultValue={5} className="w-full" />
            </Field>
          </div>
          <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
            <Field label="Responsable de la mesure" required htmlFor="kri-resp">
              <Select id="kri-resp" name="ownerId" required defaultValue="" options={[{ value: "", label: "Choisir…" }, ...choix.responsables.map((u) => ({ value: u.id, label: u.nom }))]} />
            </Field>
            <Field label="Source de la donnée" htmlFor="kri-source">
              <Input id="kri-source" name="source" placeholder="Core banking — journal des virements" className="w-full" />
            </Field>
          </div>
          <fieldset className="flex flex-col gap-space-md rounded-lg border border-outline-variant/60 p-space-md">
            <legend className="px-1 font-label-md text-label-md font-semibold text-on-surface">Seuils (version 1)</legend>
            <Field label="Sens défavorable" htmlFor="kri-sens">
              <Select
                id="kri-sens"
                name="direction"
                value={sens}
                onChange={(e) => setSens(e.target.value)}
                options={[
                  { value: "higher-worse", label: "Une hausse est défavorable" },
                  { value: "lower-worse", label: "Une baisse est défavorable" },
                ]}
              />
            </Field>
            <div className="grid grid-cols-2 gap-space-md">
              <Field label={`Orange (vigilance) ${haut ? "≥" : "≤"}`} required htmlFor="kri-orange">
                <Input id="kri-orange" name="orange" inputMode="decimal" required className="w-full" />
              </Field>
              <Field label={`Rouge (limite) ${haut ? "≥" : "≤"}`} required htmlFor="kri-rouge" hint={haut ? "Supérieur au seuil Orange." : "Inférieur au seuil Orange."}>
                <Input id="kri-rouge" name="red" inputMode="decimal" required className="w-full" />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-space-md">
              <Field label="Plage attendue — min" htmlFor="kri-min" hint="Facultatif.">
                <Input id="kri-min" name="min" inputMode="decimal" className="w-full" />
              </Field>
              <Field label="Plage attendue — max" htmlFor="kri-max" hint="Facultatif.">
                <Input id="kri-max" name="max" inputMode="decimal" className="w-full" />
              </Field>
            </div>
          </fieldset>
          {etat.erreur && (
            <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
              {etat.erreur}
            </p>
          )}
        </form>
      </Modal>
    </>
  );
}
