import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { NiveauRisque } from "@/types/commun";

export type HeatmapCell = {
  /** Nombre de risques dans la case (0 = vide). */
  count: number;
  niveau: NiveauRisque;
  /** Classes propres à la case (remplacent la couleur du niveau). */
  className?: string;
  /** Marqueur dans l'angle : pastille fixe ou pulsante. */
  marker?: "dot" | "ping";
  title?: string;
};

type Props = {
  /** Lignes du haut (probabilité 5) vers le bas (probabilité 1) ; colonnes impact 1 → 5. */
  cells: HeatmapCell[][];
  rowLabels: ReactNode[];
  colLabels: ReactNode[];
  rowAxisLabel?: ReactNode;
  colAxisLabel?: ReactNode;
  /** Couleur de fond par niveau. */
  levelClasses?: Partial<Record<NiveauRisque, string>>;
  cellHeight?: string;
  className?: string;
  onCellClick?: (ligne: number, colonne: number) => void;
};

const NIVEAUX: Record<NiveauRisque, string> = {
  faible: "bg-risk-faible text-risk-faible-fg",
  modere: "bg-risk-modere text-risk-modere-fg",
  eleve: "bg-risk-eleve text-risk-eleve-fg",
  critique: "bg-risk-critique text-risk-critique-fg",
};

/** Matrice thermique 5 × 5 (probabilité × impact). */
export function Heatmap({ cells, rowLabels, colLabels, rowAxisLabel, colAxisLabel, levelClasses, cellHeight = "h-12", className }: Props) {
  const couleurs = { ...NIVEAUX, ...levelClasses };
  return (
    <div className={cn("flex flex-col", className)}>
      <div className="mb-1 flex items-center">
        <div className="w-14 pr-2 text-right text-tiny font-bold tracking-wider text-on-surface-variant uppercase">{rowAxisLabel}</div>
        <div className="grid flex-1 grid-cols-5 text-center text-mini font-semibold text-on-surface-variant">
          {colLabels.map((l, i) => (
            <span key={i}>{l}</span>
          ))}
        </div>
      </div>
      <div className="space-y-1">
        {cells.map((ligne, i) => (
          <div key={i} className={cn("flex items-center", cellHeight)}>
            <div className="w-14 shrink-0 pr-2 text-right text-mini font-semibold text-on-surface-variant">{rowLabels[i]}</div>
            <div className="grid h-full flex-1 grid-cols-5 gap-1">
              {ligne.map((c, j) => (
                <div
                  key={j}
                  title={c.title}
                  className={cn("relative flex cursor-pointer items-center justify-center rounded font-mono text-body-sm tabular transition-colors", c.className ?? cn("font-bold", couleurs[c.niveau]))}
                >
                  {c.count > 0 ? c.count : ""}
                  {c.marker === "dot" && <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-surface-container-lowest" />}
                  {c.marker === "ping" && <span className="absolute top-1 right-1 h-2 w-2 animate-ping rounded-full bg-surface-bright" />}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      {colAxisLabel && <div className="mt-3 flex items-center justify-center pt-2 text-mini font-bold tracking-widest text-on-surface-variant uppercase">{colAxisLabel}</div>}
    </div>
  );
}
