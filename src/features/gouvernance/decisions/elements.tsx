import { cn } from "@/lib/cn";
import type { Decision, StatutExecution, TypeDecision } from "@/types/gouvernance-decisions";
import { ICONES_TYPE, STYLES_STATUT } from "./outils";
import { useT } from "@/i18n/client";

/** Décision enrichie de son statut effectif et de sa séance d'origine. */
export type LigneDecision = Decision & {
  statutEffectif: StatutExecution;
  instance: string;
  instanceCourte: string;
  dateSeance: string;
  titreSeance: string;
  /** Jours restants avant l'échéance (négatif : retard). */
  joursRestants: number;
};

export function BadgeStatutExecution({ statut, libelle }: { statut: StatutExecution; libelle: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded px-2 py-0.5 text-mini font-semibold whitespace-nowrap", STYLES_STATUT[statut].badge)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", STYLES_STATUT[statut].point)} />
      {libelle}
    </span>
  );
}

export function BadgeType({ type, libelle }: { type: TypeDecision; libelle: string }) {
  return (
    <span className="inline-flex items-center gap-0.5 rounded bg-surface-container px-1.5 py-0.5 text-tiny font-semibold text-on-surface-variant">
      <span className="material-symbols-outlined text-icon-2xs">{ICONES_TYPE[type]}</span>
      {libelle}
    </span>
  );
}

export function BarreAvancement({ valeur, statut, className }: { valeur: number; statut: StatutExecution; className?: string }) {
  return (
    <div className={cn("h-1.5 overflow-hidden rounded-full bg-surface-container", className)}>
      <div className={cn("h-full rounded-full", STYLES_STATUT[statut].barre)} style={{ width: `${valeur}%` }} />
    </div>
  );
}

/** Mention d'échéance relative (« J-16 », « Retard 15 j », « Exécutée »). */
export function MentionEcheance({ ligne, horizon = 30 }: { ligne: LigneDecision; horizon?: number }) {
  const t = useT();
  if (ligne.statutEffectif === "executee") return <span className="text-on-surface-variant">{t("Exécutée")}</span>;
  if (ligne.joursRestants < 0) return <span className="font-semibold text-error">{t("Retard {v1} j", { v1: -ligne.joursRestants })}</span>;
  if (ligne.joursRestants === 0) return <span className="font-semibold text-risk-eleve-fg">{t("Aujourd'hui")}</span>;
  return <span className={cn(ligne.joursRestants <= horizon ? "font-semibold text-risk-eleve-fg" : "text-on-surface-variant")}>J-{ligne.joursRestants}</span>;
}
