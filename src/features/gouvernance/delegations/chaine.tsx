"use client";

import { cn } from "@/lib/cn";
import type { ActeurDelegation, Delegation } from "@/types/gouvernance-delegations";
import { useDelegations } from "./contexte";
import { controleSubdelegation, NIVEAUX, STATUTS, xofAbrege } from "./outils";
import { useT } from "@/i18n/client";

const AVATARS = ["bg-primary text-on-primary", "bg-primary-container text-on-primary", "bg-secondary text-on-primary", "bg-surface-container-highest text-on-surface"];

const PASTILLES: Record<Delegation["statut"], string> = {
  active: "bg-secondary",
  planifiee: "bg-info",
  expiree: "bg-outline",
  revoquee: "bg-error",
};

function Noeud({ acteur }: { acteur: ActeurDelegation }) {
  const t = useT();
  const { registre, delegations, selectionId, selectionner } = useDelegations();
  const recues = delegations.filter((d) => d.delegataireId === acteur.id);
  const enfants = registre.acteurs.filter((a) => a.parentId === acteur.id);
  return (
    <div className="relative">
      <div className="flex flex-col gap-space-sm rounded-lg bg-surface-container-low p-space-md md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 items-center gap-space-sm">
          <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-caption font-semibold", AVATARS[acteur.niveau])}>{acteur.initiales}</span>
          <div className="flex min-w-0 flex-col">
            <span className="flex flex-wrap items-center gap-space-xs">
              <span className="text-label-sm font-semibold text-on-surface">{acteur.nom}</span>
              <span className="rounded bg-surface-container-high px-1.5 py-0.5 text-tiny font-semibold tracking-wider text-on-surface-variant uppercase">{t(NIVEAUX[acteur.niveau])}</span>
            </span>
            <span className="truncate text-caption text-on-surface-variant">{acteur.fonction}</span>
            {recues.length === 0 && acteur.pouvoirsPropres && (
              <span className="mt-0.5 flex items-start gap-1 text-caption text-on-surface-variant">
                <span className="material-symbols-outlined text-icon-sm text-primary">shield_person</span>
                {acteur.pouvoirsPropres}
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-space-xs md:justify-end">
          {recues.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => selectionner(d.id, true)}
              aria-pressed={d.id === selectionId}
              title={`${d.intitule} · ${STATUTS[d.statut].libelle}`}
              className={cn(
                "flex items-center gap-1.5 rounded px-2 py-1 text-caption transition-colors",
                d.id === selectionId ? "bg-primary-container text-on-primary" : "bg-surface-container-lowest text-on-surface shadow-xs hover:bg-surface-container",
                (d.statut === "expiree" || d.statut === "revoquee") && d.id !== selectionId && "text-on-surface-variant line-through decoration-outline",
              )}
            >
              <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", PASTILLES[d.statut])} />
              <span className="tabular font-semibold">{d.id}</span>
              <span className="tabular opacity-80">{d.plafond !== null ? xofAbrege(d.plafond) : t("Validation")}</span>
            </button>
          ))}
        </div>
      </div>
      {enfants.length > 0 && (
        <ul className="mt-space-sm ml-space-lg flex flex-col gap-space-sm border-l border-outline-variant pl-space-lg">
          {enfants.map((e) => (
            <li key={e.id} className="relative before:absolute before:top-6 before:-left-space-lg before:w-space-lg before:border-t before:border-outline-variant">
              <Noeud acteur={e} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Chaîne de délégation : Conseil → Direction générale → directeurs → responsables. */
export function ChaineDelegation() {
  const t = useT();
  const { registre, delegations } = useDelegations();
  const racines = registre.acteurs.filter((a) => !a.parentId);
  const subdelegations = delegations.filter((d) => d.parentId && (d.statut === "active" || d.statut === "planifiee"));
  const conformes = subdelegations.filter((d) => controleSubdelegation(d, delegations)?.conforme).length;

  return (
    <section className="grid grid-cols-1 gap-space-xl rounded-xl bg-surface-container-lowest p-space-xl shadow-xs xl:grid-cols-12" aria-labelledby="titre-chaine">
      <div className="flex min-w-0 flex-col gap-space-md xl:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-space-sm">
          <div className="flex items-center gap-space-sm">
            <span className="material-symbols-outlined text-icon-lg text-primary">account_tree</span>
            <h2 id="titre-chaine" className="font-headline-sm text-headline-sm text-primary">
              {t("Chaîne de délégation")}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-space-md text-caption text-on-surface-variant">
            {(Object.keys(PASTILLES) as Delegation["statut"][]).map((s) => (
              <span key={s} className="flex items-center gap-1">
                <span className={cn("h-1.5 w-1.5 rounded-full", PASTILLES[s])} />
                {t(STATUTS[s].libelle)}
              </span>
            ))}
          </div>
        </div>
        <ul className="flex flex-col gap-space-sm">
          {racines.map((r) => (
            <li key={r.id}>
              <Noeud acteur={r} />
            </li>
          ))}
        </ul>
      </div>

      <aside className="flex flex-col gap-space-md xl:col-span-4">
        <div className="flex flex-col gap-space-sm rounded-lg bg-surface-container-low p-space-md">
          <span className="text-tiny font-semibold tracking-wider text-on-surface-variant uppercase">{t("Cohérence de la chaîne")}</span>
          <div className="flex items-baseline gap-space-xs">
            <span className={cn("tabular font-headline-md text-headline-md font-semibold", conformes === subdelegations.length ? "text-secondary" : "text-error")}>
              {conformes} / {subdelegations.length}
            </span>
            <span className="text-caption text-on-surface-variant">{t("subdélégations en vigueur conformes")}</span>
          </div>
          <p className="text-caption text-on-surface-variant">{t("Autorisation de l'acte mère, plafond et échéance contrôlés à chaque modification du registre.")}</p>
        </div>
        <ul className="flex flex-col gap-space-sm">
          {registre.principes.map((p) => (
            <li key={p.titre} className="flex items-start gap-space-sm">
              <span className="material-symbols-outlined text-icon-md text-primary-container">{p.icone}</span>
              <div className="flex flex-col">
                <span className="text-label-sm font-semibold text-on-surface">{t(p.titre)}</span>
                <span className="text-caption text-on-surface-variant">{p.detail}</span>
              </div>
            </li>
          ))}
        </ul>
      </aside>
    </section>
  );
}
