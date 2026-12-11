"use client";

import { useState } from "react";
import { Badge, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { CaseSod } from "@/types/administration-roles";
import { useRoles } from "./contexte";
import { libelleDroit } from "./sod";
import { useT } from "@/i18n/client";

const FILTRES = [
  { valeur: "toutes", libelle: "Toutes les règles" },
  { valeur: "conflits", libelle: "En conflit" },
] as const;

/** Règles de séparation des tâches et conflits détectés en direct sur les matrices (brouillons compris). */
export function SeparationTaches() {
  const t = useT();
  const toast = useToast();
  const { donnees, conflits, selectionner, selection } = useRoles();
  const [filtre, setFiltre] = useState<(typeof FILTRES)[number]["valeur"]>("toutes");
  const libelleModule = (c: CaseSod) => `${donnees.modules.find((m) => m.id === c.module)?.libelle} · ${libelleDroit(c.droit)}`;
  const aTraiter = conflits.filter((c) => !c.derogation).length;
  const regles = donnees.reglesSod.filter((r) => filtre === "toutes" || conflits.some((c) => c.regle.id === r.id));

  return (
    <section aria-labelledby="titre-sod" className="flex flex-col gap-space-md rounded-xl border border-line bg-surface-container-lowest p-space-xl shadow-hairline">
      <div className="flex items-start justify-between gap-space-md border-b border-outline-variant/40 pb-space-md">
        <div className="min-w-0">
          <h2 id="titre-sod" className="flex items-center gap-2 font-headline-sm text-headline-sm text-on-surface">
            <span className="material-symbols-outlined text-icon-xl text-primary-container">rule</span>
            {t("Séparation des tâches (SoD)")}
          </h2>
          <p className="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">
            <span className="tabular">{donnees.reglesSod.length}</span> {t("règles contrôlées en continu sur la matrice, brouillons compris.")}
          </p>
        </div>
        <Badge tone={aTraiter ? "danger" : "success"} icon={aTraiter ? "error" : "check_circle"} className="shrink-0">
          <span className="tabular">{aTraiter ? t("{aTraiter} à traiter", { aTraiter }) : t("Conforme")}</span>
        </Badge>
      </div>

      <div role="radiogroup" aria-label={t("Filtrer les règles")} className="flex w-fit items-center gap-1 rounded-lg bg-surface-container-low p-1">
        {FILTRES.map((f) => (
          <button
            key={f.valeur}
            type="button"
            role="radio"
            aria-checked={filtre === f.valeur}
            onClick={() => setFiltre(f.valeur)}
            className={cn(
              "rounded px-space-md py-1 font-label-md text-label-sm transition-colors",
              filtre === f.valeur ? "bg-surface-container-lowest font-semibold text-primary shadow-xs" : "text-on-surface-variant hover:text-on-surface",
            )}
          >
            {t(f.libelle)}
            {f.valeur === "conflits" && <span className="ml-1 tabular">({conflits.length})</span>}
          </button>
        ))}
      </div>

      <ul className="flex flex-col gap-space-sm">
        {regles.map((regle) => {
          const detectes = conflits.filter((c) => c.regle.id === regle.id);
          if (detectes.length === 0)
            return (
              <li
                key={regle.id}
                title={`${regle.description} (${regle.reference})`}
                className="flex items-center gap-2 rounded-lg border border-outline-variant/50 bg-surface-container-low/30 px-space-md py-2"
              >
                <span className="rounded bg-surface-container-high px-1.5 py-0.5 font-mono text-tiny font-semibold text-on-surface">{regle.code}</span>
                <span className="min-w-0 flex-1 truncate font-label-md text-label-sm font-medium text-on-surface">{t(regle.libelle)}</span>
                <span className="flex shrink-0 items-center gap-1 font-caption text-caption font-medium text-secondary">
                  <span className="material-symbols-outlined text-icon-sm">check_circle</span>
                  {t("Respectée")}
                </span>
              </li>
            );
          return (
            <li
              key={regle.id}
              className={cn(
                "flex flex-col gap-2 rounded-lg border p-space-md",
                detectes.some((c) => !c.derogation) ? "border-error/30 bg-error-container/10" : "border-outline-variant/50 bg-surface-container-low/30",
              )}
            >
              <div className="flex items-start justify-between gap-space-sm">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-surface-container-high px-1.5 py-0.5 font-mono text-tiny font-semibold text-on-surface">{regle.code}</span>
                    <span className="font-label-md text-label-sm font-semibold text-on-surface">{t(regle.libelle)}</span>
                  </div>
                  <p className="mt-1 font-caption text-caption text-on-surface-variant">{t(regle.description)}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 font-caption text-caption">
                {regle.type === "paire" ? (
                  <>
                    <span className="rounded bg-surface-container-lowest px-2 py-0.5 font-medium text-on-surface shadow-xs">{libelleModule(regle.a)}</span>
                    <span className="material-symbols-outlined text-icon-sm text-error" aria-label={t("incompatible avec")}>
                      block
                    </span>
                    <span className="rounded bg-surface-container-lowest px-2 py-0.5 font-medium text-on-surface shadow-xs">{libelleModule(regle.b)}</span>
                  </>
                ) : (
                  <span className="rounded bg-surface-container-lowest px-2 py-0.5 font-medium text-on-surface shadow-xs">{t("Rôles externes · Lecture uniquement")}</span>
                )}
                <span className="ml-auto flex items-center gap-1 text-on-surface-variant">
                  <span className="material-symbols-outlined text-icon-xs">menu_book</span>
                  {regle.reference}
                </span>
              </div>
              {detectes.map((c) => (
                <div key={c.role.id} className="flex flex-wrap items-center justify-between gap-2 rounded bg-surface-container-lowest px-space-sm py-1.5 shadow-xs">
                  <button
                    type="button"
                    onClick={() => selectionner(c.role.id)}
                    className={cn("flex min-w-0 items-center gap-1.5 font-label-md text-label-sm font-semibold hover:underline", c.role.id === selection.id ? "text-primary" : "text-on-surface")}
                  >
                    <span className={cn("material-symbols-outlined text-icon-sm", c.derogation ? "text-warning" : "text-error")}>{c.derogation ? "gpp_maybe" : "gpp_bad"}</span>
                    <span className="truncate">{t(c.role.libelle)}</span>
                  </button>
                  {c.derogation ? (
                    <span className="flex items-center gap-1.5" title={t("{mesure} · validée par {validePar}", { mesure: c.derogation.mesure, validePar: c.derogation.validePar })}>
                      <Badge tone="warning" size="xs">
                        {t("Dérogation jusqu'au")} <span className="tabular">{c.derogation.echeance}</span>
                      </Badge>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <Badge tone="danger" size="xs">
                        {t("À traiter")}
                      </Badge>
                      <button
                        type="button"
                        onClick={() =>
                          toast({
                            title: "Demande de dérogation ouverte",
                            description: `${regle.code} · ${c.role.libelle} : mesure compensatoire à documenter et à faire approuver par le Comité des risques et d'audit.`,
                            tone: "info",
                          })
                        }
                        className="rounded px-1.5 py-0.5 font-label-md text-mini font-semibold text-primary-container transition-colors hover:bg-surface-container"
                      >
                        {t("Traiter")}
                      </button>
                    </span>
                  )}
                </div>
              ))}
            </li>
          );
        })}
        {regles.length === 0 && (
          <li className="rounded-lg border border-outline-variant/50 bg-surface-container-low/30 p-space-md text-center font-body-sm text-body-sm text-on-surface-variant">
            {t("Aucun conflit détecté : toutes les règles sont respectées.")}
          </li>
        )}
      </ul>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-space-sm border-t border-outline-variant/40 pt-space-md">
        <span className="font-caption text-caption text-on-surface-variant">{t("Dérogations approuvées par le Comité des risques et d'audit, revues chaque trimestre.")}</span>
        <button
          type="button"
          onClick={() =>
            toast({
              title: "Analyse SoD relancée",
              description: `${donnees.reglesSod.length} règles évaluées sur les comptes nominatifs : ${conflits.length} conflit${conflits.length > 1 ? "s" : ""} de rôle, aucun cumul de rôles incompatible.`,
            })
          }
          className="flex h-control-sm items-center gap-1.5 rounded border border-outline-variant/70 bg-surface-container-lowest px-space-md font-label-md text-label-sm font-medium text-on-surface shadow-xs transition-colors hover:bg-surface-container-low"
        >
          <span className="material-symbols-outlined text-icon-md text-primary-container">sync</span>
          {t("Relancer l'analyse")}
        </button>
      </div>
    </section>
  );
}
