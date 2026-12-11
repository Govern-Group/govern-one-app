import { cn } from "@/lib/cn";
import type { NiveauRisque } from "@/types/commun";
import { Tr } from "@/i18n/client";

export const NIVEAU_LIBELLES: Record<NiveauRisque, string> = {
  faible: "Faible",
  modere: "Modéré",
  eleve: "Élevé",
  critique: "Critique",
};

export const NIVEAU_CLASSES: Record<NiveauRisque, string> = {
  faible: "bg-risk-faible text-risk-faible-fg",
  modere: "bg-risk-modere text-risk-modere-fg",
  eleve: "bg-risk-eleve text-risk-eleve-fg",
  critique: "bg-risk-critique text-risk-critique-fg",
};

/** Niveau de risque déduit d'un score sur 25 (matrice 5 × 5). */
export function niveauDepuisScore(score: number): NiveauRisque {
  if (score >= 20) return "critique";
  if (score >= 10) return "eleve";
  if (score >= 5) return "modere";
  return "faible";
}

type Props = {
  niveau: NiveauRisque;
  score?: number;
  /** Dénominateur du score (25 par défaut). */
  sur?: number;
  size?: "sm" | "md";
  className?: string;
};

/** Pastille de criticité de risque (Faible, Modéré, Élevé, Critique), avec score optionnel. */
export function RiskChip({ niveau, score, sur = 25, size = "md", className }: Props) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded font-semibold tabular whitespace-nowrap",
        size === "sm" ? "px-1.5 py-0.5 text-mini" : "px-2 py-0.5 text-label-sm",
        NIVEAU_CLASSES[niveau],
        className,
      )}
    >
      <Tr>{NIVEAU_LIBELLES[niveau]}</Tr>
      {score !== undefined && ` ${score}/${sur}`}
    </span>
  );
}
