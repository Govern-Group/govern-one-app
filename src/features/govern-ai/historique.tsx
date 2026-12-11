"use client";

import { useState } from "react";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Capacite, GroupeHistorique, SessionHistorique } from "@/types/govern-ai";
import { useT } from "@/i18n/client";

const GROUPES: GroupeHistorique[] = ["Aujourd'hui", "Hier", "7 derniers jours"];
const SURTITRE = "px-space-sm text-caption font-semibold tracking-wider text-on-surface-variant uppercase";

/** Colonne gauche : nouvelle analyse, historique filtrable des sessions, capacités ouvertes. */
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
  const t = useT();
  const [filtre, setFiltre] = useState("");
  const terme = filtre.trim().toLowerCase();
  const visibles = terme ? sessions.filter((s) => `${s.titre} ${s.meta}`.toLowerCase().includes(terme)) : sessions;

  return (
    <aside className="flex w-full shrink-0 flex-col gap-space-lg xl:w-sidebar">
      <button
        type="button"
        onClick={onNouvelle}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary-container px-space-lg text-label-md font-semibold text-on-primary transition-colors hover:bg-primary"
      >
        <Icon name="add" size="md" />
        {t("Nouvelle analyse")}
      </button>
      <label className="flex h-10 items-center gap-2 rounded-lg border border-line bg-surface-container-lowest px-space-sm text-on-surface-variant focus-within:border-primary-container">
        <Icon name="search" size="sm" />
        <input
          type="search"
          value={filtre}
          onChange={(e) => setFiltre(e.target.value)}
          aria-label={t("Rechercher un échange")}
          placeholder={t("Rechercher un échange")}
          className="min-w-0 flex-1 bg-transparent text-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-hidden"
        />
      </label>
      <nav aria-label={t("Historique des échanges")} className="flex flex-col gap-space-md">
        {visibles.length === 0 && <p className="px-space-sm text-body-sm text-on-surface-variant">{t("Aucune session ne correspond au filtre.")}</p>}
        {GROUPES.map((groupe) => {
          const liste = visibles.filter((s) => s.groupe === groupe);
          if (!liste.length) return null;
          return (
            <div key={groupe} className="flex flex-col gap-0.5">
              <span className={cn(SURTITRE, "mb-1")}>{t(groupe)}</span>
              {liste.map((s) => {
                const actif = s.id === sessionActive;
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-current={actif ? "true" : undefined}
                    onClick={() => onChoisir(s)}
                    title={t(s.titre)}
                    className={cn(
                      "block w-full truncate rounded-lg px-space-sm py-2 text-left text-body-sm transition-colors",
                      actif ? "bg-surface-container-lowest font-semibold text-forest-darker shadow-hairline" : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface",
                    )}
                  >
                    {t(s.titre)}
                  </button>
                );
              })}
            </div>
          );
        })}
        <span className="px-space-sm text-caption text-on-surface-variant tabular">{t("{n} sessions au total", { n: totalSessions })}</span>
      </nav>
      <div className="flex flex-col gap-space-sm border-t border-line pt-space-md">
        <span className={SURTITRE}>{t("Vos capacités")}</span>
        <div className="flex flex-wrap gap-1.5 px-1">
          {capacites.map((c) =>
            c.active ? (
              <span key={c.id} className="rounded-lg bg-forest-tint px-2 py-1 text-caption font-medium text-primary-container">
                {t(c.libelle)}
              </span>
            ) : (
              <span
                key={c.id}
                title={t("Réservé aux administrateurs")}
                className="inline-flex items-center gap-1 rounded-lg border border-dashed border-outline-variant px-2 py-1 text-caption text-on-surface-variant"
              >
                <Icon name="lock" size="xs" />
                {t(c.libelle)}
              </span>
            ),
          )}
        </div>
        <p className="flex items-start gap-1.5 px-space-sm text-caption leading-relaxed text-on-surface-variant">
          <Icon name="verified_user" size="xs" className="mt-0.5 shrink-0" />
          {t(habilitation)}
        </p>
      </div>
    </aside>
  );
}
