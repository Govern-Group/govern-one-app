"use client";

import Link from "next/link";
import { useState } from "react";
import { useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { CarteThermique, Cartographie, RepartitionCarte, RisqueDetaille, TonCase } from "@/types/risques";

type Carte = "inherent" | "residuel";
type Selection = { carte: Carte; probabilite: number; impact: number };

const PROBABILITES = ["5. Fréquent / Qtd", "4. Probable", "3. Possible", "2. Rare", "1. Improbable"];
const IMPACTS = ["1. Mineur", "2. Modéré", "3. Significatif", "4. Majeur", "5. Catastrophique"];

type Style = { fond: string; etiquette: string; nombre: string; marqueur: { point: string } | { icone: string } };

const TONS: Record<TonCase, Style> = {
  blanc: {
    fond: "bg-surface-container-lowest hover:bg-surface-container-low ring-1 ring-outline-variant/30",
    etiquette: "text-outline",
    nombre: "text-on-surface-variant",
    marqueur: { point: "bg-outline-variant" },
  },
  "gris-clair": { fond: "bg-surface-container-low hover:bg-surface-container", etiquette: "text-outline", nombre: "text-on-surface-variant", marqueur: { point: "bg-outline-variant" } },
  gris: { fond: "bg-surface-container hover:bg-surface-container-high", etiquette: "text-outline", nombre: "text-on-surface", marqueur: { point: "bg-secondary-fixed-dim" } },
  "gris-fonce": { fond: "bg-surface-container-high hover:bg-secondary-fixed-dim/40", etiquette: "text-outline", nombre: "text-on-surface", marqueur: { point: "bg-secondary-fixed-dim" } },
  vert: { fond: "bg-secondary-fixed/50 hover:bg-secondary-fixed", etiquette: "text-outline", nombre: "text-on-surface", marqueur: { point: "bg-secondary" } },
  "vert-fort": { fond: "bg-secondary-fixed/60 hover:bg-secondary-fixed", etiquette: "text-outline", nombre: "text-on-surface", marqueur: { point: "bg-secondary" } },
  rose: { fond: "bg-tertiary-fixed-dim/40 hover:bg-tertiary-fixed-dim", etiquette: "text-outline", nombre: "text-on-surface", marqueur: { point: "bg-on-tertiary-container" } },
  alerte: { fond: "bg-error-container/80 hover:bg-error-container ring-1 ring-error/20", etiquette: "text-error font-bold", nombre: "text-error", marqueur: { icone: "priority_high" } },
  "critique-contour": {
    fond: "bg-error-container text-on-error-container hover:bg-error/20 ring-1 ring-error",
    etiquette: "text-error font-bold",
    nombre: "text-error",
    marqueur: { icone: "crisis_alert" },
  },
  critique: { fond: "bg-error text-on-error hover:opacity-95 shadow-xs", etiquette: "text-on-error/80 font-bold", nombre: "text-on-error", marqueur: { icone: "crisis_alert" } },
};

function Case({ p, i, nombre, ton, selectionnee, onClick }: { p: number; i: number; nombre: number; ton: TonCase; selectionnee: boolean; onClick: () => void }) {
  const s = TONS[ton];
  const etiquette = (
    <span className={cn("font-caption text-tiny font-mono", s.etiquette)}>
      P{p} × I{i}
    </span>
  );
  const marqueur =
    "point" in s.marqueur ? (
      <span className={cn("h-2 w-2 rounded-full", s.marqueur.point)} />
    ) : (
      <span className={cn("material-symbols-outlined text-icon-xs", ton === "critique" ? "text-on-error" : "text-error")}>{s.marqueur.icone}</span>
    );
  return (
    <button
      type="button"
      aria-pressed={selectionnee}
      aria-label={`Probabilité ${p}, impact ${i} : ${nombre} risques`}
      onClick={onClick}
      className={cn(
        "flex h-16 cursor-pointer flex-col justify-between rounded-lg p-2 text-left transition-colors",
        selectionnee ? "relative bg-error-container text-on-error-container ring-2 shadow-md ring-primary" : s.fond,
      )}
    >
      {selectionnee ? (
        <div className="flex w-full items-center justify-between">
          {etiquette}
          <span className="rounded bg-primary px-1 font-caption text-micro font-bold tracking-wider text-on-primary uppercase">Cible</span>
        </div>
      ) : (
        etiquette
      )}
      <div className="flex w-full items-center justify-between">
        <span className={cn("font-headline-sm text-headline-sm font-bold tabular", selectionnee ? "text-error" : s.nombre)}>{nombre}</span>
        {selectionnee ? <span className="material-symbols-outlined text-icon-sm text-error">radio_button_checked</span> : marqueur}
      </div>
    </button>
  );
}

const REPARTITION: { cle: keyof RepartitionCarte; libelle: string; fond: string; titre: string; valeur: string }[] = [
  { cle: "critique", libelle: "Critique (16-25)", fond: "bg-error-container/40", titre: "text-error", valeur: "text-error" },
  { cle: "eleve", libelle: "Élevé (10-15)", fond: "bg-tertiary-fixed/30", titre: "text-tertiary", valeur: "text-tertiary" },
  { cle: "modere", libelle: "Modéré (5-9)", fond: "bg-surface-container", titre: "text-on-surface-variant", valeur: "text-on-surface" },
  { cle: "faible", libelle: "Faible (1-4)", fond: "bg-surface-container-low", titre: "text-outline", valeur: "text-outline" },
];

function Matrice({ carte, donnees, selection, onSelect, axes }: { carte: Carte; donnees: CarteThermique; selection: Selection; onSelect: (s: Selection) => void; axes?: Cartographie["axes"] }) {
  const residuel = carte === "residuel";
  // Mode API : libellés des échelons de la méthode ; sinon libellés des maquettes.
  const probabilites = axes ? [...axes.probabilite].map((l, k) => `${k + 1}. ${l}`).reverse() : PROBABILITES;
  const impacts = axes ? axes.impact.map((l, k) => `${k + 1}. ${l}`) : IMPACTS;
  const repartition = axes ? REPARTITION.map((r) => ({ ...r, libelle: r.libelle.replace(/ (.*)$/, "") })) : REPARTITION;
  return (
    <div className="flex flex-1 flex-col">
      <div className="mb-2 flex items-stretch gap-space-xs">
        <div className="flex w-8 items-center justify-center">
          <span className="rotate-180 font-caption text-caption font-bold tracking-wider text-outline uppercase [writing-mode:vertical-rl]">Probabilité d&apos;Occurrence</span>
        </div>
        <div className="flex flex-1 flex-col">
          <div className="flex flex-col gap-2">
            {donnees.lignes.map((ligne, l) => {
              const p = 5 - l;
              return (
                <div key={p} className="flex gap-2">
                  <div className="flex w-35 shrink-0 items-center justify-end pr-2 text-right">
                    <span className="font-caption text-caption font-medium text-on-surface-variant">{probabilites[l]}</span>
                  </div>
                  <div className="grid flex-1 grid-cols-5 gap-2">
                    {ligne.map((c, k) => {
                      const i = k + 1;
                      const sel = selection.carte === carte && selection.probabilite === p && selection.impact === i;
                      return <Case key={i} p={p} i={i} nombre={c.nombre} ton={c.ton} selectionnee={sel} onClick={() => onSelect({ carte, probabilite: p, impact: i })} />;
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex gap-2 border-t border-outline-variant/40 pt-2">
            <div className="w-35 shrink-0" />
            <div className="grid flex-1 grid-cols-5 gap-2 text-center">
              {impacts.map((im, k) => (
                <span key={im} className={cn("truncate font-caption text-caption font-medium text-on-surface-variant", residuel && k === 4 && "font-bold text-error")}>
                  {im}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-1 text-center">
            <span className="font-caption text-caption font-bold tracking-wider text-outline uppercase">Sévérité de l&apos;Impact Opérationnel &amp; Financier</span>
          </div>
        </div>
      </div>
      <div className="mt-space-md grid grid-cols-4 gap-2 border-t border-outline-variant/30 pt-space-md text-center">
        {repartition.map((r) => {
          const ecart = donnees.ecarts?.[r.cle];
          const fond = residuel && r.cle === "faible" ? "bg-secondary-container/40" : r.fond;
          return (
            <div key={r.cle} className={cn("rounded-lg p-2", fond, residuel && r.cle === "critique" && "ring-1 ring-error/30")}>
              <span className={cn("font-caption text-caption font-bold", residuel && r.cle === "faible" ? "text-secondary" : r.titre)}>{r.libelle}</span>
              <div className={cn("font-headline-sm text-headline-sm font-bold tabular", residuel && r.cle === "faible" ? "text-primary" : r.valeur)}>
                {donnees.repartition[r.cle]}
                {ecart !== undefined && <span className={cn("font-caption text-caption font-normal", ecart > 0 && "text-secondary")}> ({ecart > 0 ? `+${ecart}` : ecart})</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const NIVEAU_CASE = (score: number) => (score >= 16 ? "Critique" : score >= 10 ? "Élevé" : score >= 5 ? "Modéré" : "Faible");

/** Cartes thermiques inhérente / résiduelle et liste des risques de la case sélectionnée. */
export function CartographieInteractive({ carto, risques }: { carto: Cartographie; risques: RisqueDetaille[] }) {
  const toast = useToast();
  const [selection, setSelection] = useState<Selection>({ carte: "residuel", ...carto.selection });
  const { probabilite: p, impact: i } = selection;
  const score = p * i;
  const libelleCarte = selection.carte === "residuel" ? "Résiduel" : "Inhérent";
  const liste = risques.filter((r) => {
    const c = selection.carte === "residuel" ? r.residuel : r.inherent;
    return c.probabilite === p && c.impact === i;
  });
  const depassements = liste.filter((r) => r.residuel.score > carto.seuilAppetence).length;
  const niveauCase = carto.niveauxCases?.[p - 1]?.[i - 1] ?? NIVEAU_CASE(score);
  const critique = carto.niveauxCases ? niveauCase === "Critique" : score >= 16;

  return (
    <>
      <div className="grid grid-cols-1 gap-space-xl xl:grid-cols-2">
        <div className="flex flex-col rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
          <div className="-mx-space-xl -mt-space-xl mb-space-md flex items-start justify-between rounded-t-xl bg-surface-container-low/50 p-space-xl pb-space-md">
            <div>
              <div className="flex items-center gap-space-xs">
                <span className="h-2.5 w-2.5 rounded-full bg-outline" />
                <h2 className="font-headline-sm text-headline-sm font-bold text-primary">1. Cartographie du Risque Inhérent (Brut)</h2>
              </div>
              <p className="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">Niveau de risque avant application des dispositifs de contrôle interne.</p>
            </div>
            <div className="text-right">
              <span className="font-caption text-caption font-semibold text-outline uppercase">Total Risques</span>
              <div className="font-headline-sm text-headline-sm font-bold text-on-surface tabular">{carto.kpis.total}</div>
            </div>
          </div>
          <Matrice carte="inherent" donnees={carto.inherent} selection={selection} onSelect={setSelection} axes={carto.axes} />
        </div>
        <div className="relative flex flex-col overflow-hidden rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
          <div className="-mx-space-xl -mt-space-xl mb-space-md flex items-start justify-between rounded-t-xl bg-secondary-container/20 p-space-xl pb-space-md">
            <div>
              <div className="flex items-center gap-space-xs">
                <span className="h-2.5 w-2.5 rounded-full bg-secondary" />
                <h2 className="font-headline-sm text-headline-sm font-bold text-primary">2. Cartographie du Risque Résiduel (Net)</h2>
              </div>
              <p className="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">Niveau de risque net après prise en compte de l&apos;efficacité prouvée des contrôles.</p>
            </div>
            <div className="text-right">
              <span className="font-caption text-caption font-bold text-secondary uppercase">Atténuation brute</span>
              <div className="font-headline-sm text-headline-sm font-bold text-primary tabular">{carto.attenuationBrute}</div>
            </div>
          </div>
          <Matrice carte="residuel" donnees={carto.residuel} selection={selection} onSelect={setSelection} axes={carto.axes} />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl bg-surface-container-lowest shadow-xs">
        <div className="flex flex-col justify-between gap-space-md bg-surface-container-low p-space-xl md:flex-row md:items-center">
          <div className="flex items-center gap-space-md">
            <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg", critique ? "bg-error-container text-on-error-container" : "bg-surface-container text-primary")}>
              <span className="material-symbols-outlined text-icon-2xl">{critique ? "crisis_alert" : "grid_view"}</span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-space-sm">
                <h3 className="font-headline-sm text-headline-sm font-bold text-primary">
                  Risques positionnés dans la cellule sélectionnée ({libelleCarte} P:{p} × I:{i} — {niveauCase})
                </h3>
                <span className={cn("rounded px-2 py-0.5 font-caption text-caption font-bold uppercase", critique ? "bg-error text-on-error" : "bg-surface-container-high text-on-surface")}>
                  Score {libelleCarte} : {score}
                </span>
              </div>
              {depassements > 0 ? (
                <p className="mt-0.5 flex items-center gap-1 font-body-sm text-body-sm font-medium text-error">
                  <span className="material-symbols-outlined text-icon-sm">report</span>
                  <span>
                    {depassements} risque{depassements > 1 ? "s" : ""} résiduel{depassements > 1 ? "s" : ""} dépasse{depassements > 1 ? "nt" : ""} actuellement le seuil d&apos;appétence fixé par le
                    Conseil d&apos;Administration (Score {score} &gt; Seuil {carto.seuilAppetence}).
                  </span>
                </p>
              ) : (
                <p className="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">
                  {liste.length} risque{liste.length > 1 ? "s" : ""} du registre dans cette cellule{carto.appetence ? "." : ", sous le seuil d’appétence du Conseil."}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-space-sm self-end md:self-auto">
            <button
              className="flex h-8 items-center gap-1 rounded-lg bg-surface-container px-3 font-label-sm text-label-sm font-semibold text-on-surface transition-colors hover:bg-surface-container-high"
              type="button"
              onClick={() => toast({ title: `Cellule P${p} × I${i} filtrée`, description: `${liste.length} risque(s) affiché(s).`, tone: "info" })}
            >
              <span className="material-symbols-outlined text-icon-sm">filter_list</span>
              <span>Filtrer cette cellule</span>
            </button>
            <button
              className="flex h-8 items-center gap-1 rounded-lg bg-primary px-3 font-label-sm text-label-sm font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary/90"
              type="button"
              onClick={() => toast({ title: "Plan d'atténuation assigné", description: `Notification envoyée aux propriétaires des ${liste.length} risque(s).` })}
            >
              <span className="material-symbols-outlined text-icon-sm">assignment_add</span>
              <span>Assigner plan d&apos;atténuation</span>
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="h-10 bg-surface-container font-caption text-caption font-semibold tracking-wider text-outline uppercase">
                <th className="w-28 px-space-md py-2">Code Réf.</th>
                <th className="min-w-80 px-space-md py-2">Intitulé du Risque &amp; Description</th>
                <th className="w-48 px-space-md py-2">Propriétaire / Resp.</th>
                <th className="w-36 px-space-md py-2 text-center">Contrôles Actifs</th>
                <th className="w-44 px-space-md py-2">Indicateur KRI</th>
                <th className="w-48 px-space-md py-2">Plan d&apos;atténuation</th>
                <th className="w-32 px-space-md py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30 font-body-sm text-body-sm">
              {liste.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-space-md py-space-xl text-center font-caption text-caption text-outline">
                    Aucun risque du registre n&apos;est positionné dans cette cellule.
                  </td>
                </tr>
              )}
              {liste.map((r, n) => {
                const tousEfficaces = r.controles > 0 && r.controlesEfficaces === r.controles;
                const majorite = r.controlesEfficaces * 2 > r.controles;
                return (
                  <tr key={r.id} className="transition-colors hover:bg-surface-container-low">
                    <td className="px-space-md py-3 font-mono font-bold text-primary">
                      <Link href={`/risques/${r.id}`} className="rounded bg-surface-container px-2 py-0.5 text-primary">
                        {r.reference ?? r.id}
                      </Link>
                    </td>
                    <td className="px-space-md py-3">
                      <Link href={`/risques/${r.id}`} className="block font-label-md text-label-md font-semibold text-on-surface hover:text-primary">
                        {r.libelle}
                      </Link>
                      <div className="mt-0.5 line-clamp-1 font-caption text-caption text-outline">{r.description}</div>
                    </td>
                    <td className="px-space-md py-3">
                      <div className="flex items-center gap-2">
                        <div
                          className={cn(
                            "flex h-6 w-6 items-center justify-center rounded-full font-caption text-mini font-bold",
                            n % 2 === 0 ? "bg-secondary-fixed text-on-secondary-fixed" : "bg-primary-fixed text-on-primary-fixed",
                          )}
                        >
                          {r.proprietaire.initiales}
                        </div>
                        <div>
                          <div className="font-label-sm text-label-sm font-semibold text-on-surface">{r.proprietaire.nom}</div>
                          <div className="font-caption text-caption text-outline">{r.proprietaire.fonction}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-space-md py-3 text-center">
                      <div
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-label-sm text-label-sm font-bold",
                          r.controles === 0
                            ? "bg-error-container text-on-error-container"
                            : majorite || tousEfficaces
                              ? "bg-secondary-container/40 text-on-secondary-container"
                              : "bg-surface-container text-on-surface",
                        )}
                      >
                        <span className={cn("material-symbols-outlined text-icon-xs", r.controles === 0 ? "text-error" : majorite ? "text-secondary" : "text-outline")}>
                          {r.controles === 0 ? "report" : majorite ? "verified" : "rule"}
                        </span>
                        <span>
                          {r.controlesEfficaces} / {r.controles} efficaces
                        </span>
                      </div>
                    </td>
                    <td className="px-space-md py-3">
                      {r.kri ? (
                        <div className="flex items-center gap-1.5">
                          <span className={cn("h-2.5 w-2.5 shrink-0 rounded-full", r.kri.alerte ? "animate-ping bg-error" : "bg-secondary")} />
                          <div>
                            <span className={cn("font-label-sm text-label-sm font-bold", r.kri.alerte ? "text-error" : "text-on-surface")}>{r.kri.libelle}</span>
                            <div className="font-caption text-caption text-outline">{r.kri.detail}</div>
                          </div>
                        </div>
                      ) : (
                        <span className="font-caption text-caption text-outline">—</span>
                      )}
                    </td>
                    <td className="px-space-md py-3">
                      <span
                        className={cn(
                          "rounded px-2 py-1 font-caption text-caption font-bold",
                          r.attenuation?.urgent ? "bg-error-container text-on-error-container" : "bg-surface-container-high text-on-surface",
                        )}
                      >
                        {r.attenuation?.libelle ?? r.plan.libelle}
                      </span>
                    </td>
                    <td className="px-space-md py-3 text-right">
                      <Link
                        href={`/risques/${r.id}`}
                        className="inline-flex h-8 items-center gap-1 rounded-md bg-surface-container px-2.5 font-label-sm text-label-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
                      >
                        <span>Détail</span>
                        <span className="material-symbols-outlined text-icon-xs">arrow_forward</span>
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col justify-between gap-space-sm border-t border-outline-variant/30 bg-surface-container-low/60 px-space-xl py-space-md sm:flex-row sm:items-center">
          <div className="flex items-center gap-space-xs font-caption text-caption text-outline">
            <span className="material-symbols-outlined text-icon-sm text-secondary">verified_user</span>
            <span>{carto.methodologie}</span>
          </div>
          <div className="font-mono font-caption text-caption text-outline">{carto.horodatage}</div>
        </div>
      </div>
    </>
  );
}
