import type { AgrementAdministrateur, QualiteAdministrateur, RecommandationEvaluation, StatutSeanceCalendrier } from "@/types/gouvernance-instances";

export const QUALITES: Record<QualiteAdministrateur, { libelle: string; classes: string }> = {
  independant: { libelle: "Indépendant", classes: "bg-secondary-fixed text-on-secondary-fixed-variant" },
  "non-executif": { libelle: "Non exécutif", classes: "bg-surface-container-high text-on-surface" },
  executif: { libelle: "Exécutif", classes: "bg-tertiary-fixed text-on-tertiary-fixed-variant" },
};

export const AGREMENTS: Record<AgrementAdministrateur, { libelle: string; icone: string; classes: string }> = {
  agree: { libelle: "Agréé CB-UMOA", icone: "verified", classes: "text-secondary" },
  instruction: { libelle: "Agrément en instruction", icone: "hourglass_top", classes: "text-warning" },
};

export const STATUTS_CALENDRIER: Record<StatutSeanceCalendrier, { libelle: string; classes: string }> = {
  tenue: { libelle: "Tenue", classes: "bg-surface-container text-on-surface-variant" },
  "en-cours": { libelle: "En séance", classes: "bg-secondary-fixed text-on-secondary-fixed-variant" },
  programmee: { libelle: "Programmée", classes: "bg-surface-container-high text-on-surface" },
};

export const STATUTS_RECOMMANDATION: Record<RecommandationEvaluation["statut"], { libelle: string; classes: string }> = {
  realisee: { libelle: "Réalisée", classes: "bg-success-tint text-success" },
  "en-cours": { libelle: "En cours", classes: "bg-info-tint text-info" },
  "a-lancer": { libelle: "À lancer", classes: "bg-warning-tint text-warning" },
};

/** Classes de la barre d'assiduité selon le taux. */
export function tonAssiduite(taux: number) {
  if (taux >= 85) return { barre: "bg-secondary", texte: "text-secondary" };
  if (taux >= 75) return { barre: "bg-warning", texte: "text-warning" };
  return { barre: "bg-error", texte: "text-error" };
}

/** Classes du badge d'échéance d'un mandat. */
export function tonEcheance(jours: number) {
  return jours <= 120 ? "bg-danger-tint text-danger" : "bg-warning-tint text-warning";
}

/** Note sur 5 au format français (« 3,9 »). */
export function formatNote(note: number) {
  return note.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

/** Libellé de la part minimale d'indépendants (« 1/3 », « 50 % »). */
export function formatPart(part: number) {
  return Math.abs(part - 1 / 3) < 0.001 ? "1/3" : `${Math.round(part * 100)} %`;
}

export const BOUTON_SECONDAIRE =
  "flex h-9 items-center gap-space-xs rounded-lg bg-surface-container-lowest px-space-md font-label-md text-label-sm font-medium text-on-surface shadow-xs transition-colors hover:bg-surface-container-low";

export const BOUTON_PRIMAIRE =
  "flex h-9 items-center gap-space-xs rounded-lg bg-primary-container px-space-md font-label-md text-label-sm font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary disabled:pointer-events-none disabled:opacity-50";

export const BOUTON_PETIT =
  "flex h-8 items-center gap-1 rounded bg-surface-container-low px-space-sm text-caption font-medium text-on-surface transition-colors hover:bg-surface-container";
