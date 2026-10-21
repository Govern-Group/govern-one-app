import type { EspaceSession, IdentiteSession, ProfilComplement } from "@/types/profil";

/** Identifiant du collaborateur connecté (session simulée). */
export const utilisateurConnecteId = "u-okonkwo";

/** Compléments de profil des collaborateurs. */
export const complementsProfil: ProfilComplement[] = [
  {
    utilisateurId: "u-okonkwo",
    fonctionEntete: "Dir. Conformité & Risques",
    telephone: "+221 33 849 12 40",
    bureau: "Siège Dakar — Plateau, 4e étage",
    langue: "Français (Sénégal)",
    fuseau: "GMT (Dakar, UTC+0)",
    formatDate: "JJ/MM/AAAA",
    biographie:
      "Responsable de la Conformité et du Contrôle Interne (RCCI) du Groupe Atlantique. Pilote le dispositif de conformité prudentielle BCEAO, COBAC et ACPR des quatre entités du groupe.",
    certificat: {
      emetteur: "Autorité de certification UEMOA — eIDAS qualifié",
      niveau: "Signature électronique qualifiée (QES)",
      numeroSerie: "CERT-UEMOA-9942B",
      validite: "Valide jusqu'au 14/10/2026",
      usage: "Visa des rapports réglementaires, scellement des preuves, validation des clôtures d'actions",
    },
    notifications: [
      { id: "alertes-regulateur", libelle: "Alertes régulateurs", description: "Nouvelles circulaires BCEAO, COBAC, ACPR et recommandations GAFI", email: true, application: true, imposee: true },
      { id: "risques-critiques", libelle: "Dépassements d'appétence", description: "Risque résiduel au-delà du seuil fixé par le Conseil", email: true, application: true, imposee: true },
      { id: "actions-echeances", libelle: "Échéances de mes actions", description: "Rappels J-7, J-1 et retards", email: true, application: true },
      { id: "validations", libelle: "Demandes de validation", description: "Preuves et clôtures soumises à mon visa", email: false, application: true },
      { id: "audits", libelle: "Missions d'audit", description: "Nouveaux constats et recommandations", email: true, application: false },
      { id: "synthese", libelle: "Synthèse hebdomadaire", description: "Récapitulatif du cockpit chaque lundi à 08:00", email: true, application: false },
    ],
    delegations: [
      { id: "DEL-2025-04", beneficiaire: "M. Mamadou Diallo (LCB-FT)", perimetre: "Validation des déclarations de soupçon CENTIF", periode: "01/04/2025 → 15/04/2025", statut: "planifiee" },
      { id: "DEL-2025-02", beneficiaire: "Mme Mariama Ba (LCB-FT)", perimetre: "Visa des revues PEP — Filiale Sénégal", periode: "10/02/2025 → 21/02/2025", statut: "expiree" },
    ],
    activite: [
      { id: "a1", date: "Aujourd'hui, 08:42", libelle: "Visa apposé sur le test CTRL-TEST-042 (Suspens RTGS)", icone: "approval", href: "/controle-interne/tests" },
      { id: "a2", date: "Aujourd'hui, 08:31", libelle: "Connexion FIDO2 depuis MacBook Pro (Dakar)", icone: "key" },
      { id: "a3", date: "Hier, 18:05", libelle: "Commentaire sur l'action ACT-CYBER-101 (sauvegarde Air-Gap)", icone: "chat", href: "/actions" },
      { id: "a4", date: "Hier, 16:20", libelle: "Réévaluation du risque R-052 demandée", icone: "crisis_alert", href: "/risques/R-052" },
      { id: "a5", date: "17/03/2025", libelle: "Export scellé du rapport annuel de conformité (projet v3)", icone: "picture_as_pdf", href: "/rapports" },
    ],
    indicateurs: { actionsOuvertes: 14, validationsEnAttente: 5, preuvesDeposees: 37, tauxCloture: 82 },
  },
];

/** Comptes connectés des espaces Startup Edition et partenaire. */
export const sessionsEspaces: Record<EspaceSession, IdentiteSession> = {
  startup: {
    prenom: "Sarah",
    nom: "Diallo",
    initiales: "SD",
    fonction: "Co-fondatrice & CEO",
    email: "sarah.diallo@paywave.africa",
    role: "Fondatrice",
    entite: "PayWave Africa SAS",
  },
  partenaire: {
    prenom: "Mamadou",
    nom: "Ndiaye",
    initiales: "MN",
    fonction: "Head of Incubation",
    email: "mamadou.ndiaye@orangefab.sn",
    role: "Partner Plus",
    entite: "Orange Fab Sénégal",
  },
};
