"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useDelegations } from "./contexte";
import { calculerAlertes, dateFr, expireBientot, ORDRE_STATUTS, STATUTS, xofAbrege, type Alerte } from "./outils";
import { useT } from "@/i18n/client";

function CarteKpi({ libelle, valeur, icone, iconeClasse, pied }: { libelle: string; valeur: ReactNode; icone: string; iconeClasse: string; pied: ReactNode }) {
  return (
    <div className="flex flex-col justify-between rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="flex items-start justify-between gap-space-sm">
        <div className="flex min-w-0 flex-col">
          <span className="font-caption text-caption font-medium tracking-wider text-on-surface-variant uppercase">{libelle}</span>
          {valeur}
        </div>
        <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-container-low", iconeClasse)}>
          <span className="material-symbols-outlined text-icon-lg">{icone}</span>
        </div>
      </div>
      <div className="-mx-space-xl mt-space-md -mb-space-xl flex items-center justify-between gap-space-sm rounded-b-xl bg-surface-container-low/60 px-space-xl py-space-sm">{pied}</div>
    </div>
  );
}

const VALEUR = "tabular mt-1 font-headline-md text-headline-md font-semibold";
const PIED = "truncate font-caption text-caption text-on-surface-variant";

/** Indicateurs du registre : actives, échéances, plafonds cumulés, conflits. */
export function KpisDelegations() {
  const tr = useT();
  const t = useT();
  const { registre, delegations, selectionner } = useDelegations();
  const ref = registre.dateReference;
  const actives = delegations.filter((d) => d.statut === "active");
  const expirant = actives.filter((d) => expireBientot(d, ref, registre.seuilExpirationJours)).sort((a, b) => a.fin.localeCompare(b.fin));
  const plafonds = actives.reduce((s, d) => s + (d.plafond ?? 0), 0);
  const parNature = registre.natures
    .filter((n) => n.financiere)
    .map((n) => ({ n, total: actives.filter((d) => d.nature === n.id).reduce((s, d) => s + (d.plafond ?? 0), 0) }))
    .filter((x) => x.total > 0);
  const conflits = delegations.filter((d) => d.conflitSod && (d.statut === "active" || d.statut === "planifiee"));
  const autres = ORDRE_STATUTS.filter((s) => s !== "active").map((s) => ({ s, n: delegations.filter((d) => d.statut === s).length }));

  return (
    <div className="grid grid-cols-1 gap-space-xl sm:grid-cols-2 xl:grid-cols-4">
      <CarteKpi
        libelle={t("Délégations actives")}
        valeur={
          <div className="mt-1 flex items-baseline gap-space-xs">
            <span className={cn(VALEUR, "mt-0 text-on-surface")}>{actives.length}</span>
            <span className="tabular font-caption text-caption text-on-surface-variant">{tr("sur {length} au registre", { length: delegations.length })}</span>
          </div>
        }
        icone="assignment_ind"
        iconeClasse="text-primary-container"
        pied={<span className={cn(PIED, "tabular")}>{autres.map((a) => `${a.n} ${STATUTS[a.s].libelle.toLowerCase()}${a.n > 1 ? "s" : ""}`).join(" • ")}</span>}
      />
      <CarteKpi
        libelle={t("Échéance < {seuilExpirationJours} jours", { seuilExpirationJours: registre.seuilExpirationJours })}
        valeur={<span className={cn(VALEUR, expirant.length ? "text-risk-eleve-fg" : "text-on-surface")}>{expirant.length}</span>}
        icone="hourglass_bottom"
        iconeClasse="text-risk-eleve-fg"
        pied={
          expirant.length ? (
            <button type="button" onClick={() => selectionner(expirant[0].id, true)} className="flex min-w-0 items-center gap-1 font-caption text-caption text-on-surface-variant hover:text-primary">
              <span className="truncate">
                <strong className="tabular text-on-surface">{expirant[0].id}</strong> • <span className="tabular">{dateFr(expirant[0].fin)}</span>
              </span>
              <span className="material-symbols-outlined text-icon-sm">arrow_forward</span>
            </button>
          ) : (
            <span className={PIED}>{tr("Aucune échéance proche")}</span>
          )
        }
      />
      <CarteKpi
        libelle={t("Plafonds actifs cumulés")}
        valeur={<span className={cn(VALEUR, "text-on-surface")}>{xofAbrege(plafonds)}</span>}
        icone="payments"
        iconeClasse="text-secondary"
        pied={
          <span className={cn(PIED, "tabular")}>
            {parNature.map((x) => `${x.n.id === "engagement-credit" ? "Crédit" : "Bancaire"} ${xofAbrege(x.total).replace(/\s*XOF$/, "")}`).join(" • ") || tr("Aucun plafond financier actif")}
          </span>
        }
      />
      <CarteKpi
        libelle={t("Conflits SoD")}
        valeur={<span className={cn(VALEUR, conflits.length ? "text-error" : "text-on-surface")}>{conflits.length}</span>}
        icone="safety_divider"
        iconeClasse="text-error"
        pied={
          <>
            <span className={PIED}>{tr("Revue RBAC")}</span>
            <Link href="/administration/roles" className="shrink-0 font-caption text-caption font-semibold text-primary hover:underline">
              {tr("Matrice des rôles")}
            </Link>
          </>
        }
      />
    </div>
  );
}

const TONS: Record<Alerte["ton"], { carte: string; icone: string }> = {
  warning: { carte: "border-warning-line bg-warning-tint", icone: "text-warning" },
  danger: { carte: "border-danger-line bg-danger-tint", icone: "text-danger" },
  info: { carte: "border-info-line bg-info-tint", icone: "text-info" },
};

/** Alertes du registre : échéances, conflits de séparation des tâches, prises d'effet. */
export function AlertesDelegations() {
  const t = useT();
  const { registre, delegations, selectionner, ouvrir } = useDelegations();
  const alertes = calculerAlertes(delegations, registre.dateReference, registre.seuilExpirationJours);
  return (
    <section className="flex flex-col gap-space-md rounded-xl bg-surface-container-lowest p-space-xl shadow-xs" aria-labelledby="titre-alertes">
      <div className="flex flex-wrap items-center justify-between gap-space-sm">
        <div className="flex items-center gap-space-sm">
          <span className="material-symbols-outlined text-icon-lg text-primary">notifications_active</span>
          <h2 id="titre-alertes" className="font-headline-sm text-headline-sm text-primary">
            {t("Alertes du registre")}
          </h2>
          <span className="tabular rounded bg-surface-container-high px-1.5 py-0.5 text-tiny font-semibold text-on-surface-variant">{alertes.length}</span>
        </div>
        <span className="tabular font-caption text-caption text-on-surface-variant">{t("Situation au {dateFr}", { dateFr: dateFr(registre.dateReference) })}</span>
      </div>
      {alertes.length === 0 ? (
        <p className="rounded-lg bg-surface-container-low p-space-md text-body-sm text-on-surface-variant">{t("Aucune alerte : toutes les délégations sont dans leurs limites.")}</p>
      ) : (
        <ul className="grid grid-cols-1 gap-space-md md:grid-cols-2 xl:grid-cols-3">
          {alertes.map((a) => (
            <li key={a.id} className={cn("flex flex-col gap-space-sm rounded-lg border p-space-md", TONS[a.ton].carte)}>
              <div className="flex items-start gap-space-sm">
                <span className={cn("material-symbols-outlined text-icon-lg", TONS[a.ton].icone)}>{a.icone}</span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="tabular text-label-sm font-semibold text-on-surface">{t(a.titre)}</span>
                  <span className="text-body-sm text-on-surface-variant">{a.detail}</span>
                </div>
              </div>
              <div className="flex items-center justify-end gap-space-sm">
                <button type="button" onClick={() => selectionner(a.delegationId, true)} className="text-caption font-semibold text-primary hover:underline">
                  {t("Voir la délégation")}
                </button>
                {a.type === "expiration" && (
                  <button
                    type="button"
                    onClick={() => ouvrir({ type: "prolonger", id: a.delegationId })}
                    className="flex h-7 items-center gap-1 rounded bg-surface-container-lowest px-space-sm text-caption font-semibold text-on-surface shadow-xs hover:bg-surface-container-low"
                  >
                    <span className="material-symbols-outlined text-icon-sm">update</span>
                    {t("Prolonger")}
                  </button>
                )}
                {a.type === "conflit" && (
                  <Link
                    href="/administration/roles"
                    className="flex h-7 items-center gap-1 rounded bg-surface-container-lowest px-space-sm text-caption font-semibold text-on-surface shadow-xs hover:bg-surface-container-low"
                  >
                    <span className="material-symbols-outlined text-icon-sm">admin_panel_settings</span>
                    {t("Règles SoD")}
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
