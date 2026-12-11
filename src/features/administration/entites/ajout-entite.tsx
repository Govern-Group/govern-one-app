"use client";

import { useState, type FormEvent } from "react";
import { Button, Field, Input, Modal, Select, useToast } from "@/components/ui";
import { useT } from "@/i18n/client";

const TYPES = ["Filiale bancaire", "Bureau de représentation", "Société de services (GIE)", "Établissement de paiement"];
const JURIDICTIONS = [
  { value: "UEMOA", label: "UEMOA · Commission Bancaire de l'UMOA", devise: "XOF" },
  { value: "CEMAC", label: "CEMAC · COBAC", devise: "XAF" },
  { value: "ACPR", label: "Union européenne · ACPR", devise: "EUR" },
];

/** Bouton d'en-tête « Ajouter une entité » et sa modale de déclaration (soumise à validation, simulée par une notification). */
export function AjoutEntite({ className }: { className?: string }) {
  const tr = useT();
  const t = useT();
  const toast = useToast();
  const [ouvert, setOuvert] = useState(false);
  const [juridiction, setJuridiction] = useState(JURIDICTIONS[0].value);
  const [erreur, setErreur] = useState(false);
  const devise = JURIDICTIONS.find((j) => j.value === juridiction)?.devise ?? "XOF";

  const fermer = () => {
    setOuvert(false);
    setErreur(false);
    setJuridiction(JURIDICTIONS[0].value);
  };

  const soumettre = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nom = String(new FormData(e.currentTarget).get("nom") ?? "").trim();
    if (!nom) {
      setErreur(true);
      return;
    }
    toast({
      title: t("Demande de création d'entité enregistrée"),
      description: t("{nom} ({juridiction}, {devise}) · soumise à la validation du RCCI Groupe avant ouverture du périmètre.", { nom, juridiction, devise }),
    });
    fermer();
  };

  return (
    <>
      <button type="button" onClick={() => setOuvert(true)} className={className}>
        <span className="material-symbols-outlined text-icon-md">add_business</span>
        <span>{t("Ajouter une entité")}</span>
      </button>
      <Modal
        open={ouvert}
        onClose={fermer}
        title={t("Ajouter une entité")}
        description={t("Déclarez une nouvelle entité juridique dans le périmètre du Groupe Atlantique.")}
        footer={
          <>
            <Button type="button" variant="ghost" onClick={fermer}>
              {tr("Annuler")}
            </Button>
            <Button type="submit" form="form-ajout-entite" icon="add_business">
              {tr("Soumettre pour validation")}
            </Button>
          </>
        }
      >
        <form id="form-ajout-entite" onSubmit={soumettre} noValidate className="flex flex-col gap-space-md">
          <Field label={t("Raison sociale")} htmlFor="entite-nom" required error={erreur ? t("La raison sociale est obligatoire.") : undefined}>
            <Input id="entite-nom" name="nom" placeholder={t("Ex. Banque Atlantique Gabon")} invalid={erreur} onChange={() => erreur && setErreur(false)} autoFocus />
          </Field>
          <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
            <Field label={t("Type d'entité")} htmlFor="entite-type">
              <Select id="entite-type" name="type" options={TYPES} />
            </Field>
            <Field label={t("Entité mère")} htmlFor="entite-parent">
              <Select id="entite-parent" name="parent" options={[t("Groupe Atlantique (Holding)")]} />
            </Field>
          </div>
          <Field label={t("Juridiction & régulateur")} htmlFor="entite-juridiction" hint={t("Devise de l'entité :{devise}. Les packs applicables seront proposés par l'assistant.", { devise })}>
            <Select id="entite-juridiction" name="juridiction" value={juridiction} onChange={(e) => setJuridiction(e.target.value)} options={JURIDICTIONS} />
          </Field>
          <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
            <Field label={t("N° d'agrément")} htmlFor="entite-agrement">
              <Input id="entite-agrement" name="agrement" placeholder={t("Ex. D-2025/041")} className="font-mono" />
            </Field>
            <Field label={t("Responsable conformité (e-mail)")} htmlFor="entite-responsable">
              <Input id="entite-responsable" name="responsable" type="email" icon="alternate_email" placeholder="prenom.nom@…" />
            </Field>
          </div>
        </form>
      </Modal>
    </>
  );
}
