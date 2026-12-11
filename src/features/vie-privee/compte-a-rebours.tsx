"use client";

import { Fragment, useEffect, useState } from "react";
import { useT } from "@/i18n/client";

const deux = (n: number) => String(n).padStart(2, "0");

/** Décompte légal (heures, minutes, secondes) avant la notification à l'autorité, mis à jour chaque seconde. */
export function CompteARebours({ secondes }: { secondes: number }) {
  const t = useT();
  const [restant, setRestant] = useState(secondes);
  useEffect(() => {
    const id = setInterval(() => setRestant((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  const unites = [
    { valeur: Math.floor(restant / 3600), libelle: t("Heures") },
    { valeur: Math.floor((restant % 3600) / 60), libelle: t("Minutes") },
    { valeur: restant % 60, libelle: t("Secondes") },
  ];
  return (
    <div
      className="flex shrink-0 items-center gap-2 rounded-lg bg-surface-container-lowest/80 px-space-lg py-space-sm shadow-xs"
      role="timer"
      aria-label={t("Temps restant : {valeur} heures {valeur_} minutes {valeur__} secondes", { valeur: unites[0].valeur, valeur_: unites[1].valeur, valeur__: unites[2].valeur })}
    >
      {unites.map((u, i) => (
        <Fragment key={u.libelle}>
          {i > 0 && <span className="font-headline-md text-headline-md font-bold text-error">:</span>}
          <div className="text-center">
            <span className="font-mono font-headline-lg text-headline-lg font-bold tracking-tight text-error tabular" suppressHydrationWarning>
              {deux(u.valeur)}
            </span>
            <span className="block font-caption text-tiny font-semibold text-outline uppercase">{t(u.libelle)}</span>
          </div>
        </Fragment>
      ))}
    </div>
  );
}
