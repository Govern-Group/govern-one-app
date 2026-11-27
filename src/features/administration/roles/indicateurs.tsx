"use client";

import { ProgressBar } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useRoles } from "./contexte";

const CARTE = "flex flex-col gap-space-sm rounded-xl bg-surface-container-lowest p-space-xl shadow-xs";
const LIBELLE = "font-caption text-caption font-semibold tracking-wider text-on-surface-variant uppercase";
const VALEUR = "font-mono text-headline-lg font-bold tabular";

/** Indicateurs du catalogue, recalculés à chaque création de rôle ou modification de matrice. */
export function IndicateursRoles() {
  const { roles, donnees, conflits } = useRoles();
  const systeme = roles.filter((r) => r.type === "systeme").length;
  const affectes = donnees.membresAffectes ?? roles.reduce((s, r) => s + r.membres, 0);
  const aTraiter = conflits.filter((c) => !c.derogation).length;
  const { campagne } = donnees;

  return (
    <div className="grid grid-cols-1 gap-space-xl sm:grid-cols-2 xl:grid-cols-4">
      <div className={CARTE}>
        <div className="flex items-center justify-between">
          <span className={LIBELLE}>Rôles définis</span>
          <span className="material-symbols-outlined text-icon-lg text-primary-container">admin_panel_settings</span>
        </div>
        <span className={cn(VALEUR, "text-primary")}>{roles.length}</span>
        <span className="font-caption text-caption text-on-surface-variant tabular">
          {systeme} rôles système • {roles.length - systeme} personnalisés
        </span>
      </div>
      <div className={CARTE}>
        <div className="flex items-center justify-between">
          <span className={LIBELLE}>Membres affectés</span>
          <span className="material-symbols-outlined text-icon-lg text-secondary">group</span>
        </div>
        <span className={cn(VALEUR, "text-primary")}>{affectes}</span>
        <span className="font-caption text-caption text-on-surface-variant tabular">
          {Math.round((affectes / donnees.totalMembres) * 100)} % des {donnees.totalMembres} comptes de l&apos;annuaire
        </span>
      </div>
      <div className={CARTE}>
        <div className="flex items-center justify-between">
          <span className={LIBELLE}>Conflits SoD détectés</span>
          <span className={cn("material-symbols-outlined text-icon-lg", aTraiter ? "text-error" : "text-secondary")}>{aTraiter ? "report" : "verified_user"}</span>
        </div>
        <span className={cn(VALEUR, aTraiter ? "text-error" : "text-primary")}>{conflits.length}</span>
        <span className="font-caption text-caption text-on-surface-variant tabular">
          {aTraiter ? `${aTraiter} à traiter • ${conflits.length - aTraiter} sous dérogation` : "Tous couverts par une dérogation"}
        </span>
      </div>
      <div className={CARTE}>
        <div className="flex items-center justify-between">
          <span className={LIBELLE}>Revue des habilitations</span>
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
        <ProgressBar value={campagne.avancement} size="sm" label={campagne.libelle} />
        <span className="font-caption text-caption text-on-surface-variant">
          {campagne.libelle} • échéance <span className="tabular">{campagne.echeance}</span>
        </span>
      </div>
    </div>
  );
}
