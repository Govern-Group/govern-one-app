"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { GroupeHistorique, SessionHistorique } from "@/types/govern-ai";
import { useT } from "@/i18n/client";

const GROUPES: GroupeHistorique[] = ["Aujourd'hui", "Hier", "7 derniers jours"];
const CARTE = "rounded-xl border border-line bg-surface-container-lowest shadow-hairline";
const BOUTON_ICONE = "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface";

/** Deux lettres pour représenter une session dans l’historique replié. */
const lettres = (titre: string) =>
  titre
    .split(/\s+/)
    .filter((m) => m.length > 2)
    .slice(0, 2)
    .map((m) => m[0].toUpperCase())
    .join("");

type Props = {
  sessions: SessionHistorique[];
  totalSessions: number;
  habilitation: string;
  sessionActive: string | null;
  onChoisir: (s: SessionHistorique) => void;
  onNouvelle: () => void;
  /** Historique déplié ; replié, il ne garde qu’une colonne d’icônes (écrans larges seulement). */
  deplie: boolean;
  /** Absent quand l’historique ne peut pas être replié (accueil d’une nouvelle analyse). */
  onBasculer?: () => void;
};

/** Colonne gauche : nouvelle analyse et historique filtrable des sessions. */
export function Historique({ sessions, totalSessions, habilitation, sessionActive, onChoisir, onNouvelle, deplie, onBasculer }: Props) {
  const t = useT();
  const [filtre, setFiltre] = useState("");
  const rechercheRef = useRef<HTMLInputElement>(null);
  const terme = filtre.trim().toLowerCase();
  const visibles = terme ? sessions.filter((s) => `${t(s.titre)} ${s.meta}`.toLowerCase().includes(terme)) : sessions;

  const deplier = (rechercher?: boolean) => {
    onBasculer?.();
    if (rechercher) setTimeout(() => rechercheRef.current?.focus(), 0);
  };

  return (
    <>
      {/* Version repliée : écrans larges, quand une source occupe la droite. */}
      <aside aria-label={t("Historique des échanges")} className={cn(CARTE, "w-14 shrink-0 flex-col items-center gap-space-xs py-space-sm", deplie ? "hidden" : "hidden xl:flex")}>
        <button
          type="button"
          onClick={onNouvelle}
          title={t("Nouvelle analyse")}
          aria-label={t("Nouvelle analyse")}
          className={cn(BOUTON_ICONE, "bg-primary-container text-on-primary hover:bg-primary hover:text-on-primary")}
        >
          <Icon name="add" size="md" />
        </button>
        <button type="button" onClick={() => deplier()} title={t("Afficher l’historique")} aria-label={t("Afficher l’historique")} className={BOUTON_ICONE}>
          <Icon name="left_panel_open" size="md" />
        </button>
        <span aria-hidden="true" className="my-1 h-px w-7 bg-line" />
        <div className="flex min-h-0 flex-1 flex-col items-center gap-1 overflow-y-auto">
          {sessions.map((s) => {
            const actif = s.id === sessionActive;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onChoisir(s)}
                title={t(s.titre)}
                aria-label={t(s.titre)}
                aria-current={actif ? "true" : undefined}
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-mini font-bold transition-colors",
                  actif ? "bg-forest-tint text-primary shadow-[inset_3px_0_0_var(--color-primary)]" : "bg-surface-container-low text-on-surface-variant hover:text-on-surface",
                )}
              >
                {lettres(t(s.titre))}
              </button>
            );
          })}
        </div>
        <button type="button" onClick={() => deplier(true)} title={t("Rechercher un échange")} aria-label={t("Rechercher un échange")} className={BOUTON_ICONE}>
          <Icon name="search" size="md" />
        </button>
      </aside>

      {/* Version dépliée. */}
      <aside aria-label={t("Historique des échanges")} className={cn(CARTE, "w-full shrink-0 flex-col overflow-hidden xl:w-68", deplie ? "flex" : "flex xl:hidden")}>
        <div className="flex flex-col gap-space-sm border-b border-line p-space-sm">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={onNouvelle}
              className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-primary-container px-space-md text-label-md font-semibold text-on-primary transition-colors hover:bg-primary"
            >
              <Icon name="add" size="md" />
              {t("Nouvelle analyse")}
            </button>
            {onBasculer && (
              <button type="button" onClick={onBasculer} title={t("Replier l’historique")} aria-label={t("Replier l’historique")} className={cn(BOUTON_ICONE, "hidden h-10 w-10 xl:flex")}>
                <Icon name="left_panel_close" size="md" />
              </button>
            )}
          </div>
          <label className="flex h-9 items-center gap-2 rounded-lg border border-line bg-surface-container-lowest px-space-sm text-on-surface-variant focus-within:border-primary-container">
            <Icon name="search" size="sm" />
            <input
              ref={rechercheRef}
              type="search"
              value={filtre}
              onChange={(e) => setFiltre(e.target.value)}
              aria-label={t("Rechercher un échange")}
              placeholder={t("Rechercher un échange")}
              className="min-w-0 flex-1 bg-transparent text-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-hidden"
            />
          </label>
        </div>
        <nav aria-label={t("Sessions")} className="flex min-h-0 flex-1 flex-col gap-space-md overflow-y-auto p-space-sm">
          {visibles.length === 0 && <p className="px-space-sm text-body-sm text-on-surface-variant">{t("Aucune session ne correspond au filtre.")}</p>}
          {GROUPES.map((groupe) => {
            const liste = visibles.filter((s) => s.groupe === groupe);
            if (!liste.length) return null;
            return (
              <div key={groupe} className="flex flex-col gap-0.5">
                <span className="mb-1 px-space-sm text-mini font-semibold tracking-wider text-on-surface-variant uppercase">{t(groupe)}</span>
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
                        "block w-full rounded-lg px-space-sm py-2 text-left transition-colors",
                        actif ? "bg-forest-tint shadow-[inset_3px_0_0_var(--color-primary)]" : "hover:bg-surface-container-low",
                      )}
                    >
                      <span className={cn("block truncate text-body-sm", actif ? "font-semibold text-primary" : "font-medium text-on-surface")}>{t(s.titre)}</span>
                      <span className="mt-0.5 block truncate text-mini text-on-surface-variant tabular">{t(s.meta)}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
          <span className="px-space-sm text-caption text-on-surface-variant tabular">{t("{n} sessions au total", { n: totalSessions })}</span>
        </nav>
        <p className="flex items-start gap-1.5 border-t border-line bg-surface-container-low px-space-md py-space-sm text-mini leading-relaxed text-on-surface-variant">
          <Icon name="verified_user" size="sm" className="shrink-0 text-primary-container" />
          {t(habilitation)}
        </p>
      </aside>
    </>
  );
}
