import type { StatutObligation } from "@/types/plan-conformite";

/** Présentation des statuts de conformité d'une obligation. */
export const STATUTS: Record<StatutObligation, { libelle: string; court: string; filtre: string; pastille: string; icone: string; badge: string; segment: string; texte: string }> = {
  conforme: {
    libelle: "Conforme",
    court: "Conforme",
    filtre: "Conformes",
    pastille: "bg-success",
    icone: "check_circle",
    badge: "bg-success-tint text-success",
    segment: "bg-success-tint text-success",
    texte: "text-secondary",
  },
  partiel: {
    libelle: "Partiellement conforme",
    court: "Partiellement",
    filtre: "Partiels",
    pastille: "bg-warning",
    icone: "timelapse",
    badge: "bg-warning-tint text-warning",
    segment: "bg-warning-tint text-warning",
    texte: "text-warning",
  },
  "non-conforme": {
    libelle: "Non conforme",
    court: "Non conforme",
    filtre: "Non conf.",
    pastille: "bg-error",
    icone: "cancel",
    badge: "bg-danger-tint text-error",
    segment: "bg-danger-tint text-error",
    texte: "text-error",
  },
  "non-evalue": {
    libelle: "Non évalué",
    court: "Non évalué",
    filtre: "Non év.",
    pastille: "bg-outline-variant",
    icone: "help",
    badge: "bg-surface-container text-on-surface-variant",
    segment: "bg-surface-container-lowest text-on-surface",
    texte: "text-on-surface-variant",
  },
};

export const ORDRE_STATUTS: StatutObligation[] = ["conforme", "partiel", "non-conforme", "non-evalue"];

export const TONS_RESULTAT = {
  success: "bg-success-tint text-success",
  warning: "bg-warning-tint text-warning",
  danger: "bg-danger-tint text-error",
};
