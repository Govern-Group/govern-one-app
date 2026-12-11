"use client";

import { startTransition, useActionState, useState } from "react";
import { Field, Input, Textarea, useToast, WizardModal } from "@/components/ui";
import type { DimensionImpact, NiveauMethode, VersionMethode } from "@/types/risques-methode";
import { Motif, Operation, PETIT_BOUTON_OPERATION } from "../operation";
import { type EtatRedaction, redigerMethode, refuserMethode } from "./actions";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/cn";
import { Recapitulatif } from "../recapitulatif";

const NIVEAUX: { value: NiveauMethode; label: string }[] = [
  { value: "low", label: "Faible" },
  { value: "moderate", label: "Modéré" },
  { value: "high", label: "Élevé" },
  { value: "critical", label: "Critique" },
];
const DIMENSIONS: Record<DimensionImpact, string> = {
  financial: "Financier",
  operational: "Opérationnel",
  regulatory: "Réglementaire",
  reputational: "Réputation",
  human: "Humain",
  continuity: "Continuité",
};
const CELLULE = "h-9 w-24 rounded-lg border border-transparent px-1.5 text-body-sm font-semibold";
const FOND: Record<NiveauMethode, string> = {
  low: "bg-risk-faible text-risk-faible-fg",
  moderate: "bg-risk-modere text-risk-modere-fg",
  high: "bg-risk-eleve text-risk-eleve-fg",
  critical: "bg-risk-critique text-risk-critique-fg",
};

/**
 * Rédiger une nouvelle version de la méthode (à partir de la version en vigueur ou du gabarit 5×5),
 * ou modifier le brouillon (`brouillon` fourni). L’approbation se fait par une autre personne.
 */
export function EditeurMethode({ cle, entite, base, brouillon }: { cle: string; entite: string; base: VersionMethode; brouillon?: boolean }) {
  const t = useT();
  const toast = useToast();
  const [ouvert, setOuvert] = useState(false);
  const [etat, agir, enCours] = useActionState<EtatRedaction, FormData>(async (precedent, form) => {
    const r = await redigerMethode(precedent, form);
    if (r.ok) {
      setOuvert(false);
      toast({ title: t("Méthode d’évaluation"), description: r.ok, tone: "success" });
    }
    return r;
  }, {});
  const n = Math.max(base.probabilite.length, base.impact.length, 5);
  const id = `methode-${cle}-${brouillon ? base.version : "nouvelle"}`;
  const dimensions = Object.entries(base.criteres) as [DimensionImpact, string[]][];
  const initiale = () => Array.from({ length: n }, (_, p) => Array.from({ length: n }, (_, i) => base.matrice[p]?.[i] ?? ""));
  const [matrice, setMatrice] = useState<string[][]>(initiale);
  const changer = (p: number, i: number, v: string) => setMatrice((m) => m.map((ligne, k) => (k === p ? ligne.map((x, j) => (j === i ? v : x)) : ligne)));
  const repartition = NIVEAUX.map((x) => ({ ...x, n: matrice.flat().filter((v) => v === x.value).length })).reverse();
  const vides = matrice.flat().filter((v) => !v).length;
  const ouvrir = () => {
    setMatrice(initiale());
    setOuvert(true);
  };

  const echelle = (prefixe: "p" | "i", titre: string, echelons: VersionMethode["probabilite"]) => (
    <fieldset className="flex min-w-0 flex-col gap-space-xs">
      <legend className="mb-1 font-label-md text-label-md font-semibold text-on-surface">{titre}</legend>
      <div className="grid grid-cols-[2rem_1fr_2fr] gap-space-sm text-mini font-semibold uppercase tracking-wide text-outline">
        <span />
        <span>{t("Libellé")}</span>
        <span>{t("Définition")}</span>
      </div>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="grid grid-cols-[2rem_1fr_2fr] items-start gap-space-sm">
          <span className="flex h-9 items-center justify-center rounded-lg bg-surface-container-low text-body-sm font-semibold text-on-surface-variant tabular">{i + 1}</span>
          <Input aria-label={t("{titre} {v2} · libellé", { titre, v2: i + 1 })} name={`${prefixe}-libelle-${i}`} defaultValue={echelons[i]?.libelle ?? ""} required className="w-full" />
          <Input aria-label={t("{titre} {v2} · définition", { titre, v2: i + 1 })} name={`${prefixe}-definition-${i}`} defaultValue={echelons[i]?.definition ?? ""} className="w-full" />
        </div>
      ))}
    </fieldset>
  );

  return (
    <>
      <button type="button" className={PETIT_BOUTON_OPERATION} onClick={ouvrir}>
        <span aria-hidden className="material-symbols-outlined text-base">
          {brouillon ? "edit" : "post_add"}
        </span>
        {brouillon ? t("Modifier le brouillon") : t("Rédiger une nouvelle version")}
      </button>
      <WizardModal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={brouillon ? t("Modifier le brouillon v{version} · {entite}", { version: base.version, entite }) : t("Nouvelle version de la méthode · {entite}", { entite })}
        icon="tune"
        className="max-w-4xl"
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
            id: "echelles",
            label: "Échelles",
            description: "Libellé et définition de chaque échelon de probabilité et d’impact.",
            content: (
              <>
                <input type="hidden" name="key" value={cle} />
                <input type="hidden" name="version" value={brouillon ? String(base.version) : ""} />
                <input type="hidden" name="taille" value={n} />
                <input type="hidden" name="base" value={JSON.stringify(base.brut ?? {})} />
                <p className="flex items-start gap-space-sm rounded-lg bg-forest-tint p-space-sm text-body-sm text-on-surface">
                  <span aria-hidden className="material-symbols-outlined text-icon-md text-primary-container">
                    info
                  </span>
                  {brouillon
                    ? t("La modification annule les approbations déjà recueillies ; vous ne pourrez pas approuver cette version.")
                    : t("Les valeurs sont reprises de la version en vigueur : modifiez seulement ce qui change.")}
                </p>
                <div className="grid grid-cols-1 gap-space-lg lg:grid-cols-2">
                  {echelle("p", t("Probabilité"), base.probabilite)}
                  {echelle("i", t("Impact"), base.impact)}
                </div>
              </>
            ),
          },
          {
            id: "matrice",
            label: "Matrice",
            description: "Niveau de risque de chaque case : probabilité en ligne, impact en colonne.",
            validate: () => (vides ? "Attribuez un niveau à chaque case de la matrice." : null),
            content: (
              <div className="flex flex-col gap-space-lg sm:flex-row sm:items-start">
                <table className="text-body-sm">
                  <caption className="sr-only">{t("Matrice de niveau (probabilité en ligne, impact en colonne)")}</caption>
                  <thead>
                    <tr>
                      <th className="px-1 text-left text-mini text-on-surface-variant">P \ I</th>
                      {Array.from({ length: n }, (_, i) => (
                        <th key={i} className="px-1 pb-1 text-mini text-on-surface-variant tabular">
                          {i + 1}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: n }, (_, k) => n - 1 - k).map((p) => (
                      <tr key={p}>
                        <th className="pr-2 text-mini text-on-surface-variant tabular">{p + 1}</th>
                        {Array.from({ length: n }, (_, i) => {
                          const v = matrice[p]?.[i] ?? "";
                          return (
                            <td key={i} className="p-0.5">
                              <select
                                aria-label={t("Probabilité {v1}, impact {v2}", { v1: p + 1, v2: i + 1 })}
                                name={`m-${p}-${i}`}
                                value={v}
                                onChange={(e) => changer(p, i, e.target.value)}
                                required
                                className={cn(CELLULE, v ? FOND[v as NiveauMethode] : "border-error bg-surface-container-lowest text-on-surface")}
                              >
                                <option value="">–</option>
                                {NIVEAUX.map((x) => (
                                  <option key={x.value} value={x.value}>
                                    {t(x.label)}
                                  </option>
                                ))}
                              </select>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="flex min-w-44 flex-col gap-space-sm">
                  <p className="text-mini font-semibold uppercase tracking-wide text-outline">{t("Répartition")}</p>
                  {repartition.map((r) => (
                    <p key={r.value} className="flex items-center gap-space-sm text-body-sm">
                      <span className={cn("h-3 w-3 rounded-sm", FOND[r.value])} />
                      <span className="flex-1">{t(r.label)}</span>
                      <strong className="tabular">{r.n}</strong>
                    </p>
                  ))}
                  <p className="text-body-sm text-on-surface-variant">{vides ? t("{n} case(s) sans niveau.", { n: vides }) : t("Toutes les cases ont un niveau.")}</p>
                </div>
              </div>
            ),
          },
          {
            id: "criteres",
            label: "Critères",
            description: "Ce que signifie chaque niveau d’impact, par dimension : ils guident la cotation.",
            content: dimensions.length ? (
              <div className="flex flex-col gap-space-xs">
                <div className="hidden gap-1 text-mini font-semibold uppercase tracking-wide text-outline sm:grid sm:grid-cols-[8rem_repeat(5,1fr)]">
                  <span>{t("Dimension")}</span>
                  {Array.from({ length: n }, (_, i) => (
                    <span key={i} className="tabular">
                      {t("Impact {n}", { n: i + 1 })}
                    </span>
                  ))}
                </div>
                {dimensions.map(([d, criteres]) => (
                  <div key={d} className="grid grid-cols-1 gap-1 sm:grid-cols-[8rem_repeat(5,1fr)]">
                    <span className="pt-2 font-semibold text-on-surface">{t(DIMENSIONS[d] ?? d)}</span>
                    {Array.from({ length: n }, (_, i) => (
                      <Input key={i} aria-label={t("{v1} · impact {v2}", { v1: DIMENSIONS[d] ?? d, v2: i + 1 })} name={`c-${d}-${i}`} defaultValue={criteres[i] ?? ""} className="w-full" />
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-body-sm text-on-surface-variant">{t("Cette méthode ne définit pas de critères par dimension.")}</p>
            ),
          },
          {
            id: "validation",
            label: "Validation",
            description: "Date d’effet et motif, puis envoi pour approbation.",
            nextLabel: brouillon ? "Enregistrer le brouillon" : "Rédiger la version",
            nextIcon: "save",
            content: (
              <>
                <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
                  <Field label={t("Date d’effet")} htmlFor={`${id}-effet`} hint={t("Facultative : à défaut, dès l’approbation.")}>
                    <Input id={`${id}-effet`} name="effectiveFrom" type="date" defaultValue={brouillon ? (base.dateEffet ?? "").slice(0, 10) : ""} className="w-full" />
                  </Field>
                  <Field label={t("Motif")} htmlFor={`${id}-motif`} hint={t("Pourquoi cette version (facultatif).")}>
                    <Textarea id={`${id}-motif`} name="reason" rows={2} defaultValue={brouillon ? (base.motif ?? "") : ""} />
                  </Field>
                </div>
                <Recapitulatif
                  lignes={[
                    { cle: "Échelles", valeur: t("{n} niveaux de probabilité et d’impact", { n }) },
                    { cle: "Matrice", valeur: repartition.map((r) => `${r.n} ${t(r.label).toLowerCase()}`).join(" · ") },
                    { cle: "Critères", valeur: dimensions.length ? t("{n} dimension(s)", { n: dimensions.length }) : "—" },
                  ]}
                />
                <p className="flex items-start gap-space-sm rounded-lg bg-warning-tint p-space-sm text-body-sm text-on-surface">
                  <span aria-hidden className="material-symbols-outlined text-icon-md text-warning">
                    warning
                  </span>
                  {t("Un seul brouillon à la fois. Il devra être approuvé par une autre personne ; les cotations faites avec l’ancienne version se migrent ensuite.")}
                </p>
              </>
            ),
          },
        ]}
      />
    </>
  );
}

/** Refuser une version en attente (motif) : elle est figée. */
export function RefusMethode({ cle, version }: { cle: string; version: number }) {
  const t = useT();
  return (
    <Operation
      declencheur={(ouvrir) => (
        <button type="button" className={PETIT_BOUTON_OPERATION} onClick={ouvrir}>
          <span aria-hidden className="material-symbols-outlined text-base">
            block
          </span>
          Refuser
        </button>
      )}
      titre={t("Refuser la version")}
      description={t("Le brouillon est figé avec votre motif ; une nouvelle version pourra être rédigée.")}
      action={refuserMethode}
      caches={{ key: cle, version: String(version) }}
      envoi={t("Refuser")}
      iconeEnvoi="block"
      toast={t("Méthode d’évaluation")}
    >
      <Motif id={`refus-${cle}-${version}`} />
    </Operation>
  );
}
