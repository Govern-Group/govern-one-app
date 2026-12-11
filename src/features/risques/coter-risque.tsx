"use client";

import { startTransition, useActionState, useState } from "react";
import { Badge, Field, Input, Select, Textarea, useToast, WizardModal } from "@/components/ui";
import type { DimensionImpact, FormulaireCotation, NiveauMethode } from "@/types/risques-methode";
import { coterRisque, type EtatCotation } from "./actions";
import { useT } from "@/i18n/client";
import { useOuvertureDemandee } from "@/lib/ouverture-demandee";
import { Recapitulatif } from "./recapitulatif";
import { cn } from "@/lib/cn";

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

/** Bouton « Coter le risque » et sa fenêtre (`POST /risks/{id}/assessments`), ou motif d'indisponibilité. */
export function CoterRisque({ formulaire, reference, dejaCote }: { formulaire: FormulaireCotation; reference: string; dejaCote: boolean }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const libelle = dejaCote ? "Réviser la cotation" : "Coter le risque";
  useOuvertureDemandee(formulaire.disponible && !formulaire.cotationEnAttente ? "coter" : undefined, () => setOuvert(true));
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
        title={formulaire.cotationEnAttente ? t("Une cotation critique attend sa validation.") : undefined}
      >
        <span className="material-symbols-outlined text-icon-md">edit_square</span>
        <span>{libelle}</span>
      </button>
      {ouvert && <Formulaire f={formulaire} titre={`${t(libelle)} · ${reference}`} fermer={() => setOuvert(false)} />}
    </>
  );
}

/** Fenêtre de cotation, montée à l’ouverture : chaque ouverture repart des valeurs proposées. */
function Formulaire({ f, titre, fermer }: { f: Disponible; titre: string; fermer: () => void }) {
  const t = useT();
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
      toast({ title: t("Risque coté"), description: suivant.ok, tone: suivant.enAttente ? "warning" : "success" });
    }
    return suivant;
  }, {});

  const niveau = (p: number, i: number) => m.matrice[p - 1]?.[i - 1];
  const ni = niveau(pi, ii);
  const nr = niveau(pr, ir);
  const ecart = ni && nr ? NIVEAU[ni].rang - NIVEAU[nr].rang : 0;
  const options = (echelons: typeof m.probabilite) => echelons.map((e, k) => ({ value: String(k + 1), label: `${k + 1} · ${e.libelle}` }));
  const critere = m.criteres[dimension]?.[ii - 1];

  return (
    <WizardModal
      open
      onClose={fermer}
      title={titre}
      icon="edit_square"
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
          id: "inherent",
          label: "Risque inhérent",
          description: "Avant contrôles : probabilité et impact si aucun dispositif n’existait.",
          content: (
            <>
              <input type="hidden" name="riskId" value={f.riskId} />
              <input type="hidden" name="basedOnAssessmentId" value={f.cotationCourante ?? ""} />
              <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
                <Field label={t("Probabilité")} htmlFor="cot-pi" hint={m.probabilite[pi - 1]?.definition}>
                  <Select id="cot-pi" name="inherentLikelihood" value={String(pi)} onChange={(e) => setPi(Number(e.target.value))} options={options(m.probabilite)} />
                </Field>
                <Field label={t("Impact")} htmlFor="cot-ii" hint={m.impact[ii - 1]?.definition}>
                  <Select id="cot-ii" name="inherentImpact" value={String(ii)} onChange={(e) => setIi(Number(e.target.value))} options={options(m.impact)} />
                </Field>
              </div>
              <Field label={t("Dimension déterminante de l’impact")} htmlFor="cot-dim" hint={critere ? t("Critère pour l’impact {ii} : {critere}", { ii, critere }) : undefined}>
                <Select
                  id="cot-dim"
                  name="dimension"
                  value={dimension}
                  onChange={(e) => setDimension(e.target.value as DimensionImpact)}
                  options={DIMENSIONS.map((d) => ({ value: d.valeur, label: d.libelle }))}
                />
              </Field>
              <MiniMatrice
                matrice={m.matrice}
                points={[{ p: pi, i: ii, marque: "I" }]}
                scores={[{ libelle: "Inhérent", niveau: ni, p: pi, i: ii }]}
                legende={t("Méthode en vigueur, version {version}", { version: m.version })}
              />
            </>
          ),
        },
        {
          id: "residuel",
          label: "Risque résiduel",
          description: "Après contrôles : le niveau qui reste compte tenu des dispositifs en place.",
          validate: () => (ecart < 0 ? "Le résiduel ne peut pas dépasser l’inhérent." : null),
          content: (
            <>
              <div className="flex items-start gap-space-sm rounded-lg bg-forest-tint p-space-sm text-body-sm text-on-surface">
                <span aria-hidden className="material-symbols-outlined text-icon-md text-primary-container">
                  shield
                </span>
                {f.controles.length > 0 ? (
                  <div className="flex min-w-0 flex-col gap-1">
                    <strong className="font-semibold">{t("{n} contrôle(s) rattaché(s)", { n: f.controles.length })}</strong>
                    <ul className="flex flex-col gap-0.5 text-on-surface-variant">
                      {f.controles.map((c) => (
                        <li key={c.id}>
                          {t(c.libelle)}
                          {c.etat && <span className="text-outline"> · {c.etat}</span>}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <span>{t("Aucun contrôle rattaché : le résiduel repose sur votre seule appréciation.")}</span>
                )}
              </div>
              <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
                <Field label={t("Probabilité")} htmlFor="cot-pr">
                  <Select id="cot-pr" name="residualLikelihood" value={String(pr)} onChange={(e) => setPr(Number(e.target.value))} options={options(m.probabilite)} />
                </Field>
                <Field label={t("Impact")} htmlFor="cot-ir">
                  <Select id="cot-ir" name="residualImpact" value={String(ir)} onChange={(e) => setIr(Number(e.target.value))} options={options(m.impact)} />
                </Field>
              </div>
              <MiniMatrice
                matrice={m.matrice}
                points={[
                  { p: pi, i: ii, marque: "I" },
                  { p: pr, i: ir, marque: "R" },
                ]}
                scores={[
                  { libelle: "Inhérent", niveau: ni, p: pi, i: ii },
                  { libelle: "Résiduel", niveau: nr, p: pr, i: ir },
                ]}
                legende={t("I = inhérent · R = résiduel")}
              />
              {ecart < 0 && <p className="text-body-sm text-error">{t("Le résiduel ne peut pas dépasser l’inhérent.")}</p>}
            </>
          ),
        },
        {
          id: "justification",
          label: "Justification",
          description: "Expliquez la cotation : elle est tracée dans l’historique du risque.",
          nextLabel: "Enregistrer la cotation",
          nextIcon: "check",
          content: (
            <>
              <Field
                label={t("Justification")}
                htmlFor="cot-just"
                required={ecart > 1}
                hint={ecart > 1 ? t("Obligatoire (20 caractères) : le résiduel est inférieur de plus d’un niveau.") : t("Facultative.")}
              >
                <Textarea
                  id="cot-just"
                  name="justification"
                  rows={4}
                  minLength={ecart > 1 ? 20 : undefined}
                  required={ecart > 1}
                  placeholder={t("Contrôles et éléments qui justifient l’atténuation.")}
                />
              </Field>
              <div className="grid grid-cols-1 gap-space-md sm:grid-cols-3">
                <Field label={t("Montant estimé")} htmlFor="cot-montant" hint={t("Facultatif.")} className="sm:col-span-2">
                  <Input id="cot-montant" name="amount" inputMode="decimal" placeholder="1 500 000" className="w-full" />
                </Field>
                <Field label={t("Devise")} htmlFor="cot-devise">
                  <Select id="cot-devise" name="currency" defaultValue={f.devise} options={["XOF", "XAF", "EUR"].map((d) => ({ value: d, label: d }))} />
                </Field>
              </div>
              <Recapitulatif
                lignes={[
                  { cle: "Inhérent", valeur: `${ni ? t(NIVEAU[ni].libelle) : "—"} · P${pi} × I${ii}` },
                  { cle: "Résiduel", valeur: `${nr ? t(NIVEAU[nr].libelle) : "—"} · P${pr} × I${ir}` },
                  { cle: "Dimension", valeur: t(DIMENSIONS.find((d) => d.valeur === dimension)?.libelle ?? "") },
                ]}
              />
              {(ni === "critical" || nr === "critical") && (
                <p className="flex items-start gap-space-sm rounded-lg bg-warning-tint p-space-sm text-body-sm text-on-surface">
                  <span aria-hidden className="material-symbols-outlined text-icon-md">
                    warning
                  </span>
                  {t("Niveau Critique : la cotation devra être validée par une autre personne avant de s’appliquer.")}
                </p>
              )}
            </>
          ),
        },
      ]}
    />
  );
}

const FOND: Record<NiveauMethode, string> = { low: "bg-risk-faible", moderate: "bg-risk-modere", high: "bg-risk-eleve", critical: "bg-risk-critique" };
const TEXTE: Record<NiveauMethode, string> = { low: "text-risk-faible-fg", moderate: "text-risk-modere-fg", high: "text-risk-eleve-fg", critical: "text-risk-critique-fg" };

/** Matrice de la méthode, cases colorées par niveau, avec la position de la cotation (I, R) et les niveaux obtenus. */
function MiniMatrice({
  matrice,
  points,
  scores,
  legende,
}: {
  matrice: (NiveauMethode | undefined)[][];
  points: { p: number; i: number; marque: string }[];
  scores: { libelle: string; niveau?: NiveauMethode; p: number; i: number }[];
  legende: string;
}) {
  const t = useT();
  const n = matrice.length;
  const rangs = Array.from({ length: n }, (_, k) => n - k);
  return (
    <div className="flex flex-col gap-space-md rounded-xl bg-surface-container-low p-space-md sm:flex-row sm:items-center">
      <div className="grid shrink-0 gap-0.75" style={{ gridTemplateColumns: `1.25rem repeat(${n}, 2.5rem)` }} aria-hidden>
        {rangs.map((p) => (
          <div key={p} className="contents">
            <span className="flex items-center text-mini text-outline tabular">{p}</span>
            {Array.from({ length: n }, (_, k) => k + 1).map((i) => {
              const niv = matrice[p - 1]?.[i - 1];
              const ici = points.filter((x) => x.p === p && x.i === i);
              return (
                <span
                  key={i}
                  className={cn(
                    "flex h-8.5 items-center justify-center rounded-md text-mini font-bold tabular",
                    niv ? FOND[niv] : "bg-surface-container",
                    niv && TEXTE[niv],
                    ici.length ? "ring-2 ring-forest-darker ring-offset-1" : "opacity-40",
                  )}
                >
                  {ici.map((x) => x.marque).join("·")}
                </span>
              );
            })}
          </div>
        ))}
        <span />
        {Array.from({ length: n }, (_, k) => (
          <span key={k} className="text-center text-mini text-outline tabular">
            {k + 1}
          </span>
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-space-sm">
        {scores.map((s) => (
          <div key={s.libelle}>
            <p className="text-mini font-semibold uppercase tracking-wide text-outline">{t(s.libelle)}</p>
            <p className="mt-1 flex flex-wrap items-center gap-space-sm text-body-sm text-on-surface-variant">
              {s.niveau ? <Badge tone={NIVEAU[s.niveau].ton}>{t(NIVEAU[s.niveau].libelle)}</Badge> : "—"}
              <span className="tabular">{t("Probabilité {p} × impact {i}", { p: s.p, i: s.i })}</span>
            </p>
          </div>
        ))}
        <p className="text-mini text-outline">{legende}</p>
      </div>
    </div>
  );
}
