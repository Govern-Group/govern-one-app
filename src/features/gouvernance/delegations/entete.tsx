"use client";

import { ToastButton } from "@/components/ui";
import { useDelegations } from "./contexte";
import { useT } from "@/i18n/client";

/** Phrase de synthèse de l'en-tête, recalculée sur le registre local. */
export function SyntheseRegistre() {
  const t = useT();
  const { delegations } = useDelegations();
  const actives = delegations.filter((d) => d.statut === "active").length;
  return <span className="tabular">{t("{length} délégations au registre, dont {actives} actives.", { length: delegations.length, actives })}</span>;
}

/** Actions d'en-tête de l'écran Délégations de pouvoirs. */
export function ActionsDelegations() {
  const t = useT();
  const { delegations, ouvrir } = useDelegations();
  return (
    <div className="flex shrink-0 items-center gap-space-sm">
      <ToastButton
        toast={t("Export du registre lancé")}
        toastDescription={t("Registre des {length} délégations (PDF/A scellé) en cours de génération pour le Conseil.", { length: delegations.length })}
        toastTone="info"
        className="flex h-9 items-center gap-space-xs rounded-lg bg-surface-container-lowest px-space-md font-label-md text-label-sm font-medium text-on-surface shadow-xs transition-colors hover:bg-surface-container-high"
      >
        <span className="material-symbols-outlined text-icon-md text-on-surface-variant">picture_as_pdf</span>
        <span>{t("Exporter le registre")}</span>
      </ToastButton>
      <button
        type="button"
        onClick={() => ouvrir({ type: "nouvelle" })}
        className="flex h-9 items-center gap-space-xs rounded-lg bg-primary-container px-space-md font-label-md text-label-sm font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary"
      >
        <span className="material-symbols-outlined text-icon-md">add</span>
        <span>{t("Nouvelle délégation")}</span>
      </button>
    </div>
  );
}
