import type { OngletsViePrivee } from "@/types/vie-privee";

/** Onglets Analyses d’impact, Demandes, Violations, Sous-traitants et Consentements (démonstration). */
export const ongletsViePrivee: OngletsViePrivee = {
  analyses: [
    { ref: "AIPD-01", titre: "Banque mobile et biométrie faciale", criteres: "Données biométriques · grande échelle", risque: "modere", statut: "Validée", ton: "success", revue: "14/11/2025" },
    { ref: "AIPD-02", titre: "Scoring d’octroi de crédit", criteres: "Évaluation · décision automatisée", risque: "eleve", statut: "Revue DPO", ton: "warning", revue: "–" },
    { ref: "AIPD-03", titre: "Surveillance des transactions LCB-FT", criteres: "Surveillance systématique · grande échelle", risque: "modere", statut: "Validée", ton: "success", revue: "30/06/2025" },
    { ref: "AIPD-05", titre: "Vidéoprotection des agences et DAB", criteres: "Surveillance de lieux accessibles", risque: "faible", statut: "Validée", ton: "success", revue: "01/10/2025" },
    { ref: "AIPD-07", titre: "Géolocalisation des agents commerciaux", criteres: "Salariés · suivi de localisation", risque: "eleve", statut: "En cours", ton: "info", revue: "–" },
    { ref: "AIPD-08", titre: "Chatbot du service client", criteres: "Technologie innovante", risque: "modere", statut: "À valider", ton: "warning", revue: "–" },
  ],
  risquesAnalyse: {
    ref: "AIPD-02",
    risques: [
      { titre: "Refus de crédit sans intervention humaine", niveau: "eleve", mesure: "Revue humaine de tout refus, motif communiqué au client." },
      { titre: "Discrimination par variables indirectes", niveau: "modere", mesure: "Test de biais trimestriel sur l’âge et le genre." },
      { titre: "Conservation excessive des refus", niveau: "faible", mesure: "Purge cinq ans après la décision." },
    ],
  },
  demandes: [
    { ref: "EXD-2025-014", demandeur: "Client particulier", recueLe: "21/02/2025", droit: "Accès", identiteVerifiee: true, echeance: "23/03/2025", reste: "J-6", urgent: true, statut: "Réponse à valider", ton: "warning" },
    { ref: "EXD-2025-016", demandeur: "Salarié", recueLe: "10/03/2025", droit: "Rectification", identiteVerifiee: false, echeance: "09/04/2025", reste: "J-23", urgent: false, statut: "Reçue", ton: "muted" },
    { ref: "EXD-2025-015", demandeur: "Ancien prospect", recueLe: "05/03/2025", droit: "Opposition · effacement", identiteVerifiee: true, echeance: "04/04/2025", reste: "J-18", urgent: false, statut: "En traitement", ton: "info" },
    { ref: "EXD-2025-013", demandeur: "Client particulier", recueLe: "28/02/2025", droit: "Limitation", identiteVerifiee: true, echeance: "30/03/2025", reste: "J-13", urgent: false, statut: "En traitement", ton: "info" },
    { ref: "EXD-2025-012", demandeur: "Client particulier", recueLe: "26/02/2025", droit: "Accès", identiteVerifiee: true, echeance: "28/03/2025", reste: "J-11", urgent: false, statut: "En traitement", ton: "info" },
    { ref: "EXD-2025-011", demandeur: "Client entreprise", recueLe: "13/03/2025", droit: "Portabilité", identiteVerifiee: true, echeance: "12/04/2025", reste: "J-26", urgent: false, statut: "Extraction", ton: "info" },
    { ref: "EXD-2025-010", demandeur: "Ancien client", recueLe: "14/03/2025", droit: "Effacement", identiteVerifiee: true, echeance: "13/04/2025", reste: "J-27", urgent: false, statut: "Décision", ton: "muted" },
  ],
  etapesDemande: {
    ref: "EXD-2025-014",
    etapes: [
      { titre: "Reçue et enregistrée", detail: "21/02/2025 · courriel", etat: "fait" },
      { titre: "Identité vérifiée", detail: "22/02/2025 · pièce d’identité", etat: "fait" },
      { titre: "Données retrouvées", detail: "6 traitements · 1 240 champs", etat: "fait" },
      { titre: "Réponse à valider par le DPO", detail: "Copie prête, en attente", etat: "en-cours" },
      { titre: "Délivrée et close", detail: "Au plus tard le 23/03/2025", etat: "a-venir" },
    ],
  },
  chronologie: [
    { quand: "24/02 04:15", quoi: "Envoi erroné détecté par le SOC", alerte: true },
    { quand: "24/02 04:40", quoi: "Violation déclarée par le RSSI", alerte: true },
    { quand: "24/02 05:20", quoi: "Flux isolé, jetons révoqués", alerte: false },
    { quand: "24/02 09:40", quoi: "Analyse d’impact validée par le DPO", alerte: false },
    { quand: "27/02 04:15", quoi: "Échéance de notification (72 h)", alerte: false, avenir: true },
  ],
  violationsCloses: [
    { ref: "VIOL-2024-03", titre: "Perte d’un ordinateur portable chiffré", personnes: "0", notification: "Non requise : chiffrement intégral", closeLe: "12/11/2024" },
    { ref: "VIOL-2024-02", titre: "Accès indu à un dossier RH", personnes: "1", notification: "CDP, sous 48 h", closeLe: "03/07/2024" },
    { ref: "VIOL-2024-01", titre: "Hameçonnage d’un compte agence", personnes: "212", notification: "CDP et personnes, sous 60 h", closeLe: "18/03/2024" },
  ],
  sousTraitants: [
    { nom: "Finacle Cloud Services", role: "Hébergement du core banking", traitements: "Tenue de compte, paiements", contrat: "Signé · réserves", tonContrat: "warning", localisation: "Irlande", transfert: "Clauses types", tonTransfert: "success", tiers: "TIER-4092" },
    { nom: "Microsoft Azure", role: "Messagerie, bureautique", traitements: "Tous les salariés", contrat: "Signé", tonContrat: "success", localisation: "UE (Pays-Bas)", transfert: "Clauses types", tonTransfert: "success", tiers: "TIER-2210" },
    { nom: "Wave Mobile Money", role: "Paiement mobile", traitements: "Banque mobile", contrat: "À signer", tonContrat: "danger-soft", localisation: "Sénégal", transfert: "Sans objet", tonTransfert: "muted", tiers: "TIER-5120" },
    { nom: "Salesforce", role: "CRM", traitements: "Prospection, relation client", contrat: "Signé", tonContrat: "success", localisation: "États-Unis", transfert: "Avis CDP manquant", tonTransfert: "danger-soft", tiers: "TIER-3302" },
    { nom: "Atos Bull Afrique", role: "Infogérance", traitements: "Vidéoprotection, paie", contrat: "Signé", tonContrat: "success", localisation: "Sénégal · France", transfert: "Autorisation CDP", tonTransfert: "success", tiers: "TIER-3311" },
    { nom: "Sage Paie", role: "Paie", traitements: "Paie et carrières", contrat: "Signé", tonContrat: "success", localisation: "France", transfert: "Autorisation CDP", tonTransfert: "success", tiers: "TIER-1180" },
  ],
  consentements: [
    { finalite: "Prospection par SMS", taux: 62, detail: "48 210 clients · 29 890 accords" },
    { finalite: "Prospection par courriel", taux: 41, detail: "31 400 clients · 12 874 accords" },
    { finalite: "Biométrie faciale", taux: 88, detail: "18 920 utilisateurs de l’application" },
    { finalite: "Cookies de mesure (site)", taux: 34, detail: "30 derniers jours" },
  ],
  mentions: [
    { titre: "Politique de confidentialité", canal: "Site web, application", version: "v4", publieeLe: "12/03/2025", statut: "Publiée", ton: "success" },
    { titre: "Mention à l’ouverture de compte", canal: "Agences, formulaire papier", version: "v3", publieeLe: "05/01/2025", statut: "Publiée", ton: "success" },
    { titre: "Information des salariés", canal: "Intranet", version: "v2", publieeLe: "01/09/2024", statut: "À revoir", ton: "warning" },
    { titre: "Mention de vidéoprotection", canal: "Affichage en agence", version: "v1", publieeLe: "15/06/2024", statut: "Publiée", ton: "success" },
  ],
};
