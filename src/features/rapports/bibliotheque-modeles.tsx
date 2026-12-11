"use client";

import { useState } from "react";
import { Icon, useToast } from "@/components/ui";
import type { ModeleRapport, RapportPlanifie } from "@/types/rapports";
import { useT } from "@/i18n/client";

const SOUS_TITRE = "flex items-center justify-between px-1 text-caption font-semibold tracking-wider text-outline uppercase";

/** Bibliothèque des modèles officiels (filtrable, sélectionnable) et rapports planifiés. */
export function BibliothequeModeles({ modeles, selectionInitiale, planifies }: { modeles: ModeleRapport[]; selectionInitiale: string; planifies: RapportPlanifie[] }) {
  const t = useT();
  const [filtre, setFiltre] = useState("");
  const [selection, setSelection] = useState(selectionInitiale);
  const toast = useToast();
  const terme = filtre.trim().toLowerCase();
  const visibles = terme ? modeles.filter((m) => `${m.titre} ${m.description} ${m.frequence} ${m.reference ?? ""}`.toLowerCase().includes(terme)) : modeles;

  return (
    <div className="space-y-space-md rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="space-y-space-xs">
        <div className="flex items-center justify-between">
          <span className="text-mini font-bold tracking-wider text-primary uppercase">{t("Bibliothèque des Modèles")}</span>
          <button
            type="button"
            onClick={() => toast({ title: "Nouveau modèle sur-mesure", description: "Le concepteur de modèle s'ouvrira avec la charte Groupe Atlantique.", tone: "info" })}
            className="flex items-center gap-0.5 text-caption font-semibold text-secondary hover:underline"
          >
            <span>{t("+ Nouveau sur-mesure")}</span>
          </button>
        </div>
        <div className="relative flex w-full items-center">
          <Icon name="search" size="sm" className="absolute left-2.5 text-outline" />
          <input
            type="text"
            value={filtre}
            onChange={(e) => setFiltre(e.target.value)}
            aria-label={t("Filtrer un modèle officiel")}
            placeholder={t("Filtrer un modèle officiel...")}
            className="w-full rounded-lg bg-surface-container-low py-1.5 pr-3 pl-8 text-body-sm text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-hidden"
          />
        </div>
      </div>
      <div className="space-y-2 pt-1">
        <div className={SOUS_TITRE}>
          <span>{t("Rapports Réglementaires (Officiels)")}</span>
          <span className="rounded bg-surface-container px-1.5 text-tiny tabular">{visibles.length}</span>
        </div>
        {visibles.length === 0 && <p className="px-1 text-body-sm text-outline">{t("Aucun modèle ne correspond au filtre.")}</p>}
        {visibles.map((m) =>
          m.id === selection ? (
            <div key={m.id} aria-current="true" className="relative cursor-pointer rounded-lg bg-secondary-container/30 p-space-sm transition-all">
              <div className="absolute top-2 bottom-2 left-0 w-1 rounded-r bg-primary-container" />
              <div className="space-y-1 pl-2">
                <div className="flex items-start justify-between gap-1">
                  <span className="text-label-sm leading-snug font-bold text-primary">{t(m.titre)}</span>
                  <span className="inline-flex shrink-0 rounded bg-tertiary-fixed px-1.5 py-0.5 text-tiny font-bold text-on-tertiary-fixed">{m.reference ?? m.frequence}</span>
                </div>
                <p className="line-clamp-2 text-body-sm text-on-surface-variant">{t(m.description)}</p>
                <div className="flex items-center gap-2 pt-1 text-mini font-medium text-secondary">
                  <Icon name={m.icone} size="xs" />
                  <span>
                    {m.domaine} • {m.frequence}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelection(m.id)}
              className="block w-full cursor-pointer space-y-1 rounded-lg p-space-sm text-left transition-all hover:bg-surface-container-low"
            >
              <div className="flex items-start justify-between gap-1">
                <span className="text-label-sm leading-snug font-medium text-on-surface">{t(m.titre)}</span>
                <span className="inline-flex shrink-0 rounded bg-surface-container px-1.5 py-0.5 text-tiny text-on-surface-variant">{m.frequence}</span>
              </div>
              <p className="line-clamp-2 text-body-sm text-outline">{t(m.description)}</p>
            </button>
          ),
        )}
      </div>
      <div className="h-px bg-surface-container" />
      <div className="space-y-space-sm">
        <div className={SOUS_TITRE}>
          <span>{t("Mes Rapports Planifiés ({length})", { length: planifies.length })}</span>
          <Icon name="tune" size="sm" className="text-outline" />
        </div>
        <div className="space-y-2">
          {planifies.map((p) => (
            <div key={p.id} className="rounded-lg bg-surface-container-low p-2.5 transition-all hover:bg-surface-container">
              <div className="flex items-center justify-between">
                <span className="text-label-sm font-semibold text-primary">{t(p.titre)}</span>
                <span
                  className={p.statut === "actif" ? "h-2 w-2 rounded-full bg-secondary" : "h-2 w-2 rounded-full bg-secondary-fixed-dim"}
                  title={p.statut === "actif" ? t("Actif") : t("En cours de consolidation")}
                />
              </div>
              <p className="mt-1 text-caption text-on-surface-variant">{p.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
