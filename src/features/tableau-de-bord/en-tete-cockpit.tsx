"use client";

import { useState } from "react";
import { Icon, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useT } from "@/i18n/client";

const PERIODES = [
  { value: "T1-2025", label: "Trimestre en cours (T1 2025)" },
  { value: "T4-2024", label: "T4 2024" },
  { value: "T3-2024", label: "T3 2024" },
  { value: "FY-2024", label: "Exercice Consolidé 2024" },
];

/** `edition` : mode API (données réelles), sans période, comparaison ni actions de démonstration. */
type Props = { prenom: string; session: { identifiant: string; synchronisation: string }; edition?: string };

/** En-tête du cockpit : salutation, période, comparaison et actions d'export / inspection. */
export function EnTeteCockpit({ prenom, session, edition }: Props) {
  const t = useT();
  const toast = useToast();
  const [inspection, setInspection] = useState(false);
  return (
    <header className="flex w-full flex-col justify-between gap-space-lg rounded-xl bg-surface-container-lowest p-space-xl shadow-xs 2xl:flex-row 2xl:items-center">
      <div className="flex flex-col space-y-1">
        <div className="flex flex-wrap items-center gap-space-sm">
          <span className="rounded bg-primary-container px-2 py-0.5 text-mini font-semibold tracking-wider text-on-primary uppercase">{t("Cockpit Prudentiel Consolidé")}</span>
          <span className="inline-flex items-center gap-1.5 rounded bg-secondary-fixed px-2 py-0.5 text-mini font-medium text-on-secondary-fixed-variant">
            <span className="h-2 w-2 animate-pulse rounded-full bg-secondary" />
            {edition ? t("Édition {edition}", { edition }) : <>{t("Session d'inspection active • eIDAS Vérifié")}</>}
          </span>
        </div>
        <h1 className="text-headline-md tracking-tight text-primary">{t("Bonjour {prenom}, voici la situation prudentielle consolidée", { prenom })}</h1>
        <p className="flex items-center gap-space-xs text-body-sm text-on-surface-variant">
          <Icon name="sync" size="sm" className="text-secondary" />
          {session.synchronisation}
          <span className="font-mono font-medium text-on-surface tabular">{session.identifiant}</span>
        </p>
      </div>
      {!edition && (
        <div className="flex shrink-0 flex-wrap items-center gap-space-sm">
          <div className="flex items-center rounded-lg bg-surface-container-low px-space-sm py-1">
            <Icon name="calendar_month" className="mr-1.5 text-on-surface-variant" />
            <select
              aria-label={t("Période")}
              defaultValue="T1-2025"
              onChange={(e) => toast({ title: "Période mise à jour", description: PERIODES.find((p) => p.value === e.target.value)?.label, tone: "info" })}
              className="cursor-pointer bg-transparent pr-space-sm text-body-sm font-medium text-on-surface focus:outline-hidden"
            >
              {PERIODES.map((p) => (
                <option key={p.value} value={p.value}>
                  {t(p.label)}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-space-xs rounded-lg bg-surface-container-low px-space-md py-1.5 text-body-sm text-on-surface-variant select-none">
            <input defaultChecked className="h-3.5 w-3.5 cursor-pointer accent-primary-container" id="toggle-comparative" type="checkbox" />
            <label className="cursor-pointer text-body-sm font-medium" htmlFor="toggle-comparative">
              {t("vs T4 2024")}
            </label>
          </div>
          <button
            type="button"
            onClick={() => toast({ title: "Synthèse exportée", description: "Le PDF horodaté du cockpit T1 2025 est prêt." })}
            className="flex h-input items-center gap-space-xs rounded-lg bg-surface-container-high px-space-md text-body-sm font-medium text-on-surface transition-colors hover:bg-surface-dim"
          >
            <Icon name="download" />
            <span>{t("Exporter la synthèse")}</span>
          </button>
          <button
            type="button"
            aria-pressed={inspection}
            onClick={() => {
              setInspection(!inspection);
              toast({ title: inspection ? "Mode Inspection Régulateur désactivé" : "Mode Inspection Régulateur activé", tone: "info" });
            }}
            className={cn(
              "flex h-input items-center gap-space-xs rounded-lg px-space-md text-body-sm font-semibold text-on-primary shadow-xs transition-colors",
              inspection ? "bg-primary" : "bg-primary-container hover:bg-primary",
            )}
          >
            <Icon name="verified" />
            <span>{t("Mode Inspection Régulateur")}</span>
          </button>
        </div>
      )}
    </header>
  );
}
