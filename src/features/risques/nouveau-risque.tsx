"use client";

import { startTransition, useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { Field, Input, Select, Textarea, useToast, WizardModal } from "@/components/ui";
import type { OptionsCreationRisque } from "@/lib/api/risques-reels";
import { creerRisque, type EtatNouveauRisque } from "./actions";
import { useT } from "@/i18n/client";
import { Recapitulatif } from "./recapitulatif";

const BOUTON = "flex h-10 items-center gap-1.5 rounded-lg bg-primary-container px-space-md text-label-sm font-semibold text-on-primary transition-colors hover:bg-primary";

const lire = (form: FormData, cle: string) => String(form.get(cle) ?? "").trim();

/** Bouton « Nouveau risque » et sa fenêtre d’identification en trois étapes (`POST /risks`). */
export function NouveauRisque({ options }: { options: OptionsCreationRisque }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const [valeurs, setValeurs] = useState<FormData | null>(null);
  const toast = useToast();
  const router = useRouter();
  const [etat, agir, enCours] = useActionState<EtatNouveauRisque, FormData>(async (precedent, form) => {
    const suivant = await creerRisque(precedent, form);
    if (suivant.cree) {
      setOuvert(false);
      const { id } = suivant.cree;
      toast({
        title: t("Risque {reference} créé", { reference: suivant.cree.reference }),
        description: suivant.cree.titre,
        tone: "success",
        action: { label: "Ouvrir", onClick: () => router.push(`/risques/${encodeURIComponent(id)}`) },
      });
    }
    return suivant;
  }, {});

  const libelle = (liste: { id: string; libelle: string }[], id: string) => liste.find((x) => x.id === id)?.libelle ?? "";
  const v = (cle: string) => (valeurs ? lire(valeurs, cle) : "");
  const processus = v("processId") ? libelle(options.processus, v("processId")) : v("processNew") ? t("{nom} (nouveau)", { nom: v("processNew") }) : "—";

  return (
    <>
      <button type="button" className={BOUTON} onClick={() => setOuvert(true)}>
        <span className="material-symbols-outlined text-icon-md">add</span>
        <span>{t("Nouveau risque")}</span>
      </button>
      <WizardModal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title="Identifier un risque"
        icon="add_moderator"
        onSubmit={(form) => startTransition(() => agir(form))}
        onStepChange={(_, form) => setValeurs(form)}
        submitting={enCours}
        error={
          etat.erreur && (
            <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
              {etat.erreur}
            </p>
          )
        }
        steps={[
          {
            id: "description",
            label: "Description",
            description: "Décrivez le risque : ce qui pourrait arriver, pourquoi, et avec quelles conséquences.",
            content: (
              <>
                <p className="flex items-start gap-space-sm rounded-lg bg-forest-tint p-space-sm text-body-sm text-on-surface">
                  <span aria-hidden className="material-symbols-outlined text-icon-md text-primary-container">
                    lightbulb
                  </span>
                  <span>
                    <strong className="font-semibold">{t("Lecture du risque :")}</strong> {t("il existe un risque que [événement], à cause de [cause], ce qui entraînerait [conséquence].")}
                  </span>
                </p>
                <Field label={t("Cause")} required htmlFor="cause" hint={t("10 à 2 000 caractères.")}>
                  <Textarea id="cause" name="cause" compact required minLength={10} maxLength={2000} placeholder={t("Double contrôle contournable sur les virements urgents.")} />
                </Field>
                <Field label={t("Événement")} required htmlFor="event">
                  <Textarea id="event" name="event" compact required minLength={10} maxLength={2000} placeholder={t("Un agent émet un virement frauduleux.")} />
                </Field>
                <Field label={t("Conséquence")} required htmlFor="consequence">
                  <Textarea id="consequence" name="consequence" compact required minLength={10} maxLength={2000} placeholder={t("Perte financière et sanction du régulateur.")} />
                </Field>
              </>
            ),
          },
          {
            id: "classement",
            label: "Intitulé et classement",
            description: "Nommez le risque, puis rattachez-le à son entité, sa catégorie, son processus et son propriétaire.",
            validate: (form) => (lire(form, "processId") || lire(form, "processNew") ? null : "Choisissez un processus ou nommez-en un nouveau."),
            content: (
              <>
                <Field label={t("Intitulé")} required htmlFor="title" hint={t("5 à 200 caractères.")}>
                  <Input id="title" name="title" required minLength={5} maxLength={200} placeholder={t("Fraude interne sur les virements")} />
                </Field>
                <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
                  <Field label={t("Entité porteuse")} required htmlFor="entityId">
                    <Select id="entityId" name="entityId" required options={options.entites.map((e) => ({ value: e.id, label: e.libelle }))} />
                  </Field>
                  <Field label={t("Catégorie")} required htmlFor="categoryCode">
                    <Select
                      id="categoryCode"
                      name="categoryCode"
                      required
                      defaultValue=""
                      options={[{ value: "", label: t("Choisir…") }, ...options.categories.map((c) => ({ value: c.id, label: c.libelle }))]}
                    />
                  </Field>
                </div>
                <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
                  <Field label={t("Processus")} required htmlFor="processId" hint={options.processus.length ? undefined : t("Aucun processus : nommez-en un.")}>
                    <Select
                      id="processId"
                      name="processId"
                      defaultValue=""
                      options={[{ value: "", label: t("Nouveau processus →") }, ...options.processus.map((x) => ({ value: x.id, label: x.libelle }))]}
                    />
                  </Field>
                  <Field label={t("Nouveau processus")} htmlFor="processNew" hint={t("Créé avec le risque si aucun n’est choisi.")}>
                    <Input id="processNew" name="processNew" maxLength={200} placeholder={t("Paiements et virements")} />
                  </Field>
                </div>
                <Field label={t("Propriétaire")} required htmlFor="ownerId" hint={t("Utilisateur actif ayant accès aux risques de l’entité (jamais un Admin organisation seul).")}>
                  <Select
                    id="ownerId"
                    name="ownerId"
                    required
                    defaultValue=""
                    options={[{ value: "", label: t("Choisir…") }, ...options.proprietaires.map((p) => ({ value: p.id, label: p.libelle }))]}
                  />
                </Field>
              </>
            ),
          },
          {
            id: "verification",
            label: "Vérification",
            description: "Relisez avant de créer : le risque sera créé au statut Identifié, prêt à être coté.",
            nextLabel: "Créer le risque",
            nextIcon: "add",
            content: (
              <>
                <Recapitulatif
                  lignes={[
                    { cle: "Intitulé", valeur: v("title") },
                    { cle: "Cause", valeur: v("cause") },
                    { cle: "Événement", valeur: v("event") },
                    { cle: "Conséquence", valeur: v("consequence") },
                    { cle: "Entité", valeur: libelle(options.entites, v("entityId")) },
                    { cle: "Catégorie", valeur: libelle(options.categories, v("categoryCode")) },
                    { cle: "Processus", valeur: processus },
                    { cle: "Propriétaire", valeur: libelle(options.proprietaires, v("ownerId")) },
                  ]}
                />
                {etat.doublon && (
                  <Field label={t("Justification du doublon")} required htmlFor="duplicateJustification" hint={t("20 caractères au moins.")}>
                    <Textarea id="duplicateJustification" name="duplicateJustification" required minLength={20} maxLength={2000} />
                  </Field>
                )}
              </>
            ),
          },
        ]}
      />
    </>
  );
}
