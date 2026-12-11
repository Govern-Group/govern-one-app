"use client";

import { useMemo, useState } from "react";
import { Badge, type BadgeTone } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { NiveauRisque } from "@/types/commun";
import { useRoles } from "./contexte";
import { useT } from "@/i18n/client";

export const CRITICITE: Record<NiveauRisque, { libelle: string; ton: BadgeTone }> = {
  critique: { libelle: "Critique", ton: "critique" },
  eleve: { libelle: "Élevée", ton: "eleve" },
  modere: { libelle: "Modérée", ton: "modere" },
  faible: { libelle: "Faible", ton: "faible" },
};

const CHAMP = "h-input rounded bg-surface-container-low text-body-sm text-on-surface shadow-xs focus:outline-hidden";
const TH = "px-3 py-3 font-semibold";

/** Catalogue des rôles RBAC : recherche, filtres et sélection du rôle à éditer. */
export function CatalogueRoles() {
  const t = useT();
  const { roles, selection, selectionner, conflits, donnees, modifications } = useRoles();
  const [recherche, setRecherche] = useState("");
  const [criticite, setCriticite] = useState("");
  const [type, setType] = useState("");

  const visibles = useMemo(() => {
    const terme = recherche.trim().toLowerCase();
    return roles.filter((r) => (!terme || `${r.libelle} ${r.code} ${r.description}`.toLowerCase().includes(terme)) && (!criticite || r.criticite === criticite) && (!type || r.type === type));
  }, [roles, recherche, criticite, type]);

  const affectes = roles.reduce((s, r) => s + r.membres, 0);

  return (
    <section aria-labelledby="titre-catalogue" className="flex flex-col gap-space-md rounded-xl border border-line bg-surface-container-lowest p-space-xl shadow-hairline">
      <div className="flex flex-col justify-between gap-space-md lg:flex-row lg:items-center">
        <div className="flex items-start gap-space-md">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-outline-variant/60 bg-surface-container-low text-primary-container">
            <span className="material-symbols-outlined text-icon-2xl">badge</span>
          </div>
          <div>
            <h2 id="titre-catalogue" className="font-headline-sm text-headline-sm text-on-surface">
              {t("Catalogue des rôles RBAC")}
            </h2>
            <p className="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">
              {t("Profils d'habilitation du tenant, effectifs, périmètre et criticité. Sélectionnez un rôle pour éditer sa matrice.")}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-64">
            <span className="material-symbols-outlined absolute top-2.5 left-space-md text-icon-md text-on-surface-variant">search</span>
            <input
              type="search"
              aria-label={t("Rechercher un rôle")}
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder={t("Rechercher un rôle, un code...")}
              className={cn(CHAMP, "w-full pr-3 pl-9 placeholder:text-on-surface-variant focus:bg-surface-container-lowest")}
            />
          </div>
          <select aria-label={t("Criticité")} value={criticite} onChange={(e) => setCriticite(e.target.value)} className={cn(CHAMP, "cursor-pointer px-3 font-label-md")}>
            <option value="">{t("Toutes criticités")}</option>
            {(Object.keys(CRITICITE) as NiveauRisque[]).map((n) => (
              <option key={n} value={n}>
                {t(CRITICITE[n].libelle)}
              </option>
            ))}
          </select>
          <select aria-label={t("Type de rôle")} value={type} onChange={(e) => setType(e.target.value)} className={cn(CHAMP, "cursor-pointer px-3 font-label-md")}>
            <option value="">{t("Tous les types")}</option>
            <option value="systeme">{t("Rôles système")}</option>
            <option value="personnalise">{t("Rôles personnalisés")}</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-outline-variant/60">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-body-sm text-body-sm">
            <thead className="bg-surface-container-low font-caption text-caption tracking-wider text-on-surface-variant uppercase select-none">
              <tr>
                <th className={TH} scope="col">
                  {t("Rôle")}
                </th>
                <th className={TH} scope="col">
                  {t("Périmètre")}
                </th>
                <th className={cn(TH, "text-right")} scope="col">
                  {t("Membres")}
                </th>
                <th className={TH} scope="col">
                  {t("Criticité")}
                </th>
                <th className={TH} scope="col">
                  {t("Authentification")}
                </th>
                <th className={TH} scope="col">
                  {t("Revue")}
                </th>
                <th className={cn(TH, "text-center")} scope="col">
                  {t("SoD")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40 text-on-surface">
              {visibles.map((r) => {
                const actif = r.id === selection.id;
                const sod = conflits.filter((c) => c.role.id === r.id);
                const ouverts = sod.filter((c) => !c.derogation).length;
                return (
                  <tr
                    key={r.id}
                    onClick={() => selectionner(r.id)}
                    aria-selected={actif}
                    className={cn("cursor-pointer transition-colors", actif ? "bg-secondary-container/20 hover:bg-secondary-container/30" : "hover:bg-surface-container-low")}
                  >
                    <td className="px-3 py-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          selectionner(r.id);
                        }}
                        className="flex items-start gap-2 text-left focus-visible:outline-2 focus-visible:outline-primary-container"
                      >
                        <span className={cn("mt-0.5 h-8 w-1 shrink-0 rounded-full", actif ? "bg-primary-container" : "bg-transparent")} />
                        <span className="flex flex-col">
                          <span className={cn("flex items-center gap-1.5 font-label-md text-label-md font-semibold", actif ? "text-primary" : "text-on-surface")}>
                            {t(r.libelle)}
                            {r.verrouille && (
                              <span className="material-symbols-outlined text-icon-xs text-on-surface-variant" title={t("Rôle verrouillé par la politique réglementaire")}>
                                lock
                              </span>
                            )}
                            {actif && modifications > 0 && <span className="h-1.5 w-1.5 rounded-full bg-tertiary-container" title={t("Modifications non enregistrées")} />}
                          </span>
                          <span className="flex items-center gap-1.5 whitespace-nowrap font-caption text-caption text-on-surface-variant">
                            <span className="font-mono">{r.code}</span>
                            <span>•</span>
                            <span>{r.type === "systeme" ? t("Système") : t("Personnalisé")}</span>
                            {r.externe && (
                              <>
                                <span>•</span>
                                <span>{t("Tiers externes")}</span>
                              </>
                            )}
                          </span>
                        </span>
                      </button>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-1 whitespace-nowrap">
                        {r.perimetre.slice(0, 1).map((p) => (
                          <span key={p} className="rounded bg-surface-container-high px-2 py-0.5 text-mini font-semibold whitespace-nowrap text-on-surface">
                            {p}
                          </span>
                        ))}
                        {r.perimetre.length > 1 && (
                          <span className="rounded bg-surface-container-low px-1.5 py-0.5 text-tiny font-medium text-on-surface-variant tabular" title={r.perimetre.slice(1).join(", ")}>
                            +{r.perimetre.length - 1}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <div className="flex flex-col items-end gap-1">
                        <span className="font-mono font-semibold text-on-surface tabular">{r.membres}</span>
                        <div className="h-1 w-16 overflow-hidden rounded-full bg-surface-container-high" aria-hidden>
                          <div className="h-full rounded-full bg-primary-container" style={{ width: `${Math.round((r.membres / Math.max(affectes, 1)) * 100)}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <Badge tone={CRITICITE[r.criticite].ton}>{t(CRITICITE[r.criticite].libelle)}</Badge>
                    </td>
                    <td className="px-3 py-3 text-on-surface-variant">
                      <span className="flex items-center gap-1 whitespace-nowrap">
                        <span className="material-symbols-outlined text-icon-sm">{r.mfa.includes("FIDO2") ? "key" : "lock"}</span>
                        {r.mfa}
                      </span>
                    </td>
                    <td className="px-3 py-3 font-mono text-small whitespace-nowrap text-on-surface-variant tabular">{r.derniereRevue}</td>
                    <td className="px-3 py-3 text-center">
                      {sod.length === 0 ? (
                        <span className="material-symbols-outlined text-icon-md text-secondary" title={t("Aucun conflit de séparation des tâches")}>
                          check_circle
                        </span>
                      ) : (
                        <Badge tone={ouverts ? "danger" : "warning"} icon={ouverts ? "error" : "rule"}>
                          <span className="tabular">{sod.length}</span>
                        </Badge>
                      )}
                    </td>
                  </tr>
                );
              })}
              {visibles.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-3 py-space-xl text-center text-on-surface-variant">
                    {t("Aucun rôle ne correspond aux filtres sélectionnés.")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col items-center justify-between gap-space-sm border-t border-outline-variant/50 bg-surface-container-low/50 px-space-md py-3 sm:flex-row">
          <span className="font-caption text-caption text-on-surface-variant tabular">
            {t("{length} rôle", { length: visibles.length })}
            {visibles.length > 1 ? "s" : ""} {t("affiché")}
            {visibles.length > 1 ? "s" : ""} sur {roles.length} • {donnees.membresAffectes ?? affectes} {t("membres affectés sur")} {donnees.totalMembres} comptes
          </span>
          <span className="flex items-center gap-1 font-caption text-caption text-on-surface-variant">
            <span className="material-symbols-outlined text-icon-sm text-primary-container">info</span>
            {t("Un compte porte un seul rôle principal ; les mandats territoriaux se gèrent depuis la fiche utilisateur.")}
          </span>
        </div>
      </div>
    </section>
  );
}
