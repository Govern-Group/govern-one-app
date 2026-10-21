import type { CampagneRevue, PhaseCampagne } from "@/types/risques-campagnes";

/** Campagne trimestrielle de revue du registre en cours. */
export const campagneEnCours: Omit<CampagneRevue, "risques" | "taux" | "reevaluations"> = {
  id: "CRV-2025-T1",
  libelle: "Campagne T1 2025",
  periode: "06/01/2025 → 31/03/2025",
  statut: "en-cours",
};

export const echeanceCampagne = { date: "31/03/2025", joursRestants: 14 };

export const phasesCampagne: PhaseCampagne[] = [
  { libelle: "Lancement", description: "Périmètre figé, notification des propriétaires", debut: "06/01/2025", fin: "06/01/2025", statut: "terminee", responsable: "Direction des Risques" },
  { libelle: "Auto-évaluation", description: "Cotation et commentaires par les propriétaires (1re ligne)", debut: "06/01/2025", fin: "28/02/2025", statut: "terminee", responsable: "Propriétaires de risques" },
  { libelle: "Revue de 2nde ligne", description: "Challenge des cotations et validation par la DRG", debut: "01/03/2025", fin: "21/03/2025", statut: "en-cours", responsable: "Direction des Risques" },
  { libelle: "Comité des Risques", description: "Présentation des évolutions et des dépassements", debut: "27/03/2025", fin: "27/03/2025", statut: "a-venir", responsable: "Comité des Risques" },
  { libelle: "Clôture & reporting", description: "Gel de la cartographie et rapport au Conseil", debut: "31/03/2025", fin: "31/03/2025", statut: "a-venir", responsable: "Conseil d'Administration" },
];

/** Campagnes précédentes, clôturées et validées par le Comité des Risques. */
export const historiqueCampagnes: CampagneRevue[] = [
  { id: "CRV-2024-T4", libelle: "Campagne T4 2024", periode: "01/10/2024 → 20/12/2024", statut: "cloturee", risques: 138, taux: 100, reevaluations: 19, validation: "Comité des Risques du 10/01/2025" },
  { id: "CRV-2024-T3", libelle: "Campagne T3 2024", periode: "01/07/2024 → 27/09/2024", statut: "cloturee", risques: 131, taux: 100, reevaluations: 24, validation: "Comité des Risques du 08/10/2024" },
  { id: "CRV-2024-T2", libelle: "Campagne T2 2024", periode: "02/04/2024 → 28/06/2024", statut: "cloturee", risques: 127, taux: 98, reevaluations: 16, validation: "Comité des Risques du 11/07/2024" },
];

/** Commentaires types déposés par les propriétaires lors de l'auto-évaluation. */
export const commentairesRevue = {
  hausse: "Cotation relevée : exposition accrue constatée sur le trimestre (incidents et KRI dégradés).",
  baisse: "Cotation abaissée : contrôles renforcés jugés efficaces lors des derniers tests.",
  stable: "Cotation maintenue : pas d'évolution significative du contexte ni des contrôles.",
};
