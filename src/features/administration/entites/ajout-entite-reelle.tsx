"use client";

import { startTransition, useActionState, useState } from "react";
import { Button, Field, Input, Modal, Select, useToast } from "@/components/ui";
import type { JuridictionApi } from "@/lib/api/administration-entites-reels";
import { creerEntite, type EtatEntite } from "./actions";

const AUTRE = "__autre";

/** « Ajouter une entité » branché sur `POST /entities` : parent, pays (référentiel AAIN ou autre code ISO), devise, fuseau. */
export function AjoutEntiteReelle({ className, parents, juridictions }: { className?: string; parents: { id: string; libelle: string }[]; juridictions: JuridictionApi[] }) {
  const toast = useToast();
  const [ouvert, setOuvert] = useState(false);
  const [pays, setPays] = useState(juridictions[0]?.code ?? "");
  const choisi = juridictions.find((j) => j.code === pays);
  const [etat, agir, enCours] = useActionState<EtatEntite, FormData>(async (precedent, form) => {
    const suivant = await creerEntite(precedent, form);
    if (suivant.ok) {
      setOuvert(false);
      toast({ title: "Entité créée", description: suivant.ok, tone: "success" });
    }
    return suivant;
  }, {});

  return (
    <>
      <button type="button" onClick={() => setOuvert(true)} className={className}>
        <span className="material-symbols-outlined text-icon-md">add_business</span>
        <span>Ajouter une entité</span>
      </button>
      <Modal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title="Ajouter une entité"
        description="Filiale, pays ou direction, rattachée à une entité de votre périmètre. Soumis au quota d’entités de votre Édition."
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setOuvert(false)}>
              Annuler
            </Button>
            <Button type="submit" form="form-ajout-entite-api" icon="add_business" disabled={enCours}>
              {enCours ? "Création…" : "Créer l’entité"}
            </Button>
          </>
        }
      >
        <form
          id="form-ajout-entite-api"
          key={etat.envoi ?? 0}
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            startTransition(() => agir(form));
          }}
          className="flex flex-col gap-space-md"
        >
          <Field label="Nom de l’entité" required htmlFor="ent-nom" hint="Unique parmi les entités du même parent.">
            <Input id="ent-nom" name="name" required minLength={2} maxLength={120} placeholder="Filiale Bénin" />
          </Field>
          <Field label="Entité parente" required htmlFor="ent-parent">
            <Select id="ent-parent" name="parentId" required options={parents.map((p) => ({ value: p.id, label: p.libelle }))} />
          </Field>
          <div className="grid grid-cols-1 gap-space-md sm:grid-cols-3">
            <Field label="Pays" required htmlFor="ent-pays">
              {juridictions.length > 0 && (
                <Select
                  id="ent-pays"
                  name={pays === AUTRE ? undefined : "jurisdiction"}
                  value={pays}
                  onChange={(e) => setPays(e.target.value)}
                  options={[...juridictions.map((j) => ({ value: j.code, label: `${j.libelle} (${j.code})` })), { value: AUTRE, label: "Autre pays…" }]}
                />
              )}
              {(!juridictions.length || pays === AUTRE) && (
                <Input
                  id={juridictions.length ? "ent-pays-autre" : "ent-pays"}
                  aria-label="Code ISO du pays"
                  name="jurisdiction"
                  required
                  pattern="[A-Za-z]{2}"
                  maxLength={2}
                  placeholder="GH"
                  className="mt-1 w-full uppercase"
                />
              )}
            </Field>
            <Field label="Devise" htmlFor="ent-devise">
              <Input id="ent-devise" key={`d-${pays}`} name="currency" pattern="[A-Za-z]{3}" maxLength={3} defaultValue={choisi?.devise} placeholder="XOF" className="w-full uppercase" />
            </Field>
            <Field label="Fuseau" htmlFor="ent-fuseau" hint="Vide : celui du parent.">
              <Input id="ent-fuseau" key={`f-${pays}`} name="timezone" defaultValue={choisi?.fuseau} placeholder="Africa/Porto-Novo" className="w-full" />
            </Field>
          </div>
          {pays === AUTRE && <p className="text-caption text-on-surface-variant">Pays hors référentiel réglementaire : couche gestion seule (aucun pack applicable).</p>}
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
