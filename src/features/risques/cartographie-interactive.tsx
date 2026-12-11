"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type MouseEvent } from "react";
import { useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { NiveauRisque } from "@/types/commun";
import type { CarteThermique, Cartographie, RisqueDetaille } from "@/types/risques";
import { lireRisquesCase, type RisquesCase } from "./actions-cartographie";
import { useT } from "@/i18n/client";

type Carte = "inherent" | "residuel";
type Vue = "comparer" | Carte;
type Selection = { carte: Carte; probabilite: number; impact: number };

const PROBABILITES = ["Improbable", "Rare", "Possible", "Probable", "Fréquent"];
const IMPACTS = ["Mineur", "Modéré", "Significatif", "Majeur", "Catastrophique"];

/** Couleur d'une case selon son niveau : pleine si la case contient des risques, atténuée sinon. */
const NIVEAU: Record<NiveauRisque, { libelle: string; plein: string; vide: string; pastille: string; plage: string }> = {
  critique: { libelle: "Critique", plein: "bg-risk-critique text-risk-critique-fg", vide: "bg-risk-critique/15", pastille: "bg-risk-critique", plage: "16–25" },
  eleve: { libelle: "Élevé", plein: "bg-risk-eleve text-risk-eleve-fg", vide: "bg-risk-eleve/25", pastille: "bg-risk-eleve", plage: "10–15" },
  modere: { libelle: "Modéré", plein: "bg-risk-modere text-risk-modere-fg", vide: "bg-risk-modere/30", pastille: "bg-risk-modere", plage: "5–9" },
  faible: { libelle: "Faible", plein: "bg-risk-faible text-risk-faible-fg", vide: "bg-risk-faible/40", pastille: "bg-risk-faible", plage: "1–4" },
};
const ORDRE: NiveauRisque[] = ["faible", "modere", "eleve", "critique"];

const parScore = (score: number): NiveauRisque => (score >= 16 ? "critique" : score >= 10 ? "eleve" : score >= 5 ? "modere" : "faible");

function Matrice({
  carte,
  donnees,
  selection,
  onSelect,
  niveauCase,
  axes,
  titre,
  sous,
  puce,
  grande,
}: {
  carte: Carte;
  donnees: CarteThermique;
  selection: Selection;
  onSelect: (s: Selection) => void;
  niveauCase: (p: number, i: number) => NiveauRisque;
  axes?: Cartographie["axes"];
  titre: string;
  sous: string;
  puce: { texte: string; classe: string };
  grande: boolean;
}) {
  const t = useT();
  const probabilites = axes?.probabilite ?? PROBABILITES;
  const impacts = axes?.impact ?? IMPACTS;
  return (
    <div className="flex min-w-0 flex-col gap-space-md">
      <div className="flex items-start justify-between gap-space-sm">
        <div>
          <h3 className="text-label-lg font-semibold text-forest-darker">{titre}</h3>
          <p className="text-caption text-on-surface-variant">{sous}</p>
        </div>
        <span className={cn("rounded-full px-2 py-0.5 text-caption font-semibold tabular", puce.classe)}>{puce.texte}</span>
      </div>
      <div className="grid grid-cols-[minmax(5.5rem,auto)_repeat(5,minmax(0,1fr))] gap-1">
        {donnees.lignes.map((ligne, l) => {
          const p = 5 - l;
          return (
            <div key={p} className="contents">
              <span className="flex items-center pr-1 text-caption text-on-surface-variant">
                <span className="truncate">
                  {p} · {t(probabilites[p - 1] ?? "")}
                </span>
              </span>
              {ligne.map((c, k) => {
                const i = k + 1;
                const niveau = NIVEAU[niveauCase(p, i)];
                const sel = selection.carte === carte && selection.probabilite === p && selection.impact === i;
                return (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={sel}
                    aria-label={t("Probabilité {p}, impact {i} : {nombre} risques", { p, i, nombre: c.nombre })}
                    onClick={() => onSelect({ carte, probabilite: p, impact: i })}
                    className={cn(
                      "flex items-center justify-center rounded-md text-label-lg font-bold tabular transition-[filter,box-shadow] hover:brightness-95",
                      grande ? "h-16" : "h-13",
                      c.nombre ? niveau.plein : niveau.vide,
                      sel && "ring-2 ring-forest-darker ring-offset-1",
                    )}
                  >
                    {c.nombre || ""}
                  </button>
                );
              })}
            </div>
          );
        })}
        <span />
        {impacts.map((im, k) => (
          <span key={im} className="truncate pt-1 text-center text-caption text-on-surface-variant" title={t(im)}>
            {k + 1} · {t(im)}
          </span>
        ))}
      </div>
      <div className="flex justify-between text-caption text-outline">
        <span>{t("↑ Probabilité")}</span>
        <span>{t("Impact →")}</span>
      </div>
    </div>
  );
}

/** Cartes thermiques inhérente / résiduelle et liste des risques de la case sélectionnée. */
export function CartographieInteractive({ carto, risques }: { carto: Cartographie; risques: RisqueDetaille[] }) {
  const t = useT();
  const toast = useToast();
  const [vue, setVue] = useState<Vue>("comparer");
  const router = useRouter();
  /** Clic sur une ligne de la case : ouvre la fiche du risque (sauf sur un lien ou une sélection de texte). */
  const ouvrir = (e: MouseEvent<HTMLTableRowElement>, id: string) => {
    if ((e.target as HTMLElement).closest("a, button") || window.getSelection()?.toString()) return;
    if (e.metaKey || e.ctrlKey) window.open(`/risques/${id}`, "_blank", "noopener");
    else router.push(`/risques/${id}`);
  };
  const [selection, setSelection] = useState<Selection>({ carte: "residuel", ...carto.selection });
  const { probabilite: p, impact: i } = selection;
  // Niveau d'une case : celui de la méthode (API) ou, à défaut, les seuils de score des maquettes.
  const niveauCase = (pr: number, im: number) => carto.niveauxResiduels?.[5 - pr]?.[im - 1] ?? parScore(pr * im);
  const niveau = NIVEAU[niveauCase(p, i)];
  // API réelle : la case est lue côté serveur (même périmètre et mêmes droits que la carte).
  const methode = carto.methodeCarte;
  const [caseApi, setCaseApi] = useState<RisquesCase | null>(null);
  const [lectureCase, lireCase] = useTransition();
  const choisir = (s: Selection) => {
    setSelection(s);
    if (methode)
      lireCase(async () =>
        setCaseApi(await lireRisquesCase(s.carte === "residuel" ? "residual" : "inherent", { likelihood: s.probabilite, impact: s.impact, methodKey: methode.cle, methodVersion: methode.version })),
      );
  };
  const changerVue = (v: Vue) => {
    setVue(v);
    if (v !== "comparer" && v !== selection.carte) choisir({ ...selection, carte: v });
  };
  const premiere = useRef(true);
  useEffect(() => {
    if (premiere.current && methode) {
      premiere.current = false;
      choisir(selection);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- lecture initiale de la case sélectionnée par défaut
  }, []);
  const idsCase = caseApi && !caseApi.erreur ? new Set(caseApi.risques.map((r) => r.id)) : null;
  const liste = risques.filter((r) => {
    if (methode && idsCase) return idsCase.has(r.id);
    const c = selection.carte === "residuel" ? r.residuel : r.inherent;
    return c.probabilite === p && c.impact === i;
  });
  // Risques de la case absents du registre chargé (au-delà de la première page).
  const horsRegistre = methode && caseApi ? caseApi.risques.filter((r) => !risques.some((x) => x.id === r.id)) : [];
  const nombreCase = methode ? (caseApi && !caseApi.erreur ? caseApi.total : null) : liste.length;
  const autre: Carte = selection.carte === "residuel" ? "inherent" : "residuel";
  const libelleCarte = selection.carte === "residuel" ? t("Résiduel") : t("Inhérent");

  const matrice = (carte: Carte) => (
    <Matrice
      key={carte}
      carte={carte}
      donnees={carte === "inherent" ? carto.inherent : carto.residuel}
      selection={selection}
      onSelect={choisir}
      niveauCase={niveauCase}
      axes={carto.axes}
      grande={vue !== "comparer"}
      titre={carte === "inherent" ? t("Risque inhérent") : t("Risque résiduel")}
      sous={carte === "inherent" ? t("Avant contrôles") : t("Après contrôles")}
      puce={
        carte === "inherent"
          ? { texte: t("{n} risques", { n: Object.values(carto.inherent.repartition).reduce((a, b) => a + b, 0) }), classe: "bg-surface-container-low text-on-surface-variant" }
          : { texte: t("Atténuation {v}", { v: carto.attenuationBrute }), classe: "bg-success-tint text-success" }
      }
    />
  );

  const VUES: { id: Vue; libelle: string; icone: string }[] = [
    { id: "comparer", libelle: t("Comparer"), icone: "splitscreen" },
    { id: "inherent", libelle: t("Inhérent"), icone: "crop_square" },
    { id: "residuel", libelle: t("Résiduel"), icone: "crop_square" },
  ];

  return (
    <section aria-labelledby="titre-matrices" className="flex flex-col gap-space-lg rounded-xl border border-line bg-surface-container-lowest p-space-xl shadow-hairline">
      <div className="flex flex-wrap items-center justify-between gap-space-md">
        <div>
          <h2 id="titre-matrices" className="text-headline-sm font-semibold text-forest-darker">
            {t("Matrices probabilité × impact")}
          </h2>
          <p className="text-caption text-on-surface-variant">{t("Cliquez sur une case pour afficher ses risques.")}</p>
        </div>
        <div role="group" aria-label={t("Vue des matrices")} className="inline-flex rounded-lg bg-surface-container p-0.5">
          {VUES.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={vue === v.id}
              onClick={() => changerVue(v.id)}
              className={cn(
                "flex h-8 items-center gap-1 rounded-md px-space-md text-label-sm font-semibold transition-colors",
                vue === v.id ? "bg-surface-container-lowest text-forest-darker shadow-xs" : "text-on-surface-variant hover:text-on-surface",
              )}
            >
              <span className="material-symbols-outlined text-icon-sm">{v.icone}</span>
              {v.libelle}
            </button>
          ))}
        </div>
      </div>

      <div className={cn("grid grid-cols-1 gap-space-xl", vue === "comparer" ? "xl:grid-cols-2" : "xl:grid-cols-[1.05fr_1fr]")}>
        {vue === "comparer" ? [matrice("inherent"), matrice("residuel")] : matrice(vue)}

        <div className={cn("flex min-w-0 flex-col gap-space-sm", vue === "comparer" && "border-t border-line pt-space-lg xl:col-span-2")}>
          <div className="flex flex-wrap items-center justify-between gap-space-sm">
            <div className="flex items-center gap-space-sm">
              <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-label-md font-bold tabular", niveau.plein)}>{p * i}</span>
              <div>
                <p className="text-label-md font-semibold text-on-surface">{t("{carte} · Probabilité {p} × Impact {i} · {niveau}", { carte: libelleCarte, p, i, niveau: t(niveau.libelle) })}</p>
                <p className="text-caption text-on-surface-variant">
                  {lectureCase || nombreCase === null ? (caseApi?.erreur ? caseApi.erreur : t("Lecture de la case…")) : t("{n} risque(s) dans cette case", { n: nombreCase })}
                </p>
              </div>
            </div>
            {!methode && liste.length > 0 && (
              <button
                type="button"
                onClick={() => toast({ title: t("Plan d'atténuation assigné"), description: t("Notification envoyée aux propriétaires des {n} risque(s).", { n: liste.length }) })}
                className="flex h-8 items-center gap-1 rounded-lg bg-surface-container px-3 text-label-sm font-semibold text-on-surface transition-colors hover:bg-surface-container-high"
              >
                <span className="material-symbols-outlined text-icon-sm">assignment_add</span>
                {t("Assigner un plan")}
              </button>
            )}
          </div>

          {liste.length === 0 && horsRegistre.length === 0 ? (
            <p className="rounded-lg border border-dashed border-line px-space-md py-space-lg text-center text-body-sm text-on-surface-variant">
              {t("Aucun risque dans cette case. Choisissez une case colorée.")}
            </p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-line">
              <table className="w-full border-collapse text-left text-body-sm">
                <thead>
                  <tr className="bg-surface-container-low text-caption font-semibold tracking-wider text-on-surface-variant uppercase">
                    <th className="w-28 px-space-md py-2">{t("Réf.")}</th>
                    <th className="px-space-md py-2">{t("Risque")}</th>
                    <th className="w-44 px-space-md py-2">{t("Propriétaire")}</th>
                    <th className="w-32 px-space-md py-2">{t("Contrôles")}</th>
                    <th className="w-36 px-space-md py-2">{autre === "residuel" ? t("Résiduel") : t("Inhérent")}</th>
                    <th className="w-10 px-space-sm py-2">
                      <span className="sr-only">{t("Fiche")}</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {liste.map((r) => {
                    const c = autre === "residuel" ? r.residuel : r.inherent;
                    const nv = c.score > 0 ? NIVEAU[c.niveau] : null;
                    return (
                      <tr key={r.id} onClick={(e) => ouvrir(e, r.id)} className="cursor-pointer transition-colors hover:bg-surface-container-low">
                        <td className="px-space-md py-2.5 font-mono font-semibold whitespace-nowrap text-forest">
                          <Link href={`/risques/${r.id}`} className="hover:underline">
                            {r.reference ?? r.id}
                          </Link>
                        </td>
                        <td className="px-space-md py-2.5">
                          <Link href={`/risques/${r.id}`} className="font-semibold text-on-surface hover:text-forest hover:underline">
                            {t(r.libelle)}
                          </Link>
                          {r.description && <p className="line-clamp-1 text-caption text-on-surface-variant">{t(r.description)}</p>}
                        </td>
                        <td className="px-space-md py-2.5 text-on-surface-variant">{r.proprietaire.nom}</td>
                        <td className="px-space-md py-2.5">
                          <span className={cn("text-label-sm font-semibold tabular", r.controles === 0 ? "text-danger" : "text-on-surface")}>
                            {r.controles === 0 ? t("Aucun") : t("{e} / {n} efficaces", { e: r.controlesEfficaces, n: r.controles })}
                          </span>
                        </td>
                        <td className="px-space-md py-2.5">
                          {nv ? (
                            <span className={cn("rounded-full px-2 py-0.5 text-caption font-semibold whitespace-nowrap tabular", nv.plein)}>
                              {t(nv.libelle)} · {c.score}
                            </span>
                          ) : (
                            <span className="text-caption text-outline">{t("Non coté")}</span>
                          )}
                        </td>
                        <td className="px-space-sm py-2.5 text-right">
                          <Link
                            href={`/risques/${r.id}`}
                            aria-label={t("Ouvrir la fiche")}
                            title={t("Ouvrir la fiche")}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container hover:text-forest"
                          >
                            <span className="material-symbols-outlined text-icon-md">chevron_right</span>
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                  {horsRegistre.map((r) => (
                    <tr key={r.id} onClick={(e) => ouvrir(e, r.id)} className="cursor-pointer transition-colors hover:bg-surface-container-low">
                      <td className="px-space-md py-2.5 font-mono font-semibold whitespace-nowrap text-forest">
                        <Link href={`/risques/${r.id}`} className="hover:underline">
                          {r.reference}
                        </Link>
                      </td>
                      <td colSpan={5} className="px-space-md py-2.5">
                        <span className="font-semibold text-on-surface">{t(r.titre)}</span>
                        <span className="ml-2 text-caption text-on-surface-variant">
                          {t("{statut} • inhérent {inherent} • résiduel {residuel}", { statut: r.statut, inherent: r.inherent, residuel: r.residuel })}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-space-lg gap-y-space-sm border-t border-line pt-space-md">
        {ORDRE.map((n) => (
          <span key={n} className="inline-flex items-center gap-1.5 text-caption text-on-surface">
            <span className={cn("h-3 w-3 rounded-sm", NIVEAU[n].pastille)} />
            {t(NIVEAU[n].libelle)}
            {!carto.niveauxResiduels && <span className="text-outline tabular">{NIVEAU[n].plage}</span>}
          </span>
        ))}
        <span className="ml-auto inline-flex items-center gap-1 text-caption text-on-surface-variant">
          <span className="material-symbols-outlined text-icon-sm text-forest">verified_user</span>
          {t(carto.methodologie)}
          <span className="text-outline">· {carto.horodatage}</span>
        </span>
      </div>
    </section>
  );
}
