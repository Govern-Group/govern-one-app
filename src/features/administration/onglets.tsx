import type { ReactNode } from "react";
import { getT } from "@/i18n/serveur";
import { type IdOnglet, ONGLETS_ADMINISTRATION } from "./onglets-donnees";

type Props = {
  actif: IdOnglet;
  /** Pastille à côté du titre de la rubrique (ex. « 148 membres », « Édition Essential »). */
  pastille?: string;
  /** Actions propres à la rubrique (export, invitation…). */
  actions?: ReactNode;
};

/** En-tête de rubrique de l'administration : icône, titre, pastille, description et actions. */
export async function OngletsAdministration({ actif, pastille, actions }: Props) {
  const t = await getT();
  const onglet = ONGLETS_ADMINISTRATION.find((o) => o.id === actif) ?? ONGLETS_ADMINISTRATION[0];
  return (
    <div className="flex flex-col gap-space-md md:flex-row md:items-center md:justify-between">
      <div className="flex min-w-0 items-center gap-space-md">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest-tint text-primary-container">
          <span className="material-symbols-outlined text-icon-lg">{onglet.icone}</span>
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-space-sm gap-y-1">
            <h2 className="text-headline-md tracking-tight text-primary">{t(onglet.libelle)}</h2>
            {pastille && <span className="rounded-full border border-line bg-surface-container-lowest px-2.5 py-0.5 text-caption font-semibold text-on-surface-variant">{t(pastille)}</span>}
          </div>
          <p className="mt-0.5 text-body-sm text-on-surface-variant">{t(onglet.description)}</p>
        </div>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-space-sm">{actions}</div>}
    </div>
  );
}
