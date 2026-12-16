"use client";

import { startTransition, useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { Field, Input, Select, Textarea, useToast, WizardModal } from "@/components/ui";
import { creerKri, type EtatKri } from "./actions-kri";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/cn";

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
  const t = useT();
  const toast = useToast();
  const router = useRouter();
  const [ouvert, setOuvert] = useState(false);
  const [riskId, setRiskId] = useState("");
  const [sens, setSens] = useState("higher-worse");
  const [etat, agir, enCours] = useActionState<EtatKri, FormData>(async (precedent, form) => {
    const suivant = await creerKri(precedent, form);
    if (suivant.ok) {
      setOuvert(false);
      const code = suivant.cree;
      toast({
        title: t("Indicateur créé"),
        description: suivant.ok,
        tone: "success",
        action: code ? { label: "Ouvrir", onClick: () => router.push(`/risques/kri/${encodeURIComponent(code)}`) } : undefined,
      });
    }
    return suivant;
  }, {});
  const risque = choix.risques.find((r) => r.id === riskId);
  const haut = sens === "higher-worse";
  const [unite, setUnite] = useState("percent");
  const [orange, setOrange] = useState("");
  const [rouge, setRouge] = useState("");
  const nombre = (v: string) => (v.trim() ? Number(v.replace(/\s/g, "").replace(",", ".")) : NaN);
  const o = nombre(orange);
  const r = nombre(rouge);
  const suffixe = unite === "percent" ? " %" : unite === "days" ? " j" : "";
  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => {
          setOrange("");
          setRouge("");
          setOuvert(true);
        }}
      >
        <span className="material-symbols-outlined text-icon-md">add</span>
        <span>{t("Nouvel indicateur")}</span>
      </button>
      <WizardModal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title="Définir un indicateur clé de risque"
        icon="monitoring"
        // Envoi sans réinitialisation : les champs restent remplis si l’API refuse.
        onSubmit={(form) => startTransition(() => agir(form))}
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
            id: "definition",
            label: "Définition",
            description: "Ce que mesure l’indicateur et le risque qu’il surveille.",
            content: (
              <>
                <input type="hidden" name="entityId" value={risque?.entityId ?? ""} />
                <Field label={t("Libellé")} required htmlFor="kri-nom">
                  <Input id="kri-nom" name="name" required minLength={3} maxLength={120} placeholder={t("Taux de virements urgents sans double validation")} className="w-full" />
                </Field>
                <Field label={t("Risque suivi")} required htmlFor="kri-risque" hint={t("L’indicateur est rattaché à l’entité du risque.")}>
                  <Select
                    id="kri-risque"
                    name="riskId"
                    required
                    value={riskId}
                    onChange={(e) => setRiskId(e.target.value)}
                    options={[{ value: "", label: t("Choisir…") }, ...choix.risques.map((r) => ({ value: r.id, label: r.libelle }))]}
                  />
                </Field>
                <Field label={t("Formule (documentation)")} htmlFor="kri-formule" hint={t("10 caractères au moins ; jamais calculée par l’application.")}>
                  <Textarea id="kri-formule" name="formula" rows={2} placeholder={t("Virements urgents sans seconde validation / virements urgents du mois")} />
                </Field>
                <Field label={t("Unité")} htmlFor="kri-unite" className="sm:max-w-xs">
                  <Select id="kri-unite" name="unit" value={unite} onChange={(e) => setUnite(e.target.value)} options={UNITES} />
                </Field>
              </>
            ),
          },
          {
            id: "collecte",
            label: "Collecte",
            description: "Qui mesure, à quelle fréquence et à partir de quelle source.",
            content: (
              <>
                <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
                  <Field label={t("Fréquence")} htmlFor="kri-frequence">
                    <Select id="kri-frequence" name="frequency" defaultValue="monthly" options={FREQUENCES} />
                  </Field>
                  <Field label={t("Délai de saisie (jours)")} htmlFor="kri-delai" hint={t("0 à 30 après la période.")}>
                    <Input id="kri-delai" name="entryDelayDays" type="number" min={0} max={30} defaultValue={5} className="w-full" />
                  </Field>
                </div>
                <Field label={t("Responsable de la mesure")} required htmlFor="kri-resp">
                  <Select id="kri-resp" name="ownerId" required defaultValue="" options={[{ value: "", label: t("Choisir…") }, ...choix.responsables.map((u) => ({ value: u.id, label: u.nom }))]} />
                </Field>
                <Field label={t("Source de la donnée")} htmlFor="kri-source">
                  <Input id="kri-source" name="source" placeholder={t("Core banking · journal des virements")} className="w-full" />
                </Field>
              </>
            ),
          },
          {
            id: "seuils",
            label: "Seuils",
            description: "Quand l’indicateur passe à l’orange puis au rouge (version 1 des seuils, approuvée par une autre personne).",
            nextLabel: "Créer l’indicateur",
            nextIcon: "add",
            validate: () => {
              if (Number.isNaN(o) || Number.isNaN(r)) return "Les seuils Orange et Rouge doivent être des nombres.";
              return (haut ? r > o : r < o) ? null : haut ? "Le seuil Rouge doit être supérieur au seuil Orange." : "Le seuil Rouge doit être inférieur au seuil Orange.";
            },
            content: (
              <>
                <Field label={t("Sens défavorable")} htmlFor="kri-sens">
                  <Select
                    id="kri-sens"
                    name="direction"
                    value={sens}
                    onChange={(e) => setSens(e.target.value)}
                    options={[
                      { value: "higher-worse", label: t("Une hausse est défavorable") },
                      { value: "lower-worse", label: t("Une baisse est défavorable") },
                    ]}
                  />
                </Field>
                <div className="grid grid-cols-2 gap-space-md">
                  <Field label={t("Orange (vigilance) {v1}", { v1: haut ? "≥" : "≤" })} required htmlFor="kri-orange">
                    <Input id="kri-orange" name="orange" inputMode="decimal" required value={orange} onChange={(e) => setOrange(e.target.value)} className="w-full" />
                  </Field>
                  <Field label={t("Rouge (limite) {v1}", { v1: haut ? "≥" : "≤" })} required htmlFor="kri-rouge" hint={haut ? t("Supérieur au seuil Orange.") : t("Inférieur au seuil Orange.")}>
                    <Input id="kri-rouge" name="red" inputMode="decimal" required value={rouge} onChange={(e) => setRouge(e.target.value)} className="w-full" />
                  </Field>
                </div>
                <div className="grid grid-cols-2 gap-space-md">
                  <Field label={t("Plage attendue · min")} htmlFor="kri-min" hint={t("Facultatif.")}>
                    <Input id="kri-min" name="min" inputMode="decimal" className="w-full" />
                  </Field>
                  <Field label={t("Plage attendue · max")} htmlFor="kri-max" hint={t("Facultatif.")}>
                    <Input id="kri-max" name="max" inputMode="decimal" className="w-full" />
                  </Field>
                </div>
                {orange && rouge && !Number.isNaN(o) && !Number.isNaN(r) && (
                  <div className="rounded-xl bg-surface-container-low p-space-md">
                    <p className="mb-space-sm text-mini font-semibold uppercase tracking-wide text-outline">{t("Aperçu des seuils")}</p>
                    <div className={cn("flex h-3 overflow-hidden rounded-full", !haut && "flex-row-reverse")}>
                      <span className="flex-2 bg-risk-faible" />
                      <span className="flex-1 bg-risk-modere" />
                      <span className="flex-1 bg-risk-critique" />
                    </div>
                    <div className={cn("mt-1.5 flex gap-1 text-body-sm text-on-surface-variant tabular", !haut && "flex-row-reverse text-right")}>
                      <span className="flex-2">{t("Normal")}</span>
                      <span className="flex-1">{t("Orange · {s} {v}", { s: haut ? "≥" : "≤", v: `${orange}${suffixe}` })}</span>
                      <span className="flex-1">{t("Rouge · {s} {v}", { s: haut ? "≥" : "≤", v: `${rouge}${suffixe}` })}</span>
                    </div>
                  </div>
                )}
              </>
            ),
          },
        ]}
      />
    </>
  );
}
