"use client";

import { Badge } from "@/components/ui";
import { useT } from "@/i18n/client";

const ETAT: Record<string, { libelle: string; ton: "muted" | "success" | "warning" }> = {
  draft: { libelle: "Seuils à approuver", ton: "warning" },
  active: { libelle: "Actif", ton: "success" },
  archived: { libelle: "Archivé", ton: "muted" },
};

/** Cycle de vie d’un KRI de l’API : seuils à approuver, actif ou archivé. */
export function EtatKriApi({ etat }: { etat: string }) {
  const t = useT();
  const e = ETAT[etat] ?? { libelle: etat, ton: "muted" as const };
  return (
    <Badge tone={e.ton} size="sm">
      {t(e.libelle)}
    </Badge>
  );
}
