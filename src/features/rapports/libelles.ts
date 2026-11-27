/** Libellés partagés (serveur et client) des rapports. */

export const SECTIONS_RAPPORT: Record<string, string> = {
  text: "Texte libre",
  kpis: "Indicateurs de pilotage",
  "risks-top": "Principaux risques",
  "actions-overdue": "Actions en retard",
  compliance: "Conformité",
  "audit-synthesis": "Synthèse d’audit",
};

export const TYPES_RAPPORT: Record<string, string> = {
  management: "Direction",
  board: "Conseil",
  compliance: "Conformité",
  "audit-synthesis": "Synthèse d’audit",
};
