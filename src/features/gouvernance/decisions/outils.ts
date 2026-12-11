import type { Decision, StatutExecution, TypeDecision } from "@/types/gouvernance-decisions";

const JOUR = 86_400_000;

function enUtc(iso: string) {
  const [a, m, j] = iso.split("-").map(Number);
  return Date.UTC(a, m - 1, j);
}

/** Écart en jours entre deux dates ISO (positif si `b` est après `a`). */
export function ecartJours(a: string, b: string) {
  return Math.round((enUtc(b) - enUtc(a)) / JOUR);
}

/** « 2025-03-31 » → « 31/03/2025 ». */
export function dateCourte(iso: string) {
  const [a, m, j] = iso.split("-");
  return `${j}/${m}/${a}`;
}

const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

/** « 2025-03-31 » → « 31 mars 2025 ». */
export function dateLongue(iso: string) {
  const [a, m, j] = iso.split("-").map(Number);
  return `${j} ${MOIS[m - 1]} ${a}`;
}

/** Statut d'exécution effectif : une décision non exécutée dont l'échéance est passée est en retard. */
export function statutEffectif(d: Pick<Decision, "statut" | "echeance">, dateReference: string): StatutExecution {
  if (d.statut === "executee") return "executee";
  return ecartJours(dateReference, d.echeance) < 0 ? "en-retard" : d.statut;
}

export function normaliser(texte: string) {
  return texte
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

/** Styles des statuts d'exécution (tokens de la matrice de risque, comme les écrans Gouvernance). */
export const STYLES_STATUT: Record<StatutExecution, { badge: string; point: string; barre: string; icone: string }> = {
  "a-lancer": { badge: "bg-surface-container text-on-surface-variant", point: "bg-outline", barre: "bg-outline-variant", icone: "radio_button_unchecked" },
  "en-cours": { badge: "bg-risk-modere text-risk-modere-fg", point: "bg-risk-modere-fg", barre: "bg-risk-modere-fg", icone: "pending" },
  "en-retard": { badge: "bg-error-container text-on-error-container", point: "bg-error", barre: "bg-error", icone: "error" },
  executee: { badge: "bg-risk-faible text-risk-faible-fg", point: "bg-risk-faible-fg", barre: "bg-secondary", icone: "task_alt" },
};

export const ICONES_TYPE: Record<TypeDecision, string> = {
  decision: "gavel",
  mandat: "assignment_ind",
  resolution: "how_to_vote",
  recommandation: "lightbulb",
};
