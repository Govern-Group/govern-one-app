"use client";

import { useState } from "react";
import { Badge, Icon, useToast } from "@/components/ui";
import type { SessionAppareil } from "@/types/administration";
import { useT } from "@/i18n/client";

/** Sessions ouvertes sur les appareils de l'utilisateur, révocables (sauf la session en cours). */
export function SessionsActives({ sessions }: { sessions: SessionAppareil[] }) {
  const t = useT();
  const toast = useToast();
  const [liste, setListe] = useState(sessions);
  return (
    <ul className="flex flex-col divide-y divide-line">
      {liste.map((s) => (
        <li key={s.id} className="flex items-start gap-space-md py-space-md first:pt-0 last:pb-0">
          <Icon name={s.icone} size="lg" className="mt-0.5 text-on-surface-variant" />
          <div className="min-w-0 flex-1">
            <p className="text-body-sm font-semibold text-on-surface">{s.appareil}</p>
            <p className="text-mini text-on-surface-variant">{s.detail}</p>
          </div>
          {s.enCours ? (
            <Badge tone="success" size="xs">
              {t("Session en cours")}
            </Badge>
          ) : (
            <button
              type="button"
              onClick={() => {
                setListe((l) => l.filter((x) => x.id !== s.id));
                toast({ title: "Session révoquée", description: s.appareil });
              }}
              className="shrink-0 text-body-sm font-semibold text-danger hover:underline"
            >
              {t("Révoquer")}
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
