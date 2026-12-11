"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useT } from "@/i18n/client";

/** Carte des codes de secours, avec un bouton pour les copier tous (un code par ligne). */
export function CodesSecours({ codes, className }: { codes: string[]; className?: string }) {
  const t = useT();
  const [etat, setEtat] = useState<"repos" | "copie" | "echec">("repos");

  useEffect(() => {
    if (etat === "repos") return;
    const minuterie = setTimeout(() => setEtat("repos"), 2000);
    return () => clearTimeout(minuterie);
  }, [etat]);

  async function copier() {
    try {
      await navigator.clipboard.writeText(codes.join("\n"));
      setEtat("copie");
    } catch {
      setEtat("echec");
    }
  }

  const libelle = etat === "copie" ? t("Copiés") : etat === "echec" ? t("Copie impossible") : t("Copier");
  return (
    <div className={cn("relative rounded-lg p-space-md", className ?? "bg-surface-container-low")}>
      <button
        type="button"
        onClick={copier}
        aria-label={t("Copier les codes de secours")}
        title={t("Copier les codes de secours")}
        className={cn(
          "absolute top-space-sm right-space-sm flex items-center gap-space-xs rounded-lg px-space-sm py-space-xs text-caption font-semibold transition-colors",
          etat === "copie" ? "bg-success-tint text-success" : etat === "echec" ? "bg-danger-tint text-danger" : "text-secondary hover:bg-surface-container",
        )}
      >
        <Icon name={etat === "copie" ? "check" : "content_copy"} size="sm" />
        <span aria-live="polite">{libelle}</span>
      </button>
      <ul className="grid grid-cols-2 gap-space-xs pr-24">
        {codes.map((c) => (
          <li key={c} className="tabular text-body-sm font-semibold text-primary">
            {c}
          </li>
        ))}
      </ul>
    </div>
  );
}
