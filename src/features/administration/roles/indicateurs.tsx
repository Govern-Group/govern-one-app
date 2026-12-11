"use client";

import { ProgressBar } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useRoles } from "./contexte";
import { useT } from "@/i18n/client";

const CARTE = "flex flex-col gap-space-sm rounded-xl border border-line bg-surface-container-lowest p-space-lg shadow-hairline";
const LIBELLE = "font-caption text-caption font-semibold tracking-wider text-on-surface-variant uppercase";
const VALEUR = "font-mono text-headline-lg font-bold tabular";

/** Indicateurs du catalogue, recalculés à chaque création de rôle ou modification de matrice. */
export function IndicateursRoles() {
  const t = useT();
  const { roles, donnees, conflits } = useRoles();
  const systeme = roles.filter((r) => r.type === "systeme").length;
  const affectes = donnees.membresAffectes ?? roles.reduce((s, r) => s + r.membres, 0);
  const aTraiter = conflits.filter((c) => !c.derogation).length;
  const { campagne } = donnees;

  return (
    <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2 xl:grid-cols-4">
      <div className={CARTE}>
        <div className="flex items-center justify-between">
          <span className={LIBELLE}>{t("Rôles définis")}</span>
          <span className="material-symbols-outlined text-icon-lg text-primary-container">admin_panel_settings</span>
        </div>
        <span className={cn(VALEUR, "text-primary")}>{roles.length}</span>
        <span className="font-caption text-caption text-on-surface-variant tabular">{t("{systeme} rôles système • {v2} personnalisés", { systeme, v2: roles.length - systeme })}</span>
      </div>
      <div className={CARTE}>
        <div className="flex items-center justify-between">
          <span className={LIBELLE}>{t("Membres affectés")}</span>
          <span className="material-symbols-outlined text-icon-lg text-secondary">group</span>
        </div>
        <span className={cn(VALEUR, "text-primary")}>{affectes}</span>
        <span className="font-caption text-caption text-on-surface-variant tabular">
          {t("{v1} % des {totalMembres} comptes de l'annuaire", { v1: Math.round((affectes / donnees.totalMembres) * 100), totalMembres: donnees.totalMembres })}
        </span>
      </div>
      <div className={CARTE}>
        <div className="flex items-center justify-between">
          <span className={LIBELLE}>{t("Conflits SoD détectés")}</span>
          <span className={cn("material-symbols-outlined text-icon-lg", aTraiter ? "text-error" : "text-secondary")}>{aTraiter ? "report" : "verified_user"}</span>
        </div>
        <span className={cn(VALEUR, aTraiter ? "text-error" : "text-primary")}>{conflits.length}</span>
        <span className="font-caption text-caption text-on-surface-variant tabular">
          {aTraiter ? t("{aTraiter} à traiter • {v2} sous dérogation", { aTraiter, v2: conflits.length - aTraiter }) : t("Tous couverts par une dérogation")}
        </span>
      </div>
      <div className={CARTE}>
        <div className="flex items-center justify-between">
          <span className={LIBELLE}>{t("Revue des habilitations")}</span>
          <span className="material-symbols-outlined text-icon-lg text-primary-container">event_available</span>
        </div>
        <div className="flex items-baseline gap-space-sm">
          <span className={cn(VALEUR, "text-primary")}>
            {campagne.avancement}
            <span className="text-headline-sm">{" %"}</span>
          </span>
          <span className="font-caption text-caption text-on-surface-variant tabular">
            {campagne.revus}/{campagne.total} comptes
          </span>
        </div>
        <ProgressBar value={campagne.avancement} size="sm" label={t(campagne.libelle)} />
        <span className="font-caption text-caption text-on-surface-variant">
          {t("{libelle} • échéance", { libelle: campagne.libelle })} <span className="tabular">{campagne.echeance}</span>
        </span>
      </div>
    </div>
  );
}
