"use client";

import { useT } from "@/i18n/client";

/** Dernière étape d’un formulaire : ce qui va être envoyé, une ligne par information. */
export function Recapitulatif({ lignes }: { lignes: { cle: string; valeur: string }[] }) {
  const t = useT();
  return (
    <dl className="divide-y divide-surface-container overflow-hidden rounded-xl border border-outline-variant/40">
      {lignes.map((l) => (
        <div key={l.cle} className="grid grid-cols-1 gap-1 px-space-md py-space-sm text-body-sm sm:grid-cols-[10rem_1fr] sm:gap-space-md">
          <dt className="text-on-surface-variant">{t(l.cle)}</dt>
          <dd className="min-w-0 break-words text-on-surface">{l.valeur || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}
