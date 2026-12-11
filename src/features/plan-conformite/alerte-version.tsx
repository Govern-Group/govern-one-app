"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, ToastButton } from "@/components/ui";
import type { PlanConformite } from "@/types/plan-conformite";
import { useT } from "@/i18n/client";

/** Bandeau « Nouvelle version réglementaire détectée » (masquable). */
export function AlerteVersion({ alerte }: { alerte: PlanConformite["alerte"] }) {
  const t = useT();
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <aside className="flex flex-col items-start justify-between gap-space-md rounded-xl border border-warning-line bg-warning-tint px-space-xl py-space-md text-warning shadow-xs transition-all sm:flex-row sm:items-center">
      <div className="flex min-w-0 items-start gap-space-md sm:items-center">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-warning-tint text-warning">
          <Icon name="notification_important" size="lg" />
        </div>
        <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:gap-2.5">
          <span className="text-label-sm font-bold tracking-wider whitespace-nowrap text-warning uppercase">{t("Nouvelle version réglementaire détectée")}</span>
          <span className="hidden text-warning sm:inline">•</span>
          <span className="truncate text-body-sm text-warning">
            {t("{version} · prise d'effet le", { version: alerte.version })} <strong>{alerte.dateEffet}</strong> · <strong>{alerte.modifications}</strong> {t(alerte.texte)}
          </span>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-space-sm self-end sm:self-center">
        <Link href="/govern-ai" className="flex items-center gap-1.5 rounded-lg bg-primary-container px-space-md py-1.5 text-label-sm text-on-primary shadow-xs transition-colors hover:bg-forest-dark">
          <Icon name="auto_awesome" size="sm" />
          <span>{t("Analyser l'impact des écarts (Govern AI)")}</span>
        </Link>
        <ToastButton
          toast={t("Changelog officiel ouvert")}
          toastDescription={t("Circulaire BCEAO n°04-2021 révisée · 12 obligations modifiées, 3 ajoutées.")}
          toastTone="info"
          className="flex items-center gap-1 rounded-lg bg-warning-line/40 px-space-md py-1.5 text-label-sm text-warning transition-colors hover:bg-warning-line"
        >
          <span>{t("Consulter le changelog officiel")}</span>
          <Icon name="open_in_new" size="xs" />
        </ToastButton>
        <button type="button" aria-label={t("Fermer l'alerte")} onClick={() => setVisible(false)} className="ml-1 rounded p-1 text-warning transition-colors hover:bg-warning-line">
          <Icon name="close" />
        </button>
      </div>
    </aside>
  );
}
