"use client";

import { useActionState, useState } from "react";
import { Badge, Button, Drawer, Field, Input, Select, Textarea, useToast } from "@/components/ui";
import type { DimensionImpact, FormulaireCotation, NiveauMethode } from "@/types/risques-methode";
import { coterRisque, type EtatCotation } from "./actions";

const BOUTON =
  "flex h-9 items-center gap-1.5 rounded bg-primary-container px-4 font-label-md text-label-md font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary disabled:cursor-not-allowed disabled:opacity-60";

const NIVEAU: Record<NiveauMethode, { libelle: string; ton: "faible" | "modere" | "eleve" | "critique"; rang: number }> = {
  low: { libelle: "Faible", ton: "faible", rang: 0 },
  moderate: { libelle: "Modéré", ton: "modere", rang: 1 },
  high: { libelle: "Élevé", ton: "eleve", rang: 2 },
  critical: { libelle: "Critique", ton: "critique", rang: 3 },
};

const DIMENSIONS: { valeur: DimensionImpact; libelle: string }[] = [
  { valeur: "financial", libelle: "Financière" },
  { valeur: "operational", libelle: "Opérationnelle" },
  { valeur: "regulatory", libelle: "Réglementaire" },
  { valeur: "reputational", libelle: "Réputation" },
  { valeur: "human", libelle: "Humaine" },
  { valeur: "continuity", libelle: "Continuité d’activité" },
];

type Disponible = Extract<FormulaireCotation, { disponible: true }>;

/** Bouton « Coter le risque » et son tiroir (`POST /risks/{id}/assessments`), ou motif d'indisponibilité. */
export function CoterRisque({ formulaire, reference, dejaCote }: { formulaire: FormulaireCotation; reference: string; dejaCote: boolean }) {
  const [ouvert, setOuvert] = useState(false);
  const libelle = dejaCote ? "Réviser la cotation" : "Coter le risque";
  if (!formulaire.disponible) {
    return (
      <button type="button" disabled title={formulaire.motif} className={BOUTON}>
        <span className="material-symbols-outlined text-icon-md">edit_square</span>
        <span>{libelle}</span>
      </button>
    );
  }
  return (
    <>
      <button
        type="button"
        className={BOUTON}
        onClick={() => setOuvert(true)}
        disabled={Boolean(formulaire.cotationEnAttente)}
        title={formulaire.cotationEnAttente ? "Une cotation critique attend sa validation." : undefined}
      >
        <span className="material-symbols-outlined text-icon-md">edit_square</span>
        <span>{libelle}</span>
      </button>
      <Drawer
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={`${libelle} — ${reference}`}
        description={`Méthode en vigueur, version ${formulaire.methode.version}. La cotation est un instantané immuable ; un niveau Critique attend la validation d’une autre personne.`}
        width="max-w-2xl"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setOuvert(false)}>
              Annuler
            </Button>
            <Button type="submit" form="form-cotation" icon="check">
              Enregistrer la cotation
            </Button>
          </>
        }
      >
        {ouvert && <Formulaire f={formulaire} fermer={() => setOuvert(false)} />}
      </Drawer>
    </>
  );
}

function Formulaire({ f, fermer }: { f: Disponible; fermer: () => void }) {
  const toast = useToast();
  const m = f.methode;
  const [pi, setPi] = useState(3);
  const [ii, setIi] = useState(3);
  const [pr, setPr] = useState(f.proposition?.probabilite ?? 3);
  const [ir, setIr] = useState(f.proposition?.impact ?? 3);
  const [dimension, setDimension] = useState<DimensionImpact>("financial");
  const [etat, agir, enCours] = useActionState<EtatCotation, FormData>(async (precedent, form) => {
    const suivant = await coterRisque(precedent, form);
    if (suivant.ok) {
      fermer();
      toast({ title: "Risque coté", description: suivant.ok, tone: suivant.enAttente ? "warning" : "success" });
    }
    return suivant;
  }, {});

  const niveau = (p: number, i: number) => m.matrice[p - 1]?.[i - 1];
  const ni = niveau(pi, ii);
  const nr = niveau(pr, ir);
  const ecart = ni && nr ? NIVEAU[ni].rang - NIVEAU[nr].rang : 0;
  const options = (echelons: typeof m.probabilite) => echelons.map((e, k) => ({ value: String(k + 1), label: `${k + 1} — ${e.libelle}` }));
  const critere = m.criteres[dimension]?.[ii - 1];

  return (
    <form id="form-cotation" action={agir} className="flex flex-col gap-space-lg">
      <input type="hidden" name="riskId" value={f.riskId} />
      <input type="hidden" name="basedOnAssessmentId" value={f.cotationCourante ?? ""} />

      <fieldset className="flex flex-col gap-space-md rounded-lg border border-outline-variant/60 p-space-md">
        <legend className="px-1 font-label-md text-label-md font-semibold text-on-surface">Risque inhérent (avant contrôles)</legend>
        <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
          <Field label="Probabilité" htmlFor="cot-pi" hint={m.probabilite[pi - 1]?.definition}>
            <Select id="cot-pi" name="inherentLikelihood" value={String(pi)} onChange={(e) => setPi(Number(e.target.value))} options={options(m.probabilite)} />
          </Field>
          <Field label="Impact" htmlFor="cot-ii" hint={m.impact[ii - 1]?.definition}>
            <Select id="cot-ii" name="inherentImpact" value={String(ii)} onChange={(e) => setIi(Number(e.target.value))} options={options(m.impact)} />
          </Field>
        </div>
        <Field label="Dimension déterminante de l’impact" htmlFor="cot-dim" hint={critere ? `Critère pour l’impact ${ii} : ${critere}` : undefined}>
          <Select
            id="cot-dim"
            name="dimension"
            value={dimension}
            onChange={(e) => setDimension(e.target.value as DimensionImpact)}
            options={DIMENSIONS.map((d) => ({ value: d.valeur, label: d.libelle }))}
          />
        </Field>
        {ni && <Niveau libelle="Niveau inhérent" niveau={ni} />}
      </fieldset>

      <fieldset className="flex flex-col gap-space-md rounded-lg border border-outline-variant/60 p-space-md">
        <legend className="px-1 font-label-md text-label-md font-semibold text-on-surface">Risque résiduel (après contrôles)</legend>
        {f.controles.length > 0 ? (
          <ul className="flex flex-col gap-1 text-body-sm text-on-surface-variant">
            {f.controles.map((c) => (
              <li key={c.id}>
                {c.libelle}
                {c.etat && <span className="text-outline"> — {c.etat}</span>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-body-sm text-on-surface-variant">Aucun contrôle rattaché : le résiduel repose sur votre seule appréciation.</p>
        )}
        <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
          <Field label="Probabilité" htmlFor="cot-pr">
            <Select id="cot-pr" name="residualLikelihood" value={String(pr)} onChange={(e) => setPr(Number(e.target.value))} options={options(m.probabilite)} />
          </Field>
          <Field label="Impact" htmlFor="cot-ir">
            <Select id="cot-ir" name="residualImpact" value={String(ir)} onChange={(e) => setIr(Number(e.target.value))} options={options(m.impact)} />
          </Field>
        </div>
        {nr && <Niveau libelle="Niveau résiduel" niveau={nr} />}
        {ecart < 0 && <p className="text-body-sm text-error">Le résiduel ne peut pas dépasser l’inhérent.</p>}
        <Field label="Justification" htmlFor="cot-just" required={ecart > 1} hint={ecart > 1 ? "Obligatoire (20 caractères) : le résiduel est inférieur de plus d’un niveau." : "Facultative."}>
          <Textarea id="cot-just" name="justification" minLength={ecart > 1 ? 20 : undefined} required={ecart > 1} placeholder="Contrôles et éléments qui justifient l’atténuation." />
        </Field>
      </fieldset>

      <div className="grid grid-cols-1 gap-space-md sm:grid-cols-3">
        <Field label="Montant estimé" htmlFor="cot-montant" hint="Facultatif." className="sm:col-span-2">
          <Input id="cot-montant" name="amount" inputMode="decimal" placeholder="1 500 000" className="w-full" />
        </Field>
        <Field label="Devise" htmlFor="cot-devise">
          <Select id="cot-devise" name="currency" defaultValue={f.devise} options={["XOF", "XAF", "EUR"].map((d) => ({ value: d, label: d }))} />
        </Field>
      </div>

      {etat.erreur && (
        <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
          {etat.erreur}
        </p>
      )}
      {enCours && <p className="text-body-sm text-on-surface-variant">Enregistrement…</p>}
    </form>
  );
}

function Niveau({ libelle, niveau }: { libelle: string; niveau: NiveauMethode }) {
  return (
    <p className="flex items-center gap-space-sm text-body-sm text-on-surface-variant">
      {libelle} selon la matrice : <Badge tone={NIVEAU[niveau].ton}>{NIVEAU[niveau].libelle}</Badge>
    </p>
  );
}
