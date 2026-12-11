"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { FilialeId, NiveauRisque } from "@/types/commun";
import type { CategorieRcm, CelluleRcm, ControleRcm, InspectionRcm, RisqueRcm } from "@/types/controle-interne";
import { MenuFiltre } from "./menu-filtre";
import { useT } from "@/i18n/client";

const NIVEAU: Record<NiveauRisque, { libelle: string; classes: string }> = {
  critique: { libelle: "Critique", classes: "bg-error text-on-error" },
  eleve: { libelle: "Élevé", classes: "bg-risk-eleve text-risk-eleve-fg" },
  modere: { libelle: "Modéré", classes: "bg-risk-modere text-risk-modere-fg" },
  faible: { libelle: "Faible", classes: "bg-risk-faible text-risk-faible-fg" },
};

const SCORE_RESIDUEL: Record<RisqueRcm["residuel"]["ton"], string> = {
  error: "text-error font-bold",
  neutral: "text-on-surface font-medium",
  secondary: "text-secondary font-bold",
};

const BARRE: Record<RisqueRcm["barre"], string> = { error: "bg-error", primary: "bg-primary", secondary: "bg-secondary" };

const BADGE_INSPECTION: Record<InspectionRcm["badgeTon"], string> = {
  error: "bg-error text-on-error",
  warning: "bg-risk-modere text-risk-modere-fg",
  secondary: "bg-secondary-container text-on-secondary-container",
};

const CATEGORIES: { valeur: CategorieRcm | "toutes"; libelle: string }[] = [
  { valeur: "toutes", libelle: "Toutes catégories" },
  { valeur: "cyber", libelle: "Cyber & Sécurité SI" },
  { valeur: "lcb-ft", libelle: "LCB-FT" },
  { valeur: "gouvernance", libelle: "Gouvernance & Éthique" },
  { valeur: "reglementaire", libelle: "Juridique & Réglementaire" },
  { valeur: "tiers", libelle: "Tiers & Opérationnel" },
];

type FiltreEfficacite = "tous" | "efficace" | "partiel" | "deficient" | "orphelin";
const EFFICACITES: { valeur: FiltreEfficacite; libelle: string }[] = [
  { valeur: "tous", libelle: "Tous niveaux" },
  { valeur: "efficace", libelle: "Contrôle efficace" },
  { valeur: "partiel", libelle: "Partiellement efficace" },
  { valeur: "deficient", libelle: "Inefficace / Déficient" },
  { valeur: "orphelin", libelle: "Risques orphelins" },
];

const EFFICACITE_LIGNE: Record<"efficace" | "partiel" | "deficient", string> = {
  efficace: "Efficace",
  partiel: "Partiellement efficace",
  deficient: "Inefficace / Déficient",
};

type Props = {
  controles: ControleRcm[];
  risques: RisqueRcm[];
  inspections: InspectionRcm[];
  totalRisques: number;
  totalPages: number;
  perimetres: { valeur: FilialeId | "groupe"; libelle: string }[];
};

function Cellule({ cellule }: { cellule: CelluleRcm }) {
  const t = useT();
  switch (cellule.type) {
    case "efficace":
      return (
        <div className="inline-flex items-center gap-1 rounded bg-primary-container px-2 py-1 font-caption text-caption font-semibold text-on-primary shadow-xs">
          <span className="material-symbols-outlined text-icon-2xs text-secondary-fixed">check</span>
          <span className="tabular">{cellule.taux} %</span>
        </div>
      );
    case "partiel":
      return (
        <div className="inline-flex items-center gap-1 rounded bg-risk-modere px-2 py-1 font-caption text-caption font-semibold text-risk-modere-fg">
          <span className="material-symbols-outlined text-icon-2xs">{cellule.icone}</span>
          <span className="tabular">{cellule.taux} %</span>
        </div>
      );
    case "deficient":
      return (
        <div className="inline-flex items-center gap-1 rounded bg-error px-2 py-1 font-caption text-caption font-semibold text-on-error shadow-xs" title={t(cellule.titre)}>
          <span className="material-symbols-outlined text-icon-2xs">error</span>
          <span className="tabular">{cellule.taux} %</span>
        </div>
      );
    case "absent":
      return (
        <span className="inline-flex h-7 w-7 items-center justify-center rounded bg-error/10 text-error" title={t(cellule.titre)}>
          <span className="material-symbols-outlined text-icon-sm">{cellule.icone}</span>
        </span>
      );
    case "non-applicable":
      return <span className="text-body-lg font-bold text-outline-variant">–</span>;
    case "tiret":
      return <>–</>;
    default:
      return <>•</>;
  }
}

/** Barre de filtres, matrice croisée (ou tableau linéaire) et panneau d'inspection Govern AI de la RCM. */
export function MatriceInteractive({ controles, risques, inspections, totalRisques, totalPages, perimetres }: Props) {
  const t = useT();
  const toast = useToast();
  const [recherche, setRecherche] = useState("");
  const [categorie, setCategorie] = useState<CategorieRcm | "toutes">("toutes");
  const [perimetre, setPerimetre] = useState<FilialeId | "groupe">("senegal");
  const [efficacite, setEfficacite] = useState<FiltreEfficacite>("tous");
  const [vue, setVue] = useState<"matrice" | "lineaire">("matrice");
  const [compact, setCompact] = useState(false);
  const [selection, setSelection] = useState(risques[0]?.id ?? "");
  const [eclair, setEclair] = useState(false);
  const minuterie = useRef<ReturnType<typeof setTimeout> | null>(null);

  const visibles = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return risques.filter((r) => {
      if (categorie !== "toutes" && r.categorie !== categorie) return false;
      if (perimetre !== "groupe" && !r.filiales.includes(perimetre)) return false;
      const cellules = Object.values(r.cellules);
      if (efficacite === "orphelin" && r.couverture.type !== "orphelin") return false;
      if (efficacite !== "tous" && efficacite !== "orphelin" && !cellules.some((c) => c.type === efficacite)) return false;
      if (!q) return true;
      const controlesLies = controles.filter((c) => ["efficace", "partiel", "deficient"].includes(r.cellules[c.id]?.type ?? ""));
      return [r.id, r.libelle, r.macroProcessus, ...controlesLies.flatMap((c) => [c.id, c.libelle])].some((v) => v.toLowerCase().includes(q));
    });
  }, [risques, controles, recherche, categorie, perimetre, efficacite]);

  const inspection = inspections.find((i) => i.risqueId === selection) ?? inspections[0];

  function selectionner(id: string) {
    setSelection(id);
    // Retour visuel identique au script de la maquette : liseré sur le panneau d'inspection pendant 700 ms.
    setEclair(true);
    if (minuterie.current) clearTimeout(minuterie.current);
    minuterie.current = setTimeout(() => setEclair(false), 700);
  }

  const py = compact ? "py-2" : "py-4";

  return (
    <>
      <div className="flex flex-col gap-space-md">
        <div className="flex flex-col items-stretch justify-between gap-space-md rounded-xl bg-surface-container-lowest p-space-xl shadow-xs xl:flex-row xl:items-center">
          <div className="relative min-w-70 flex-1">
            <span className="material-symbols-outlined absolute top-2.5 left-3 text-icon-md text-outline">search</span>
            <input
              className="h-10 w-full rounded bg-surface pr-4 pl-9 font-body-sm text-body-sm text-on-surface transition-all placeholder:text-outline focus:bg-surface-container-lowest focus:ring-1 focus:ring-primary-container focus:outline-hidden"
              placeholder={t("Rechercher un risque, un code contrôle, un responsable...")}
              type="text"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              aria-label={t("Rechercher dans la matrice")}
            />
          </div>
          <div className="flex flex-wrap items-center gap-space-sm">
            <MenuFiltre libelle={t("Catégorie")} valeur={categorie} options={CATEGORIES} onChange={setCategorie} />
            <MenuFiltre libelle={t("Périmètre")} valeur={perimetre} options={perimetres} onChange={setPerimetre} />
            <MenuFiltre libelle={t("Efficacité")} valeur={efficacite} options={EFFICACITES} onChange={setEfficacite} />
            <div className="flex items-center rounded bg-surface-container p-0.5" role="tablist" aria-label={t("Mode d'affichage")}>
              {(
                [
                  { valeur: "matrice", libelle: t("Matrice croisée"), icone: "grid_on" },
                  { valeur: "lineaire", libelle: t("Tableau linéaire"), icone: "table_rows" },
                ] as const
              ).map((v) => (
                <button
                  key={v.valeur}
                  type="button"
                  role="tab"
                  aria-selected={vue === v.valeur}
                  onClick={() => setVue(v.valeur)}
                  className={cn(
                    "flex items-center gap-1.5 rounded px-space-md py-1.5 font-label-sm text-label-sm",
                    vue === v.valeur ? "bg-surface-container-lowest font-bold text-primary shadow-xs" : "font-medium text-on-surface-variant hover:text-on-surface",
                  )}
                >
                  <span className="material-symbols-outlined text-icon-sm">{v.icone}</span>
                  <span>{t(v.libelle)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-space-md rounded-lg bg-surface-container-low px-space-lg py-2.5 font-caption text-caption text-on-surface-variant">
          <div className="flex items-center gap-2">
            <span className="font-semibold tracking-wider text-primary uppercase">{t("Légende d'évaluation:")}</span>
          </div>
          <div className="flex flex-wrap items-center gap-space-xl">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-primary-container" />
              <span className="font-medium text-on-surface">{t("Contrôle Efficace (Atténuation optimale)")}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-risk-modere" />
              <span className="font-medium text-on-surface">{t("Partiellement Efficace (Réserve mineure)")}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-error" />
              <span className="font-medium text-on-surface">{t("Inefficace / Déficient (Remédiation)")}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-surface-container-highest" />
              <span className="text-outline">{t("Non applicable / Pas de relation")}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="rounded bg-error px-1.5 py-0.5 text-tiny font-bold text-on-error uppercase">{t("Orphelin")}</span>
              <span className="font-semibold text-error">{t("Risque sans contrôle associé")}</span>
            </div>
          </div>
        </div>
      </div>

      <div id="matrice-rcm" className="flex w-full flex-col overflow-hidden rounded-xl bg-surface-container-lowest shadow-md">
        <div className="relative overflow-x-auto">
          {vue === "matrice" ? (
            <table className="w-full min-w-325 border-collapse text-left">
              <thead>
                <tr className="bg-surface-container font-label-sm text-label-sm tracking-wider text-on-surface-variant uppercase">
                  <th className="sticky left-0 z-20 w-28 bg-surface-container px-4 py-3 font-bold text-on-surface" scope="col">
                    {t("Réf. Risque")}
                  </th>
                  <th className="sticky left-28 z-20 min-w-85 bg-surface-container px-4 py-3 font-bold text-on-surface" scope="col">
                    {t("Intitulé du Risque & Macro-processus")}
                  </th>
                  <th className="w-28 px-3 py-3 text-center" scope="col">
                    {t("Score Inhérent")}
                  </th>
                  <th className="w-28 px-3 py-3 text-center" scope="col">
                    {t("Score Résiduel")}
                  </th>
                  <th className="min-w-40 px-4 py-3" scope="col">
                    {t("Statut Couverture")}
                  </th>
                  {controles.map((c) => (
                    <th key={c.id} className="w-40 bg-surface-container-high/60 px-3 py-3 text-center" scope="col">
                      <div className="flex flex-col items-center">
                        <span className="font-caption text-caption font-bold text-primary">{c.id}</span>
                        <span className="max-w-35 truncate text-mini text-on-surface-variant normal-case">{t(c.libelle)}</span>
                        <span className="text-tiny font-semibold text-secondary">{c.nature}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y-0 font-body-sm text-body-sm text-on-surface">
                {visibles.length === 0 && (
                  <tr>
                    <td colSpan={5 + controles.length} className="px-4 py-space-3xl text-center text-on-surface-variant">
                      {t("Aucun risque ne correspond aux filtres sélectionnés.")}
                    </td>
                  </tr>
                )}
                {visibles.map((r, i) => {
                  const pair = !r.urgent && visibles.slice(0, i).filter((x) => !x.urgent).length % 2 === 1;
                  const fondSticky = r.urgent
                    ? "bg-danger-tint group-hover:bg-danger-line"
                    : pair
                      ? "bg-surface-container-low/80 group-hover:bg-surface-container-low"
                      : "bg-surface-container-lowest group-hover:bg-surface-container-low";
                  return (
                    <tr
                      key={r.id}
                      onClick={() => selectionner(r.id)}
                      aria-selected={selection === r.id}
                      className={cn(
                        "group cursor-pointer transition-colors",
                        r.urgent
                          ? "relative bg-error-container/40 hover:bg-error-container/60"
                          : pair
                            ? "bg-surface-container-low/40 hover:bg-surface-container-low"
                            : "bg-surface-container-lowest hover:bg-surface-container-low",
                      )}
                    >
                      <td className={cn("sticky left-0 z-10 px-4 font-semibold", py, fondSticky, r.urgent ? "text-error" : "text-primary")}>
                        <div className="flex items-center gap-1.5">
                          <span className={cn("h-6 w-1.5 rounded-full", BARRE[r.barre])} />
                          <Link href={`/risques/${r.id}`} onClick={(e) => e.stopPropagation()} className="tabular hover:underline">
                            {r.id}
                          </Link>
                          {r.urgent && <span className="rounded bg-error px-1 font-caption text-micro font-bold text-on-error uppercase">{t("Urgent")}</span>}
                        </div>
                      </td>
                      <td className={cn("sticky left-28 z-10 px-4", py, fondSticky)}>
                        <div className="flex flex-col">
                          <span className={cn("font-label-md text-label-md text-on-surface", r.urgent ? "leading-snug font-bold" : "font-semibold")}>{t(r.libelle)}</span>
                          <span className="mt-0.5 font-caption text-caption text-on-surface-variant">{t("Macro-processus: {macroProcessus}", { macroProcessus: r.macroProcessus })}</span>
                        </div>
                      </td>
                      <td className={cn("px-3 text-center", py)}>
                        <div className="inline-flex flex-col items-center">
                          <span className={cn("rounded px-2 py-0.5 font-caption text-caption leading-tight font-bold", NIVEAU[r.inherent.niveau].classes)}>{t(NIVEAU[r.inherent.niveau].libelle)}</span>
                          <span className="mt-0.5 font-mono text-mini text-on-surface-variant">{r.inherent.score}</span>
                        </div>
                      </td>
                      <td className={cn("px-3 text-center", py)}>
                        <div className="inline-flex flex-col items-center">
                          <span className={cn("rounded px-2 py-0.5 font-caption text-caption leading-tight font-bold", NIVEAU[r.residuel.niveau].classes)}>{t(NIVEAU[r.residuel.niveau].libelle)}</span>
                          <span className={cn("mt-0.5 font-mono text-mini", SCORE_RESIDUEL[r.residuel.ton])}>{r.residuel.score}</span>
                        </div>
                      </td>
                      <td className={cn("px-4", py)}>
                        {r.couverture.type === "orphelin" ? (
                          <div className="flex flex-col gap-1">
                            <span className="inline-flex items-center gap-1 rounded bg-error px-2 py-1 font-label-sm text-mini font-bold text-on-error">
                              <span className="material-symbols-outlined text-icon-xs">report</span>
                              {t(r.couverture.libelle)}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toast({ title: `Association d'un contrôle à ${r.id}`, description: "Sélectionnez un contrôle de la bibliothèque à rattacher.", tone: "warning" });
                              }}
                              className="mt-1 flex items-center gap-1 text-left font-caption text-caption font-bold text-error underline hover:text-on-error-container"
                            >
                              <span className="material-symbols-outlined text-icon-2xs">add_circle</span>
                              {t("Associer immédiatement")}
                            </button>
                          </div>
                        ) : (
                          <span
                            className={cn(
                              "flex w-fit items-center gap-1 rounded px-2 py-1 font-label-sm text-mini font-semibold",
                              r.couverture.type === "partiel" ? "bg-risk-modere text-risk-modere-fg" : "bg-secondary-container text-on-secondary-container",
                            )}
                          >
                            <span className="material-symbols-outlined text-icon-xs">{r.couverture.icone}</span>
                            {t(r.couverture.libelle)}
                          </span>
                        )}
                      </td>
                      {controles.map((c) => {
                        const cellule = r.cellules[c.id] ?? { type: "vide" };
                        const discret = cellule.type === "vide" || cellule.type === "tiret";
                        return (
                          <td key={c.id} className={cn("px-3 text-center", py, discret && "text-outline-variant")}>
                            <Cellule cellule={cellule} />
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-surface-container font-label-sm text-label-sm tracking-wider text-on-surface-variant uppercase">
                  <th className="px-4 py-3 font-bold text-on-surface" scope="col">
                    {t("Réf. Risque")}
                  </th>
                  <th className="px-4 py-3 font-bold text-on-surface" scope="col">
                    {t("Intitulé du Risque")}
                  </th>
                  <th className="px-4 py-3" scope="col">
                    {t("Contrôle")}
                  </th>
                  <th className="px-4 py-3" scope="col">
                    {t("Nature")}
                  </th>
                  <th className="px-4 py-3 text-center" scope="col">
                    {t("Efficacité")}
                  </th>
                </tr>
              </thead>
              <tbody className="font-body-sm text-body-sm text-on-surface">
                {visibles.flatMap((r) => {
                  const liens = controles.filter((c) => ["efficace", "partiel", "deficient"].includes(r.cellules[c.id]?.type ?? ""));
                  const ligneRisque = (
                    <>
                      <td className={cn("px-4 font-semibold", py, r.urgent ? "text-error" : "text-primary")}>
                        <Link href={`/risques/${r.id}`} onClick={(e) => e.stopPropagation()} className="tabular hover:underline">
                          {r.id}
                        </Link>
                      </td>
                      <td className={cn("max-w-md px-4", py)}>
                        <span className="line-clamp-2 font-semibold">{t(r.libelle)}</span>
                      </td>
                    </>
                  );
                  if (liens.length === 0) {
                    return [
                      <tr key={r.id} onClick={() => selectionner(r.id)} className="cursor-pointer bg-error-container/40 transition-colors hover:bg-error-container/60">
                        {ligneRisque}
                        <td colSpan={3} className={cn("px-4 font-bold text-error", py)}>
                          {t("Aucun contrôle associé · risque orphelin")}
                        </td>
                      </tr>,
                    ];
                  }
                  return liens.map((c) => {
                    const cellule = r.cellules[c.id];
                    return (
                      <tr
                        key={`${r.id}-${c.id}`}
                        onClick={() => selectionner(r.id)}
                        className="cursor-pointer transition-colors odd:bg-surface-container-lowest even:bg-surface-container-low/40 hover:bg-surface-container-low"
                      >
                        {ligneRisque}
                        <td className={cn("px-4", py)}>
                          <span className="font-caption text-caption font-bold text-primary">{c.id}</span>
                          <span className="block text-mini text-on-surface-variant">{t(c.libelle)}</span>
                        </td>
                        <td className={cn("px-4 text-mini font-semibold text-secondary", py)}>{c.nature}</td>
                        <td className={cn("px-4 text-center", py)} title={t(EFFICACITE_LIGNE[cellule.type as keyof typeof EFFICACITE_LIGNE])}>
                          <Cellule cellule={cellule} />
                        </td>
                      </tr>
                    );
                  });
                })}
              </tbody>
            </table>
          )}
        </div>
        <div className="flex flex-col items-center justify-between gap-space-md bg-surface-container-low p-space-md font-body-sm text-body-sm text-on-surface-variant sm:flex-row">
          <div className="flex items-center gap-space-md">
            <span>
              {t("Affichage de")} <strong>{visibles.length}</strong> {t("risques prioritaires sur")} <strong>{totalRisques}</strong>
            </span>
            <div className="h-4 w-px bg-outline-variant" />
            <div className="flex items-center gap-1 font-caption text-caption">
              <span>{t("Densité:")}</span>
              <button
                type="button"
                onClick={() => setCompact((c) => !c)}
                title={t("Changer la densité des lignes")}
                className="rounded bg-surface-container-highest px-2 py-0.5 font-bold text-primary"
              >
                {compact ? t("Compacte (36px)") : t("Standard (48px)")}
              </button>
            </div>
          </div>
          <nav className="flex items-center gap-space-sm" aria-label={t("Pagination de la matrice")}>
            <button
              type="button"
              disabled
              aria-label={t("Page précédente")}
              className="flex h-8 w-8 items-center justify-center rounded bg-surface-container-lowest transition-colors hover:bg-surface-container disabled:opacity-40"
            >
              <span className="material-symbols-outlined text-icon-md">chevron_left</span>
            </button>
            <span aria-current="page" className="rounded bg-primary-container px-3 py-1 text-caption font-bold text-on-primary">
              1
            </span>
            {[2, 3, "…", totalPages, "suivant"].map((p) =>
              p === "…" ? (
                <span key="ellipse" className="text-outline">
                  …
                </span>
              ) : p === "suivant" ? (
                <button
                  key="suivant"
                  type="button"
                  aria-label={t("Page suivante")}
                  onClick={() => toast({ title: "Page 2 de la matrice", description: "Les risques suivants seront chargés depuis l'API.", tone: "info" })}
                  className="flex h-8 w-8 items-center justify-center rounded bg-surface-container-lowest transition-colors hover:bg-surface-container"
                >
                  <span className="material-symbols-outlined text-icon-md">chevron_right</span>
                </button>
              ) : (
                <button
                  key={p}
                  type="button"
                  onClick={() => toast({ title: `Page ${p} de la matrice`, description: "Les risques suivants seront chargés depuis l'API.", tone: "info" })}
                  className="cursor-pointer rounded bg-surface-container-lowest px-3 py-1 text-caption font-medium text-on-surface transition-colors hover:bg-surface-container"
                >
                  {p}
                </button>
              ),
            )}
          </nav>
        </div>
      </div>

      {inspection && (
        <section
          id="inspectorPanel"
          aria-live="polite"
          aria-label={t("Inspection du risque {risqueId}", { risqueId: inspection.risqueId })}
          className={cn("rounded-xl bg-surface-container-lowest p-space-xl shadow-md transition-all duration-300", eclair && "ring-2 ring-primary-container")}
        >
          <div className="flex flex-col items-start justify-between gap-space-xl lg:flex-row lg:items-center">
            <div className="flex flex-1 items-start gap-space-lg">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-secondary-fixed shadow-xs">
                <span className="material-symbols-outlined text-icon-3xl text-on-secondary-fixed">auto_awesome</span>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={cn("rounded px-2 py-0.5 font-caption text-caption font-bold tracking-wider uppercase", BADGE_INSPECTION[inspection.badgeTon])}>{inspection.badge}</span>
                  <span className="font-label-md text-label-md font-bold text-primary">{t(inspection.titre)}</span>
                  <span className="font-mono font-caption text-caption text-on-surface-variant">{inspection.confiance}</span>
                </div>
                <p className="max-w-4xl font-body-md text-body-md leading-relaxed text-on-surface">
                  {inspection.segments.map((s, i) =>
                    s.style === "gras" ? (
                      <strong key={i}>{t(s.texte)}</strong>
                    ) : s.style === "attenue" ? (
                      <span key={i} className="text-on-surface-variant">
                        {t(s.texte)}
                      </span>
                    ) : (
                      <span key={i}>{t(s.texte)}</span>
                    ),
                  )}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-space-sm">
              <button
                type="button"
                onClick={() => toast({ title: "RCCI et CISO notifiés", description: `Alerte transmise à Adesuwa Okonkwo et Koffi Touré au sujet de ${inspection.risqueId}.` })}
                className="flex h-10 items-center gap-1.5 rounded bg-surface-container px-space-md font-label-sm text-label-sm font-semibold text-on-surface transition-colors hover:bg-surface-container-high"
              >
                <span className="material-symbols-outlined text-icon-md">notification_important</span>
                <span>{t("Notifier RCCI & CISO")}</span>
              </button>
              <button
                type="button"
                onClick={() => toast({ title: "Contrôle ad-hoc créé", description: `Brouillon de contrôle rattaché au risque ${inspection.risqueId}.` })}
                className="flex h-10 items-center gap-1.5 rounded bg-surface-container px-space-md font-label-sm text-label-sm font-semibold text-on-surface transition-colors hover:bg-surface-container-high"
              >
                <span className="material-symbols-outlined text-icon-md">add_box</span>
                <span>{t("Créer un contrôle ad-hoc")}</span>
              </button>
              <button
                type="button"
                onClick={() => toast({ title: "Recommandation IA appliquée", description: `La matrice sera recalculée pour ${inspection.risqueId} après validation du RCCI.` })}
                className="flex h-10 items-center gap-1.5 rounded bg-primary-container px-space-lg font-label-sm text-label-sm font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary"
              >
                <span className="material-symbols-outlined text-icon-md text-secondary-fixed">check_circle</span>
                <span>{t("Appliquer la recommandation IA")}</span>
              </button>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
