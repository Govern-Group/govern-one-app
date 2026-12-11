import type { OngletsTiers } from "@/types/tiers";

/** Onglets Due diligences, Questionnaires, Contrats & SLA et Alertes (démonstration). */
export const ongletsTiers: OngletsTiers = {
  colonnes: [
    {
      titre: "Collecte des pièces",
      cartes: [
        { ref: "DD-2025-14", tiers: "Wave Mobile Money", type: "Initiale · PSEE", avancement: 35, qui: "F. Diagne", badge: "Initiale", ton: "info" },
        { ref: "DD-2025-12", tiers: "Atos Bull Afrique", type: "Annuelle", avancement: 60, qui: "K. Touré", badge: "Annuelle", ton: "muted" },
      ],
    },
    {
      titre: "Analyse",
      cartes: [
        { ref: "DD-2025-09", tiers: "Finacle Cloud Services", type: "Annuelle · PSEE", avancement: 90, qui: "A. Okonkwo", badge: "Réserves", ton: "warning" },
        { ref: "DD-2025-11", tiers: "Sagem Monétique", type: "Initiale", avancement: 80, qui: "K. Touré", badge: "Initiale", ton: "info" },
      ],
    },
    {
      titre: "Comité des risques",
      cartes: [{ ref: "DD-2025-07", tiers: "Orange Money Sénégal BPO", type: "Annuelle · PSEE", avancement: 100, qui: "Séance du 10/04", badge: "Bloquée", ton: "danger-soft" }],
    },
    {
      titre: "Décision",
      cartes: [{ ref: "DD-2025-05", tiers: "GIM-UEMOA Interbancaire", type: "Annuelle", avancement: 100, qui: "Agréé le 12/03", badge: "Approuvé", ton: "success" }],
    },
  ],
  questionnaires: [
    { id: "Q1", tiers: "Finacle Cloud Services", envoyeLe: "02/03/2025", destinataire: "contact conformité", modele: "Sécurité des SI · 64 questions", repondues: 64, total: 64, echeance: "20/03/2025", statut: "À analyser", ton: "warning" },
    { id: "Q2", tiers: "Wave Mobile Money", envoyeLe: "05/03/2025", destinataire: "DPO", modele: "LCB-FT & sanctions · 42 questions", repondues: 18, total: 42, echeance: "25/03/2025", statut: "En cours", ton: "info" },
    { id: "Q3", tiers: "Atos Bull Afrique", envoyeLe: "28/02/2025", destinataire: "direction", modele: "Résilience & PCA · 30 questions", repondues: 30, total: 30, echeance: "15/03/2025", statut: "À analyser", ton: "warning" },
    { id: "Q4", tiers: "Orange Money Sénégal BPO", envoyeLe: "10/02/2025", destinataire: "contact conformité", modele: "Anti-corruption · 25 questions", repondues: 0, total: 25, echeance: "10/03/2025", statut: "Sans réponse", ton: "danger-soft" },
    { id: "Q5", tiers: "Sagem Monétique", envoyeLe: "01/03/2025", destinataire: "RSSI", modele: "Sécurité des SI · 64 questions", repondues: 51, total: 64, echeance: "30/03/2025", statut: "En cours", ton: "info" },
    { id: "Q6", tiers: "GIM-UEMOA Interbancaire", envoyeLe: "15/01/2025", destinataire: "contact conformité", modele: "ESG & éthique · 20 questions", repondues: 20, total: 20, echeance: "15/02/2025", statut: "Analysé", ton: "success" },
  ],
  modelesQuestionnaire: [
    { icone: "security", titre: "Sécurité des SI", detail: "64 questions · ISO 27001, SOC 2" },
    { icone: "account_balance_wallet", titre: "LCB-FT & sanctions", detail: "42 questions · KYB, bénéficiaires effectifs" },
    { icone: "sync_problem", titre: "Résilience & PCA", detail: "30 questions · RTO, sauvegardes" },
    { icone: "handshake", titre: "Anti-corruption & ESG", detail: "45 questions · politiques, sanctions" },
  ],
  contrats: [
    { ref: "CTR-2022-094", tiers: "Finacle Cloud Services", echeance: "31/12/2025", echeanceProche: false, droitAudit: "Prévu", tonAudit: "success", reversibilite: "Préavis 6 mois", sla: "99,95 %", testPca: "14/11/2024", clauses: "Réserves DPA", tonClauses: "warning" },
    { ref: "CTR-2021-033", tiers: "Orange Money Sénégal BPO", echeance: "30/09/2025", echeanceProche: true, droitAudit: "Absent", tonAudit: "danger-soft", reversibilite: "Non prévue", sla: "99,5 %", testPca: "Jamais", clauses: "À renégocier", tonClauses: "danger-soft" },
    { ref: "CTR-2023-012", tiers: "Atos Bull Afrique", echeance: "31/03/2026", echeanceProche: false, droitAudit: "Prévu", tonAudit: "success", reversibilite: "Préavis 3 mois", sla: "99,9 %", testPca: "02/02/2025", clauses: "Conformes", tonClauses: "success" },
    { ref: "CTR-2020-007", tiers: "GIM-UEMOA Interbancaire", echeance: "31/12/2026", echeanceProche: false, droitAudit: "Prévu", tonAudit: "success", reversibilite: "Préavis 12 mois", sla: "99,99 %", testPca: "20/10/2024", clauses: "Conformes", tonClauses: "success" },
    { ref: "CTR-2024-041", tiers: "Microsoft Azure", echeance: "30/06/2025", echeanceProche: true, droitAudit: "Partiel", tonAudit: "warning", reversibilite: "Préavis 1 mois", sla: "99,9 %", testPca: "Rapport éditeur", clauses: "Conformes", tonClauses: "success" },
  ],
  alertes: [
    { id: "AL1", icone: "cloud_off", titre: "Indisponibilité de l’API passerelle (42 min)", type: "Incident SLA", ton: "danger-soft", detail: "Rapport post-incident reçu. Pénalités contractuelles applicables : seuil mensuel dépassé.", tiers: "Finacle Cloud Services", date: "12/03/2025", action: "Créer un incident" },
    { id: "AL2", icone: "gpp_maybe", titre: "Correspondance partielle sur une liste de sanctions", type: "Sanctions", ton: "danger-soft", detail: "Un administrateur du sous-traitant ultérieur correspond à 87 % à une entrée de liste. Vérification manuelle requise.", tiers: "Wave Mobile Money", date: "11/03/2025", action: "Vérifier" },
    { id: "AL3", icone: "corporate_fare", titre: "Restructuration de l’entité support", type: "Actionnariat", ton: "warning", detail: "Notification formelle de restructuration interne de l’entité de Dublin. Impact à évaluer sur le contrat.", tiers: "Finacle Cloud Services", date: "10/03/2025", action: "Réévaluer" },
    { id: "AL4", icone: "workspace_premium", titre: "Certificat ISO 27001 qui expire le 04/04", type: "Certification", ton: "warning", detail: "Demande de renouvellement envoyée le 05/03, sans réponse.", tiers: "Finacle Cloud Services", date: "05/03/2025", action: "Relancer" },
    { id: "AL5", icone: "event_busy", titre: "Revue annuelle échue depuis 16 jours", type: "Revue", ton: "warning", detail: "La due diligence annuelle est bloquée au comité des risques.", tiers: "Orange Money Sénégal BPO", date: "02/03/2025", action: "Ouvrir" },
  ],
  sources: [
    { libelle: "Listes de sanctions", detail: "ONU, UE, OFAC, gel des avoirs UEMOA · quotidien" },
    { libelle: "Registres du commerce", detail: "Changements d’actionnariat et de dirigeants · hebdomadaire" },
    { libelle: "Incidents déclarés", detail: "Rapports des tiers et supervision des SLA · en continu" },
    { libelle: "Certifications", detail: "ISO 27001, SOC 2, PCI DSS : dates d’expiration" },
  ],
};
