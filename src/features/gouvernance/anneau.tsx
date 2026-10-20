import { cn } from "@/lib/cn";

const ARC = "M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831";

/** Anneau de progression (quorum, taux d'attestation) des maquettes Gouvernance. */
export function Anneau({ valeur, className, libelleClassName }: { valeur: number; className: string; libelleClassName: string }) {
  return (
    <div className={cn("relative flex shrink-0 items-center justify-center", className)}>
      <svg className={cn("-rotate-90 transform", className)} viewBox="0 0 36 36" aria-hidden="true">
        <path className="text-surface-container-high" d={ARC} fill="none" stroke="currentColor" strokeWidth="3.5" />
        <path className="text-primary-container" d={ARC} fill="none" stroke="currentColor" strokeDasharray={`${valeur}, 100`} strokeLinecap="round" strokeWidth="3.5" />
      </svg>
      <span className={cn("tabular absolute", libelleClassName)}>{Math.round(valeur)}%</span>
    </div>
  );
}

/** Pourcentage au format français (« 85,7 »). */
export function formatPct(valeur: number) {
  return valeur.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
}
