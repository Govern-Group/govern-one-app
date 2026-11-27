"use client";

import { useActionState, useState } from "react";
import { Button, Drawer, Field, Input, Select, Textarea, useToast } from "@/components/ui";
import type { OptionsCreationRisque } from "@/lib/api/risques-reels";
import { creerRisque, type EtatNouveauRisque } from "./actions";

const BOUTON = "flex h-9 items-center gap-space-xs rounded-lg bg-primary-container px-space-md font-label-md text-label-md font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary";

/** Bouton « Nouveau risque » et son tiroir d'identification (`POST /risks`). */
export function NouveauRisque({ options }: { options: OptionsCreationRisque }) {
  const [ouvert, setOuvert] = useState(false);
  const toast = useToast();
  const [etat, agir, enCours] = useActionState<EtatNouveauRisque, FormData>(async (precedent, form) => {
    const suivant = await creerRisque(precedent, form);
    if (suivant.cree) {
      setOuvert(false);
      toast({ title: `Risque ${suivant.cree.reference} créé`, description: suivant.cree.titre, tone: "success" });
    }
    return suivant;
  }, {});

  return (
    <>
      <button type="button" className={BOUTON} onClick={() => setOuvert(true)}>
        <span className="material-symbols-outlined text-icon-md">add</span>
        <span>Nouveau risque</span>
      </button>
      <Drawer open={ouvert} onClose={() => setOuvert(false)} title="Identifier un risque" description="Tous les champs sont obligatoires : le risque est créé au statut Identifié, prêt à être coté.">
        {/* `key` : formulaire vierge après chaque création réussie. */}
        <form key={etat.envoi ?? 0} action={agir} className="flex flex-col gap-space-md">
          <Field label="Intitulé" required htmlFor="title">
            <Input id="title" name="title" required minLength={5} maxLength={200} placeholder="Fraude interne sur les virements" />
          </Field>
          <Field label="Entité porteuse" required htmlFor="entityId">
            <Select id="entityId" name="entityId" required options={options.entites.map((e) => ({ value: e.id, label: e.libelle }))} />
          </Field>
          <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
            <Field label="Catégorie" required htmlFor="categoryCode">
              <Select
                id="categoryCode"
                name="categoryCode"
                required
                defaultValue=""
                options={[{ value: "", label: "Choisir…" }, ...options.categories.map((c) => ({ value: c.id, label: c.libelle }))]}
              />
            </Field>
            <Field label="Propriétaire" required htmlFor="ownerId" hint="Utilisateur actif ayant accès aux risques de l’entité (jamais un Admin organisation seul).">
              <Select id="ownerId" name="ownerId" required defaultValue="" options={[{ value: "", label: "Choisir…" }, ...options.proprietaires.map((p) => ({ value: p.id, label: p.libelle }))]} />
            </Field>
          </div>
          <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
            <Field label="Processus" required htmlFor="processId" hint={options.processus.length ? undefined : "Aucun processus : nommez-en un."}>
              <Select id="processId" name="processId" defaultValue="" options={[{ value: "", label: "Nouveau processus →" }, ...options.processus.map((x) => ({ value: x.id, label: x.libelle }))]} />
            </Field>
            <Field label="Nouveau processus" htmlFor="processNew" hint="Créé avec le risque si aucun n’est choisi.">
              <Input id="processNew" name="processNew" maxLength={200} placeholder="Paiements et virements" />
            </Field>
          </div>
          <Field label="Cause" required htmlFor="cause" hint="10 à 2 000 caractères.">
            <Textarea id="cause" name="cause" required minLength={10} maxLength={2000} placeholder="Double contrôle contournable sur les virements urgents." />
          </Field>
          <Field label="Événement" required htmlFor="event">
            <Textarea id="event" name="event" required minLength={10} maxLength={2000} placeholder="Un agent émet un virement frauduleux." />
          </Field>
          <Field label="Conséquence" required htmlFor="consequence">
            <Textarea id="consequence" name="consequence" required minLength={10} maxLength={2000} placeholder="Perte financière et sanction du régulateur." />
          </Field>
          {etat.doublon && (
            <Field label="Justification du doublon" required htmlFor="duplicateJustification">
              <Textarea id="duplicateJustification" name="duplicateJustification" minLength={20} maxLength={2000} />
            </Field>
          )}
          {etat.erreur && (
            <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
              {etat.erreur}
            </p>
          )}
          <div className="flex justify-end gap-space-sm border-t border-line pt-space-md">
            <Button variant="secondary" onClick={() => setOuvert(false)}>
              Annuler
            </Button>
            <Button type="submit" icon="add" disabled={enCours}>
              {enCours ? "Enregistrement…" : "Créer le risque"}
            </Button>
          </div>
        </form>
      </Drawer>
    </>
  );
}
