import type { MethodesEvaluation, VersionMethode } from "@/types/risques-methode";

/** Méthode 5×5 approuvée du Groupe Atlantique (données de démonstration). */
const version: VersionMethode = {
  cle: "risk-method.groupe",
  version: 2,
  statut: "active",
  avertissement: null,
  probabilite: [
    { libelle: "Rare", definition: "Moins d’une fois tous les dix ans." },
    { libelle: "Peu probable", definition: "Une fois tous les cinq à dix ans." },
    { libelle: "Possible", definition: "Une fois tous les un à cinq ans." },
    { libelle: "Probable", definition: "Une ou plusieurs fois par an." },
    { libelle: "Quasi certain", definition: "Plusieurs fois par trimestre." },
  ],
  impact: [
    { libelle: "Mineur", definition: "Effet négligeable, absorbé par la gestion courante." },
    { libelle: "Modéré", definition: "Effet limité, corrigé en quelques jours." },
    { libelle: "Significatif", definition: "Effet notable qui mobilise la direction." },
    { libelle: "Majeur", definition: "Effet grave, connu à l’extérieur." },
    { libelle: "Critique", definition: "Menace la poursuite de l’activité ou l’agrément." },
  ],
  matrice: [
    ["low", "low", "low", "low", "moderate"],
    ["low", "low", "moderate", "moderate", "high"],
    ["low", "moderate", "moderate", "high", "high"],
    ["low", "moderate", "high", "high", "critical"],
    ["moderate", "high", "high", "critical", "critical"],
  ],
  criteres: {
    financial: ["< 0,1 % du résultat", "0,1 à 1 %", "1 à 5 %", "5 à 20 %", "> 20 % du résultat"],
    regulatory: ["Écart formel", "Observation", "Mise en demeure", "Sanction financière", "Retrait d’agrément"],
  },
  empreinte: "démo",
  dateEffet: "2025-01-01T00:00:00.000Z",
  motif: "Revue annuelle du Comité des Risques",
  approbationsRequises: 2,
  approbations: 2,
  gabarit: false,
};

export const methodesEvaluation: MethodesEvaluation = {
  peutApprouver: false,
  entites: [
    {
      entiteId: "groupe",
      entite: "Groupe Atlantique",
      racine: true,
      mode: "own",
      sourceEntite: null,
      versionActive: 2,
      versionBrouillon: null,
      aMigrer: 0,
      active: version,
      brouillon: null,
    },
  ],
};
