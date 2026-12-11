"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import type { Delegation, StatutDelegation } from "@/types/gouvernance-delegations";
import type { FilialeId } from "@/types/commun";
import { useDelegations } from "./contexte";
import { acteurParId, correspond, dateFr, expireBientot, ORDRE_STATUTS, STATUTS, xofAbrege } from "./outils";
import { useT } from "@/i18n/client";

export function BadgeStatut({ statut }: { statut: StatutDelegation }) {
  const t = useT();
  const s = STATUTS[statut];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded px-2 py-0.5 text-mini font-semibold whitespace-nowrap", s.classes)}>
      <span className="material-symbols-outlined text-icon-xs">{s.icone}</span>
      {t(s.libelle)}
    </span>
  );
}

function CarteDelegation({ d, active }: { d: Delegation; active: boolean }) {
  const t = useT();
  const { registre, selectionner } = useDelegations();
  const delegant = acteurParId(registre, d.delegantId);
  const delegataire = acteurParId(registre, d.delegataireId);
  const nature = registre.natures.find((n) => n.id === d.nature);
  const entite = registre.entites.find((e) => e.id === d.entite);
  const alerte = expireBientot(d, registre.dateReference, registre.seuilExpirationJours) || (d.conflitSod && d.statut !== "revoquee" && d.statut !== "expiree");
  return (
    <div
      role="listitem"
      tabIndex={0}
      aria-current={active ? "true" : undefined}
      onClick={() => selectionner(d.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectionner(d.id);
        }
      }}
      className={cn("relative cursor-pointer rounded-lg bg-surface-container-lowest p-space-md shadow-xs transition-all hover:bg-surface-container-low", active && "pl-4")}
    >
      {active && <div className="absolute top-0 bottom-0 left-0 w-1.5 rounded-l bg-primary-container" />}
      <div className="mb-1.5 flex items-center justify-between gap-space-xs">
        <div className="flex items-center gap-space-xs">
          <span className="tabular font-mono text-mini font-semibold text-on-surface-variant">{d.id}</span>
          {alerte && (
            <span className="material-symbols-outlined text-icon-sm text-risk-eleve-fg" title={t("Alerte sur cette délégation")}>
              warning
            </span>
          )}
        </div>
        <BadgeStatut statut={d.statut} />
      </div>
      <h3 className={cn("mb-1 font-headline-sm text-body-md leading-tight font-semibold", active ? "text-primary" : "text-on-surface")}>{t(d.intitule)}</h3>
      <div className="mb-2 flex min-w-0 items-center gap-1 text-body-sm text-on-surface-variant">
        <span className="truncate">{delegant?.nom}</span>
        <span className="material-symbols-outlined shrink-0 text-icon-sm text-primary">arrow_forward</span>
        <span className="truncate font-medium text-on-surface">{delegataire?.nom}</span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-space-sm gap-y-1 text-caption text-on-surface-variant">
        <span className="flex items-center gap-1">
          <span className="material-symbols-outlined text-icon-xs">{nature?.icone}</span>
          {t(nature?.libelle)} • {t(entite?.libelle)}
        </span>
        <span className="tabular font-medium text-on-surface">{d.plafond !== null ? xofAbrege(d.plafond) : t("Sans plafond financier")}</span>
      </div>
      <div className="mt-1.5 flex items-center gap-1 text-caption text-on-surface-variant">
        <span className="material-symbols-outlined text-icon-xs">date_range</span>
        <span className="tabular">
          {dateFr(d.debut)} → {dateFr(d.fin)}
        </span>
      </div>
    </div>
  );
}

/** Registre filtrable des délégations (colonne gauche). */
export function RegistreDelegationsListe() {
  const t = useT();
  const { registre, delegations, selectionId } = useDelegations();
  const [statut, setStatut] = useState<StatutDelegation | "toutes">("toutes");
  const [entite, setEntite] = useState<FilialeId | "toutes">("toutes");
  const [recherche, setRecherche] = useState("");

  const visibles = useMemo(
    () => delegations.filter((d) => (statut === "toutes" || d.statut === statut) && (entite === "toutes" || d.entite === entite) && correspond(d, recherche.trim(), registre.acteurs)),
    [delegations, statut, entite, recherche, registre.acteurs],
  );
  const filtres = [
    { id: "toutes" as const, libelle: t("Toutes"), nombre: delegations.length },
    ...ORDRE_STATUTS.map((s) => ({ id: s, libelle: STATUTS[s].pluriel, nombre: delegations.filter((d) => d.statut === s).length })),
  ];

  return (
    <div className="flex flex-col gap-space-md">
      <div className="flex flex-col gap-space-sm rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
        <div className="flex items-center justify-between gap-space-sm">
          <h2 className="font-headline-sm text-headline-sm text-primary">{t("Registre des délégations")}</h2>
          <span className="tabular font-caption text-caption text-on-surface-variant">
            {visibles.length} / {delegations.length}
          </span>
        </div>
        <div className="relative">
          <span className="material-symbols-outlined absolute top-1/2 left-space-md -translate-y-1/2 text-icon-md text-on-surface-variant">search</span>
          <input
            className="h-9 w-full rounded-lg bg-surface-container-low pr-space-md pl-9 text-body-sm text-on-surface transition-all placeholder:text-on-surface-variant focus:bg-surface-container focus:outline-hidden"
            placeholder={t("Référence, délégataire, périmètre, base juridique…")}
            type="search"
            aria-label={t("Rechercher une délégation")}
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t("Filtrer par statut")}>
          {filtres.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={statut === f.id}
              onClick={() => setStatut(f.id)}
              className={cn(
                "flex shrink-0 items-center gap-1 rounded px-2.5 py-1 text-caption",
                statut === f.id ? "bg-primary-container font-semibold text-on-primary" : "bg-surface-container-low font-medium text-on-surface-variant hover:text-on-surface",
              )}
            >
              {t(f.libelle)}
              <span className="tabular opacity-80">{f.nombre}</span>
            </button>
          ))}
        </div>
        <label className="flex items-center gap-space-sm text-caption text-on-surface-variant">
          <span className="shrink-0">{t("Entité")}</span>
          <select
            value={entite}
            onChange={(e) => setEntite(e.target.value as FilialeId | "toutes")}
            className="h-8 min-w-0 flex-1 cursor-pointer rounded-lg bg-surface-container-low px-space-sm text-body-sm text-on-surface focus:outline-hidden"
          >
            <option value="toutes">{t("Toutes les entités")}</option>
            {registre.entites.map((e) => (
              <option key={e.id} value={e.id}>
                {t(e.libelle)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-col gap-space-sm" role="list" aria-label={t("Délégations")}>
        {visibles.map((d) => (
          <CarteDelegation key={d.id} d={d} active={d.id === selectionId} />
        ))}
        {visibles.length === 0 && (
          <div className="rounded-lg bg-surface-container-lowest p-space-md text-center text-body-sm text-on-surface-variant shadow-xs">{t("Aucune délégation ne correspond aux filtres.")}</div>
        )}
      </div>
    </div>
  );
}
