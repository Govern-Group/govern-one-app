"use client";

import { useState } from "react";
import { Icon, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { FormatExport } from "@/types/rapports";
import { useT } from "@/i18n/client";

/** Choix du format d'export (l'export est simulé) et planification d'un envoi récurrent. */
export function BarreExport({ formats }: { formats: FormatExport[] }) {
  const t = useT();
  const [actif, setActif] = useState(formats[0]?.id);
  const toast = useToast();
  return (
    <div className="flex flex-wrap items-center gap-space-xs">
      <div className="inline-flex rounded-lg bg-surface-container-low p-0.5 shadow-xs" role="group" aria-label={t("Format d'export")}>
        {formats.map((f) => {
          const estActif = f.id === actif;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={estActif}
              onClick={() => {
                setActif(f.id);
                toast({ title: `Export ${f.libelle} lancé`, description: "Le document horodaté sera disponible dans le journal d'audit WORM." });
              }}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-label-sm font-medium transition-all hover:bg-surface-container",
                estActif ? "bg-surface-container-lowest text-primary shadow-xs" : "text-on-surface-variant hover:text-on-surface",
              )}
            >
              <Icon name={f.icone} size="sm" className={estActif ? "text-primary" : "text-outline"} />
              <span>{t(f.libelle)}</span>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={() => toast({ title: "Envoi récurrent planifié", description: "Le rapport sélectionné sera généré et scellé automatiquement.", tone: "info" })}
        className="flex items-center gap-2 rounded-lg bg-primary-container px-space-md py-2 text-label-sm font-semibold text-on-primary shadow-xs transition-all hover:bg-primary"
      >
        <Icon name="schedule_send" size="md" />
        <span>{t("+ Planifier un envoi récurrent")}</span>
      </button>
    </div>
  );
}
