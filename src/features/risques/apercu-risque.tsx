"use client";

import Link from "next/link";
import { Drawer } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { NiveauRisque } from "@/types/commun";
import type { Cotation, EntiteFiltre, RisqueDetaille, TendanceRisque } from "@/types/risques";
import { useT } from "@/i18n/client";

export const LIBELLE_NIVEAU: Record<NiveauRisque, string> = { critique: "Critique", eleve: "Élevé", modere: "Modéré", faible: "Faible" };

/** Pastille de score, aux couleurs du niveau. */
export const SCORE: Record<NiveauRisque, string> = {
  critique: "bg-risk-critique text-risk-critique-fg",
  eleve: "bg-risk-eleve text-risk-eleve-fg",
  modere: "bg-risk-modere text-risk-modere-fg",
  faible: "bg-risk-faible text-risk-faible-fg",
};

export const TENDANCE: Record<TendanceRisque, { icone: string; libelle: string; classe: string }> = {
  hausse: { icone: "trending_up", libelle: "En hausse", classe: "text-danger" },
  stable: { icone: "trending_flat", libelle: "Stable", classe: "text-on-surface-variant" },
  baisse: { icone: "trending_down", libelle: "En baisse", classe: "text-success" },
};

function TuileScore({ titre, cotation, alerte, tendance }: { titre: string; cotation: Cotation; alerte?: boolean; tendance?: TendanceRisque }) {
  const t = useT();
  const cote = cotation.score > 0;
  const td = tendance ? TENDANCE[tendance] : null;
  return (
    <div className={cn("rounded-xl border p-space-md", alerte ? "border-danger-line bg-danger-tint" : "border-line")}>
      <p className="text-caption text-on-surface-variant">{t(titre)}</p>
      {cote ? (
        <>
          <p className="mt-1 flex items-baseline gap-1.5">
            <span className={cn("rounded-lg px-2 py-0.5 text-headline-sm font-bold tabular", SCORE[cotation.niveau])}>{cotation.score}</span>
            <span className="text-caption text-on-surface-variant tabular">/ 25 · {t(LIBELLE_NIVEAU[cotation.niveau]).toLowerCase()}</span>
          </p>
          <p className="mt-1.5 text-caption text-on-surface-variant tabular">{t("Probabilité {p} × impact {i}", { p: cotation.probabilite, i: cotation.impact })}</p>
        </>
      ) : (
        <p className="mt-1 text-body-sm text-on-surface-variant">{t("Non coté")}</p>
      )}
      {td && cote && (
        <p className={cn("mt-1 flex items-center gap-1 text-caption", td.classe)}>
          <span className="material-symbols-outlined text-icon-xs">{td.icone}</span>
          {t(td.libelle)}
        </p>
      )}
    </div>
  );
}

const SECTION = "text-caption font-semibold tracking-wider text-on-surface-variant uppercase";

/** Panneau latéral : l’essentiel d’un risque sans quitter le registre. */
export function ApercuRisque({ risque, entites, onClose }: { risque: RisqueDetaille | null; entites: EntiteFiltre[]; onClose: () => void }) {
  const t = useT();
  const r = risque;
  // Identifiants sans libellé connu (entités hors référentiel) : non affichés.
  const nomsEntites = r ? r.entites.flatMap((id) => entites.find((e) => e.id === id)?.libelle ?? []) : [];
  const pctControles = r && r.controles > 0 ? Math.round((r.controlesEfficaces / r.controles) * 100) : 0;
  return (
    <Drawer
      open={!!r}
      onClose={onClose}
      width="max-w-md"
      title={r ? r.libelle : ""}
      description={r ? `${r.reference ?? r.id} · ${r.categorieLibelle}` : ""}
      footer={
        r && (
          <Link
            href={`/risques/${r.id}`}
            className="flex h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-primary-container text-label-md font-semibold text-on-primary transition-colors hover:bg-primary"
          >
            {t("Ouvrir la fiche")}
            <span className="material-symbols-outlined text-icon-md">arrow_forward</span>
          </Link>
        )
      }
    >
      {r && (
        <div className="flex flex-col gap-space-xl">
          {r.depassementAppetence && (
            <p className="inline-flex items-center gap-1 self-start rounded-full bg-danger px-2.5 py-1 text-caption font-bold text-on-error">
              <span className="material-symbols-outlined text-icon-xs">priority_high</span>
              {t("Hors appétence du Conseil")}
            </p>
          )}
          <div className="grid grid-cols-2 gap-space-sm">
            <TuileScore titre="Inhérent" cotation={r.inherent} />
            <TuileScore titre="Résiduel" cotation={r.residuel} alerte={r.depassementAppetence} tendance={r.tendance} />
          </div>

          {r.description && (
            <section className="flex flex-col gap-space-sm">
              <p className={SECTION}>{t("Description")}</p>
              <p className="text-body-sm leading-relaxed text-on-surface">{t(r.description)}</p>
            </section>
          )}

          <section className="flex flex-col gap-space-sm">
            <p className={SECTION}>{t("Signaux")}</p>
            {r.kri && (
              <div className={cn("flex items-start gap-space-sm rounded-xl border p-space-md", r.kri.alerte ? "border-danger-line" : "border-line")}>
                <span className={cn("material-symbols-outlined text-icon-lg", r.kri.alerte ? "text-danger" : "text-primary-container")}>monitoring</span>
                <div>
                  <p className="text-label-sm font-semibold text-on-surface">{t("KRI · {libelle}", { libelle: t(r.kri.libelle) })}</p>
                  <p className={cn("text-caption", r.kri.alerte ? "text-danger" : "text-on-surface-variant")}>{t(r.kri.detail)}</p>
                </div>
              </div>
            )}
            <div className="flex items-start gap-space-sm rounded-xl border border-line p-space-md">
              <span className="material-symbols-outlined text-icon-lg text-primary-container">shield</span>
              <div className="min-w-0 flex-1">
                <p className="text-label-sm font-semibold text-on-surface tabular">
                  {r.controles > 0 ? t("Contrôles · {e} efficaces sur {n}", { e: r.controlesEfficaces, n: r.controles }) : t("Aucun contrôle rattaché")}
                </p>
                <div className="mt-space-sm h-1.5 overflow-hidden rounded-full bg-surface-container-low">
                  <div className={cn("h-full rounded-full", pctControles >= 50 ? "bg-primary-container" : "bg-danger")} style={{ width: `${pctControles}%` }} />
                </div>
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-space-sm">
            <p className={SECTION}>{t("Traitement")}</p>
            <p className="text-body-sm font-semibold text-on-surface">{t(r.plan.libelle)}</p>
            {r.attenuation && (
              <p className={cn("flex items-center gap-1.5 text-body-sm", r.attenuation.urgent ? "text-danger" : "text-on-surface-variant")}>
                <span className="material-symbols-outlined text-icon-sm">{r.attenuation.urgent ? "priority_high" : "task_alt"}</span>
                {t(r.attenuation.libelle)}
              </p>
            )}
          </section>

          <section className="flex items-center gap-space-sm border-t border-line pt-space-lg">
            <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-forest-tint text-caption font-bold text-primary-container">
              {r.proprietaire.initiales}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-label-sm font-semibold text-on-surface">{r.proprietaire.nom}</p>
              <p className="truncate text-caption text-on-surface-variant">{t("Propriétaire · {fonction}", { fonction: r.proprietaire.fonction })}</p>
            </div>
            {nomsEntites.length > 0 && <p className="max-w-40 text-right text-caption text-on-surface-variant">{nomsEntites.map((e) => t(e)).join(", ")}</p>}
          </section>

          {(r.derniereRevue || r.prochaineRevue) && (
            <p className="text-caption text-on-surface-variant">
              {[r.derniereRevue && t("Dernière revue : {d}", { d: r.derniereRevue }), r.prochaineRevue && t("Prochaine revue : {d}", { d: r.prochaineRevue })].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
      )}
    </Drawer>
  );
}
