import type { CategorieRisqueId } from "@/types/risques";

/** Actions types proposées par famille de risque pour construire les plans de traitement. */
export const actionsTypesPlans: Record<CategorieRisqueId, string[]> = {
  cyber: [
    "Généraliser l'authentification multifacteur sur les accès sensibles",
    "Déployer l'EDR managé sur l'ensemble du parc",
    "Réaliser un test d'intrusion par un cabinet accrédité",
    "Mettre en place la supervision SOC 24/7 des filiales",
  ],
  op: [
    "Formaliser la procédure et le double contrôle associés",
    "Mettre en place un contrôle de second niveau mensuel",
    "Contractualiser un prestataire de substitution",
    "Former les équipes opérationnelles concernées",
  ],
  credit: [
    "Réviser la politique d'octroi et les délégations de crédit",
    "Syndiquer ou céder une partie des encours concentrés",
    "Renforcer le suivi trimestriel des covenants",
    "Souscrire une couverture d'assurance-crédit",
  ],
  jur: [
    "Automatiser le calendrier réglementaire et ses alertes",
    "Mettre à jour la documentation contractuelle",
    "Réaliser une revue de conformité par la Direction juridique",
  ],
  gouv: [
    "Réviser la charte et le règlement intérieur de l'instance",
    "Organiser l'évaluation annuelle des administrateurs",
    "Présenter un reporting dédié au Comité des Risques",
  ],
  aml: [
    "Recalibrer les scénarios du moteur de surveillance LCB-FT",
    "Résorber le stock d'alertes en attente d'analyse",
    "Former le personnel exposé aux typologies GIABA",
    "Revoir les dossiers KYC des clients à risque élevé",
  ],
};

/** Échéances intermédiaires des actions d'un plan. */
export const jalonsPlans = ["31/03/2025", "15/04/2025", "30/04/2025", "31/05/2025", "30/06/2025", "30/09/2025"];
