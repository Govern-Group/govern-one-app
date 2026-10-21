"use client";

import { useState } from "react";
import { Icon, useToast } from "@/components/ui";
import type { Capacite, GroupeHistorique, SessionHistorique } from "@/types/govern-ai";

const GROUPES: GroupeHistorique[] = ["Aujourd'hui", "Hier", "7 derniers jours"];
const TITRE_CARTE = "flex items-center gap-1.5 text-label-sm font-semibold tracking-wider text-on-surface uppercase";

/** Colonne gauche : nouvelle requête, historique filtrable des sessions, capacités du module. */
export function Historique({
  sessions,
  totalSessions,
  capacites,
  habilitation,
  sessionActive,
  onChoisir,
  onNouvelle,
}: {
  sessions: SessionHistorique[];
  totalSessions: number;
  capacites: Capacite[];
  habilitation: string;
  sessionActive: string | null;
  onChoisir: (s: SessionHistorique) => void;
  onNouvelle: () => void;
}) {
  const [filtre, setFiltre] = useState("");
  const toast = useToast();
  const terme = filtre.trim().toLowerCase();
  const visibles = terme ? sessions.filter((s) => `${s.titre} ${s.meta}`.toLowerCase().includes(terme)) : sessions;

  return (
    <aside className="flex flex-col gap-space-xl xl:col-span-3">
      <button
        type="button"
        onClick={onNouvelle}
        className="flex w-full items-center justify-center gap-space-sm rounded-lg bg-primary-container px-space-lg py-2.5 text-label-md font-semibold text-on-primary shadow-xs transition-all hover:bg-primary"
      >
        <Icon name="add_circle" size="md" />
        <span>Nouvelle requête d&apos;analyse</span>
      </button>
      <div className="flex flex-col rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
        <div className="flex items-center justify-between pb-space-sm">
          <span className={TITRE_CARTE}>
            <Icon name="history" size="sm" className="text-outline" />
            Historique des échanges
          </span>
          <span className="text-caption text-outline tabular">{totalSessions} sessions</span>
        </div>
        <div className="relative my-space-xs w-full">
          <Icon name="search" size="sm" className="absolute top-2.5 left-2.5 text-outline" />
          <input
            type="text"
            value={filtre}
            onChange={(e) => setFiltre(e.target.value)}
            aria-label="Filtrer les sessions"
            placeholder="Filtrer les sessions..."
            className="w-full rounded-lg bg-surface-container-low py-1.5 pr-3 pl-8 text-body-sm text-on-surface transition-colors placeholder:text-outline focus:bg-surface-container-highest focus:outline-hidden"
          />
        </div>
        <div className="mt-space-sm space-y-space-md">
          {visibles.length === 0 && <p className="px-space-xs text-body-sm text-outline">Aucune session ne correspond au filtre.</p>}
          {GROUPES.map((groupe) => {
            const liste = visibles.filter((s) => s.groupe === groupe);
            if (!liste.length) return null;
            return (
              <div key={groupe} className="space-y-1">
                <span className="px-space-xs text-caption font-semibold tracking-wide text-outline uppercase">{groupe}</span>
                {liste.map((s) =>
                  s.id === sessionActive ? (
                    <button
                      key={s.id}
                      type="button"
                      aria-current="true"
                      onClick={() => onChoisir(s)}
                      className="group block w-full rounded-lg bg-surface-container p-space-sm text-left font-medium text-primary shadow-xs transition-all"
                    >
                      <div className="flex items-start justify-between gap-1">
                        <span className="truncate text-body-sm font-semibold group-hover:text-primary-container">{s.titre}</span>
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-secondary" />
                      </div>
                      <div className="mt-1 flex items-center gap-1.5 text-caption text-secondary">
                        <Icon name="gavel" size="xs" />
                        <span>{s.reference ?? s.meta}</span>
                      </div>
                    </button>
                  ) : (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onChoisir(s)}
                      className="block w-full rounded-lg p-space-sm text-left text-on-surface-variant transition-colors hover:bg-surface-container-low"
                    >
                      <div className="truncate text-body-sm">{s.titre}</div>
                      <div className="mt-0.5 text-caption text-outline">{s.meta}</div>
                    </button>
                  ),
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div className="flex flex-col rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
        <div className="flex items-center justify-between pb-space-sm">
          <span className={TITRE_CARTE}>
            <Icon name="tune" size="sm" className="text-outline" />
            Capacités &amp; Modules
          </span>
          <button
            type="button"
            aria-label="À propos des capacités"
            onClick={() => toast({ title: "Capacités Govern AI", description: "Les modules sont activés selon votre rôle RBAC.", tone: "info" })}
            className="flex text-outline hover:text-on-surface"
          >
            <Icon name="info" size="sm" />
          </button>
        </div>
        <div className="mt-space-xs space-y-space-xs">
          {capacites.map((c) =>
            c.active ? (
              <div key={c.id} className="flex items-center justify-between rounded p-space-xs hover:bg-surface-container-low">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-secondary" />
                  <span className="text-body-sm font-medium text-on-surface">{c.libelle}</span>
                </div>
                <span className="rounded bg-secondary-container px-2 py-0.5 text-caption font-semibold text-on-secondary-container">Activé</span>
              </div>
            ) : (
              <div key={c.id} aria-disabled="true" className="flex items-center justify-between rounded bg-surface-container-low p-space-xs opacity-50">
                <div className="flex items-center gap-2">
                  <Icon name="lock" size="sm" className="text-outline" />
                  <span className="text-body-sm text-on-surface-variant line-through">{c.libelle}</span>
                </div>
                <span className="rounded bg-surface-container-highest px-2 py-0.5 text-tiny text-on-surface-variant">Restreint Admin</span>
              </div>
            ),
          )}
        </div>
        <div className="mt-space-md flex items-start gap-2 rounded-lg bg-surface-container-low p-space-sm">
          <Icon name="verified_user" size="sm" className="mt-0.5 shrink-0 text-outline" />
          <p className="text-caption leading-relaxed text-on-surface-variant">{habilitation}</p>
        </div>
      </div>
    </aside>
  );
}
