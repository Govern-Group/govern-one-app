import type { OngletsRapports } from "@/types/rapports";

const HIST = (genere: string, ...suite: [string, string][]) => [{ quand: genere, quoi: "Généré à partir du modèle" }, ...suite.map(([quand, quoi]) => ({ quand, quoi }))];

/** Onglets Générés, À valider & signer, Envois planifiés et Journal des exports (démonstration). */
export const ongletsRapports: OngletsRapports = {
  dernierParModele: {
    "MOD-RACI": "31/12/2024",
    "MOD-RPR": "30/06/2024",
    "MOD-SGE": "15/01/2025",
    "MOD-RCK": "28/02/2025",
    "MOD-RAC": "06/03/2025",
  },
  generes: [
    { ref: "RPT-2025-021", titre: "Rapport annuel de conformité 2025", version: "v3", perimetre: "Groupe · 4 entités", periode: "Exercice 2025", auteur: "A. Okonkwo", genereLe: "13/03/2025", formats: "PDF · Word", statut: "À signer", ton: "warning", historique: HIST("13/03/2025", ["14/03/2025", "Revu par Mariama Ba"], ["17/03/2025", "Validé par le RCCI"]) },
    { ref: "RPT-2025-020", titre: "Risques & KRI majeurs · février", version: "v1", perimetre: "Groupe", periode: "Février 2025", auteur: "Envoi automatique", genereLe: "01/03/2025", formats: "PDF", statut: "En revue", ton: "info", historique: HIST("01/03/2025") },
    { ref: "RPT-2025-018", titre: "Synthèse trimestrielle au Comité d’audit", version: "v2", perimetre: "Filiale Sénégal", periode: "T4 2024", auteur: "Mariama Ba", genereLe: "15/01/2025", formats: "PDF scellé", statut: "Figé & signé", ton: "success", historique: HIST("10/01/2025", ["12/01/2025", "Erratum : ratio de liquidité corrigé (v2)"], ["15/01/2025", "Signé par la Direction générale, empreinte SHA-256 scellée"]) },
    { ref: "RPT-2025-017", titre: "Rapport périodique au régulateur", version: "v1", perimetre: "Filiale Cameroun", periode: "S2 2024", auteur: "A. Okonkwo", genereLe: "10/01/2025", formats: "XBRL · PDF", statut: "Figé & signé", ton: "success", historique: HIST("08/01/2025", ["10/01/2025", "Signé et transmis à la COBAC"]) },
    { ref: "RPT-2025-016", titre: "Anti-corruption & éthique 2024", version: "v1", perimetre: "Groupe", periode: "Exercice 2024", auteur: "Aminata Touré", genereLe: "08/01/2025", formats: "PDF", statut: "Diffusé", ton: "muted", historique: HIST("08/01/2025", ["09/01/2025", "Diffusé au Comité d’éthique"]) },
    { ref: "RPT-2025-015", titre: "Dossier de séance du Conseil", version: "v1", perimetre: "Holding", periode: "Séance du 15/03", auteur: "I. Faye", genereLe: "06/03/2025", formats: "PDF", statut: "Brouillon", ton: "muted", historique: HIST("06/03/2025") },
  ],
  aSigner: [
    { ref: "RPT-2025-021", titre: "Rapport annuel de conformité 2025", perimetre: "Groupe · 4 entités", statut: "À signer", ton: "warning", echeance: "31/03/2025", dans: "J-13", urgent: false, etapesFaites: 3, attendu: "Signataire : Direction générale", action: "Signer" },
    { ref: "RPT-2025-020", titre: "Risques & KRI majeurs · février", perimetre: "Groupe", statut: "En revue", ton: "info", echeance: "20/03/2025", dans: "J-2", urgent: true, etapesFaites: 2, attendu: "Validation attendue de vous (RCCI)", action: "Valider" },
  ],
  envois: [
    { id: "PLN-001", titre: "Flash hebdo Direction des risques", modele: "Risques & KRI majeurs", frequence: "Chaque lundi à 08:00", prochain: "24/03/2025", destinataires: "DG, CRO, RCCI", format: "PDF", actif: true },
    { id: "PLN-002", titre: "Dossier trimestriel du Comité d’audit", modele: "Synthèse d’audit", frequence: "15 jours avant chaque séance", prochain: "30/03/2025", destinataires: "Membres du Comité d’audit (4)", format: "PDF", actif: true },
    { id: "PLN-003", titre: "Transmission mensuelle CENTIF", modele: "Déclarations LCB-FT", frequence: "Le 1er du mois", prochain: "Suspendu", destinataires: "Pôle Sécurité financière", format: "XML", actif: false },
  ],
  journal: [
    { id: "J1", quand: "18/03 09:14", qui: "A. Okonkwo", objet: "Registre des risques", format: "Excel", classification: "Confidentiel", resultat: "Exporté", ton: "success" },
    { id: "J2", quand: "17/03 17:52", qui: "M. Koffi Touré", objet: "Signalements éthiques", format: "Excel", classification: "Ultra-sensible", resultat: "Refusé", ton: "danger-soft" },
    { id: "J3", quand: "17/03 11:03", qui: "Mariama Ba", objet: "RPT-2025-018 · Comité d’audit", format: "PDF", classification: "Confidentiel", resultat: "Exporté", ton: "success" },
    { id: "J4", quand: "17/03 08:00", qui: "Envoi planifié", objet: "Flash hebdo Direction des risques", format: "PDF", classification: "Interne", resultat: "Envoyé (3)", ton: "info" },
    { id: "J5", quand: "14/03 16:40", qui: "Fatou Diagne", objet: "Lot de preuves LCB-FT (48)", format: "ZIP signé", classification: "Confidentiel", resultat: "Exporté", ton: "success" },
    { id: "J6", quand: "13/03 10:22", qui: "Auditeur externe (PwC)", objet: "Plan de conformité", format: "PDF", classification: "Confidentiel", resultat: "Exporté", ton: "success" },
    { id: "J7", quand: "12/03 15:07", qui: "Ibrahima Faye", objet: "Dossier d’enquête SIG-2025-004", format: "PDF", classification: "Ultra-sensible", resultat: "Refusé", ton: "danger-soft" },
  ],
};
