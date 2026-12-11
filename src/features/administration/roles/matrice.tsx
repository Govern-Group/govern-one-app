"use client";

import Link from "next/link";
import { Badge } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Droit, IdModule } from "@/types/administration-roles";
import { CRITICITE } from "./catalogue";
import { useRoles } from "./contexte";
import { DROITS } from "./sod";
import { useT } from "@/i18n/client";

const BOUTON =
  "flex h-control-sm items-center gap-1.5 rounded border border-outline-variant/70 bg-surface-container-lowest px-space-md font-label-md text-label-sm font-medium text-on-surface shadow-xs transition-colors hover:bg-surface-container-low";

/** Fiche du rôle sélectionné et matrice rôle × module éditable localement. */
export function MatriceRoleSelectionne() {
  const trad = useT();
  const { selection: role, donnees, matrice, enregistree, basculer, modifications, annuler, enregistrer, dupliquer, conflits } = useRoles();
  const courante = matrice(role.id);
  const reference = enregistree(role.id);
  const autres = role.membres - role.titulaires.length;

  /** Cases impliquées dans un conflit SoD non couvert par une dérogation. */
  const enConflit = new Set(
    conflits
      .filter((c) => c.role.id === role.id && !c.derogation && c.regle.type === "paire")
      .flatMap((c) => (c.regle.type === "paire" ? [`${c.regle.a.module}:${c.regle.a.droit}`, `${c.regle.b.module}:${c.regle.b.droit}`] : [])),
  );
  const totalDroits = (module: IdModule) => DROITS.filter((d) => courante[module][d.cle]).length;

  return (
    <section aria-labelledby="titre-matrice" className="flex flex-col gap-space-lg rounded-xl border border-line bg-surface-container-lowest p-space-xl shadow-hairline">
      <div className="flex flex-col gap-space-md border-b border-outline-variant/40 pb-space-md">
        <div className="flex flex-col justify-between gap-space-sm sm:flex-row sm:items-start">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-space-sm">
              <h2 id="titre-matrice" className="font-headline-sm text-headline-sm text-on-surface">
                {trad(role.libelle)}
              </h2>
              <Badge tone={CRITICITE[role.criticite].ton}>{trad("Criticité {v1}", { v1: CRITICITE[role.criticite].libelle.toLowerCase() })}</Badge>
              <Badge tone={role.type === "systeme" ? "primary-soft" : "secondary"}>{role.type === "systeme" ? trad("Rôle système") : trad("Rôle personnalisé")}</Badge>
              {role.verrouille && (
                <Badge tone="muted" icon="lock">
                  {trad("Verrouillé")}
                </Badge>
              )}
            </div>
            <p className="mt-1 font-body-sm text-body-sm text-on-surface-variant">{trad(role.description)}</p>
          </div>
          <button type="button" onClick={dupliquer} className={cn(BOUTON, "shrink-0")}>
            <span className="material-symbols-outlined text-icon-md text-primary-container">content_copy</span>
            <span>{trad("Dupliquer")}</span>
          </button>
        </div>
        <dl className="grid grid-cols-2 gap-space-md md:grid-cols-4">
          {[
            {
              terme: trad("Code"),
              valeur: <span className="font-mono">{role.code}</span>,
            },
            { terme: trad("Propriétaire"), valeur: role.proprietaire },
            { terme: trad("Authentification"), valeur: role.mfa },
            {
              terme: trad("Dernière revue"),
              valeur: <span className="tabular">{role.derniereRevue}</span>,
            },
          ].map((i) => (
            <div key={i.terme} className="flex min-w-0 flex-col rounded-lg bg-surface-container-low/60 px-space-md py-2">
              <dt className="font-caption text-caption tracking-wider text-on-surface-variant uppercase">{i.terme}</dt>
              <dd className="mt-0.5 truncate font-label-md text-label-sm font-semibold text-on-surface">{i.valeur}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-col justify-between gap-space-sm sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-center gap-space-sm">
            <div className="flex -space-x-2">
              {role.titulaires.map((t) => (
                <span
                  key={t.initiales}
                  title={`${t.prenom} ${t.nom}${t.suspendu ? " (suspendu)" : ""}`}
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-full border-2 border-surface-container-lowest text-mini font-bold",
                    t.suspendu ? "bg-surface-container-high text-on-surface-variant line-through" : "bg-primary-container text-on-primary",
                  )}
                >
                  {t.initiales}
                </span>
              ))}
              {autres > 0 && (
                <span className="flex h-7 min-w-7 items-center justify-center rounded-full border-2 border-surface-container-lowest bg-surface-container-high px-1 text-tiny font-bold text-on-surface tabular">
                  +{autres}
                </span>
              )}
            </div>
            <span className="truncate font-body-sm text-body-sm text-on-surface-variant">
              {role.membres === 0 ? (
                trad("Aucun membre affecté pour l'instant")
              ) : (
                <>
                  <span className="font-semibold text-on-surface tabular">{role.membres}</span> membre{role.membres > 1 ? "s" : ""}
                  {role.titulaires.length > 0 && <> dont {role.titulaires.map((t) => `${t.prenom} ${t.nom}`).join(", ")}</>}
                </>
              )}
            </span>
          </div>
          <Link href="/administration/utilisateurs" className="flex shrink-0 items-center gap-1 font-label-md text-label-sm font-semibold text-primary-container transition-colors hover:text-primary">
            <span>{trad("Voir dans l'annuaire")}</span>
            <span className="material-symbols-outlined text-icon-sm">arrow_forward</span>
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-space-md gap-y-1">
        <h3 className="flex items-center gap-2 font-label-md text-label-md font-semibold text-primary">
          <span className="material-symbols-outlined text-icon-md text-primary-container">table_view</span>
          {trad("Matrice des droits par module")}
        </h3>
        <span className="font-caption text-caption text-on-surface-variant">{trad("Lecture • Contribution • Validation • Administration ; tout droit implique la lecture")}</span>
      </div>

      {role.verrouille && (
        <div className="flex items-start gap-2 rounded-lg border border-outline-variant/50 bg-surface-container-low/70 p-space-sm">
          <span className="material-symbols-outlined mt-0.5 text-icon-sm text-on-surface-variant">lock</span>
          <p className="font-caption text-caption text-on-surface-variant">
            {donnees.api ? (
              trad("Rôle par défaut Govern One : ses permissions suivent le catalogue de la plateforme et ne sont pas modifiables. Dupliquez-le pour créer une variante.")
            ) : (
              <>{trad("Matrice verrouillée par la charte d'accès des superviseurs : lecture seule, hors dossiers d'alerte. Dupliquez le rôle pour proposer une variante.")}</>
            )}
          </p>
        </div>
      )}

      <div className="overflow-hidden rounded-lg border border-outline-variant/60">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-body-sm text-body-sm">
            <thead className="bg-surface-container-low font-caption text-caption tracking-wider text-on-surface-variant uppercase">
              <tr>
                <th scope="col" className="px-3 py-2.5 font-semibold">
                  {trad("Module")}
                </th>
                {DROITS.map((d) => (
                  <th key={d.cle} scope="col" className="px-2 py-2.5 text-center font-semibold">
                    <abbr title={trad(d.libelle)} className="no-underline">
                      {d.court}
                    </abbr>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40">
              {donnees.modules.map((m) => (
                <tr key={m.id} className={cn("transition-colors", totalDroits(m.id) === 0 ? "bg-surface-container-low/30" : "hover:bg-surface-container-low/40")}>
                  <th scope="row" className="px-3 py-2 font-medium whitespace-nowrap text-on-surface">
                    <span className="flex items-center gap-2">
                      <span className={cn("material-symbols-outlined text-icon-md", totalDroits(m.id) ? "text-primary-container" : "text-outline")}>{m.icone}</span>
                      <span className={cn(totalDroits(m.id) === 0 && "text-on-surface-variant")}>{trad(m.libelle)}</span>
                    </span>
                  </th>
                  {DROITS.map((d) => (
                    <CaseDroit
                      key={d.cle}
                      module={m.id}
                      droit={d.cle}
                      libelle={`${m.libelle} · ${d.libelle}`}
                      coche={courante[m.id][d.cle]}
                      modifiee={courante[m.id][d.cle] !== reference[m.id][d.cle]}
                      conflit={enConflit.has(`${m.id}:${d.cle}`)}
                      desactivee={Boolean(role.verrouille)}
                      onBasculer={basculer}
                    />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-space-md sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-x-space-md gap-y-1 font-caption text-caption text-on-surface-variant">
          <span className="flex items-center gap-1">
            <span className="h-3 w-3 rounded-xs bg-tertiary-fixed" /> {trad("Modifié")}
          </span>
          <span className="flex items-center gap-1">
            <span className="h-3 w-3 rounded-xs border border-error bg-error/10" /> {trad("Conflit SoD")}
          </span>
          <span className={cn("font-semibold tabular", modifications ? "text-tertiary" : "text-on-surface-variant")}>
            {modifications
              ? trad("{modifications} modification{v2} non enregistrée{v3}", { modifications, v2: modifications > 1 ? "s" : "", v3: modifications > 1 ? "s" : "" })
              : trad("Aucune modification en cours")}
          </span>
        </div>
        <div className="flex items-center justify-end gap-space-sm">
          <button
            type="button"
            onClick={annuler}
            disabled={!modifications}
            className="h-control-sm rounded border border-outline-variant/70 bg-surface-container-low px-space-md font-label-md text-label-sm font-medium text-on-surface transition-colors hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-50"
          >
            {trad("Annuler")}
          </button>
          <button
            type="button"
            onClick={enregistrer}
            disabled={!modifications}
            className="flex h-control-sm items-center gap-1.5 rounded bg-primary-container px-space-md font-label-md text-label-sm font-semibold whitespace-nowrap text-on-primary shadow-xs transition-colors hover:bg-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-icon-sm">send</span>
            <span>{trad("Soumettre à validation")}</span>
          </button>
        </div>
      </div>
    </section>
  );
}

type PropsCase = {
  module: IdModule;
  droit: Droit;
  libelle: string;
  coche: boolean;
  modifiee: boolean;
  conflit: boolean;
  desactivee: boolean;
  onBasculer: (module: IdModule, droit: Droit) => void;
};

function CaseDroit({ module, droit, libelle, coche, modifiee, conflit, desactivee, onBasculer }: PropsCase) {
  const trad = useT();
  return (
    <td className="px-2 py-1.5 text-center">
      <label
        className={cn(
          "mx-auto flex h-8 w-12 items-center justify-center rounded border transition-colors",
          conflit ? "border-error bg-error/10" : modifiee ? "border-tertiary-fixed-dim bg-tertiary-fixed" : "border-transparent",
          desactivee ? "cursor-not-allowed" : "cursor-pointer hover:bg-surface-container-low",
        )}
        title={conflit ? trad("{libelle} : conflit de séparation des tâches", { libelle }) : libelle}
      >
        <input
          type="checkbox"
          checked={coche}
          disabled={desactivee}
          onChange={() => onBasculer(module, droit)}
          aria-label={libelle}
          className="h-4 w-4 cursor-pointer rounded accent-primary-container disabled:cursor-not-allowed"
        />
      </label>
    </td>
  );
}
