import type {
  Consommation,
  CoordonneesFacturation,
  EtatModule,
  Facture,
  LigneComparaison,
  ModuleOffre,
  MoyenPaiement,
  OffreCatalogue,
  OffreSouscrite,
} from "@/types/administration-offre";

/** Contrat Govern One du Groupe Atlantique (date de référence des données : mi-mars 2025). */
export const offreSouscrite: OffreSouscrite = {
  nom: "Govern One Enterprise",
  segment: "Groupe bancaire",
  niveau: "Enterprise",
  statut: "Actif",
  referenceContrat: "CTR-GA-2024-017",
  debut: "01/01/2024",
  fin: "31/12/2026",
  dureeMois: 36,
  moisEcoules: 14,
  dateReleve: "18/03/2025",
  prochaineEcheance: "01/07/2025",
  preavis: "90 jours avant l'échéance",
  dateLimitePreavis: "02/10/2026",
  reconduction: "Tacite reconduction par périodes de 12 mois",
  periodicite: "Trimestrielle, terme à échoir",
  tauxTva: 0.18,
  pariteEur: 655.957,
  lignes: [
    { libelle: "Socle Govern One Enterprise", detail: "150 sièges, 5 entités, 500 Go de preuves, 500 requêtes Govern AI / mois", montantHt: 79_200_000 },
    { libelle: "Sièges supplémentaires (+25)", detail: "Extension souscrite le 01/09/2024", montantHt: 9_600_000 },
    { libelle: "Pack LCB-FT UEMOA · multi-entités", detail: "Option : Sénégal & Côte d'Ivoire", montantHt: 9_600_000 },
  ],
  hebergement: "Zone UEMOA (Dakar Tier-III)",
  sla: "99,9 % · support 24/7",
  interlocuteur: { nom: "Claire Mensah", fonction: "Gestionnaire de compte Govern One", email: "c.mensah@govern-one.africa" },
};

/** Modules fonctionnels compris dans l'offre (routes existantes de l'espace organisation). */
export const modulesOffre: ModuleOffre[] = [
  { id: "plan", libelle: "Plan de conformité", icone: "checklist", href: "/plan-conformite", etat: "inclus", detail: "Obligations et échéancier consolidés" },
  { id: "gouvernance", libelle: "Gouvernance & PV", icone: "gavel", href: "/gouvernance/reunions", etat: "inclus", detail: "Instances, politiques, délégations" },
  { id: "risques", libelle: "Risques & cartographie", icone: "warning", href: "/risques", etat: "inclus", detail: "Registre, heatmap, plans d'action" },
  { id: "controle", libelle: "Contrôle interne", icone: "fact_check", href: "/controle-interne/tests", etat: "inclus", detail: "Matrice, campagnes de tests" },
  { id: "audits", libelle: "Audits & recommandations", icone: "policy", href: "/audits/missions", etat: "inclus", detail: "Missions, constats, suivi" },
  { id: "anti-corruption", libelle: "Anti-corruption", icone: "shield_person", href: "/anti-corruption/declarations", etat: "inclus", detail: "Déclarations, canal de signalement" },
  { id: "preuves", libelle: "Preuves & coffre WORM", icone: "inventory_2", href: "/preuves", etat: "inclus", detail: "Horodatage RFC 3161" },
  { id: "rapports", libelle: "Rapports réglementaires", icone: "summarize", href: "/rapports", etat: "inclus", detail: "BCEAO, COBAC, ACPR" },
  { id: "tiers", libelle: "Tiers & fournisseurs", icone: "handshake", href: "/tiers", etat: "inclus", detail: "Due diligence, questionnaires" },
  { id: "vie-privee", libelle: "Vie privée", icone: "privacy_tip", href: "/vie-privee", etat: "inclus", detail: "Registre des traitements CDP / RGPD" },
  { id: "govern-ai", libelle: "Govern AI", icone: "auto_awesome", href: "/govern-ai", etat: "inclus", detail: "Assistant réglementaire souverain" },
];

/** Situation contractuelle de chaque pack du catalogue (par identifiant de pack). */
export const situationPacks: Record<string, { etat: EtatModule; detail: string; prixAnnuelHt?: number }> = {
  "bceao-gouvernance": { etat: "inclus", detail: "Inclus dans le socle · 4 entités" },
  "cdp-rgpd": { etat: "inclus", detail: "Inclus dans le socle" },
  "lcb-ft-uemoa": { etat: "option", detail: "Option souscrite · Sénégal & Côte d'Ivoire", prixAnnuelHt: 9_600_000 },
  "dora-cyber": { etat: "essai", detail: "Bêta assistée gratuite jusqu'au 30/06/2025" },
  "cobac-controle-interne": { etat: "disponible", detail: "Recommandé pour la Filiale Cameroun", prixAnnuelHt: 7_200_000 },
  "gabac-lcb-ft-cemac": { etat: "disponible", detail: "Recommandé pour la Filiale Cameroun", prixAnnuelHt: 6_600_000 },
  "acpr-controle-interne": { etat: "disponible", detail: "Recommandé pour le Bureau Paris", prixAnnuelHt: 6_000_000 },
  "anti-corruption-sapin": { etat: "disponible", detail: "Disponible en option", prixAnnuelHt: 4_800_000 },
  "bale-icaap": { etat: "disponible", detail: "Offre régulée · sur devis" },
};

/** Quotas de l'offre ; la consommation des sièges, entités et requêtes Govern AI vient des modules concernés. */
export const quotas = {
  sieges: 175,
  entites: 5,
  /** Mêmes valeurs que l'espace preuves (64,2 Go / 500 Go). */
  stockage: { utilise: 64.2, quota: 500 },
};

export const consommationDetails: Record<Consommation["id"], string> = {
  sieges: "150 inclus + 25 supplémentaires",
  entites: "Holding et filiales régulées",
  stockage: "Coffre WORM, horodatage RFC 3161",
  "govern-ai": "Mois en cours, remise à zéro le 01/04",
};

export const offresCatalogue: OffreCatalogue[] = [
  { id: "startup", nom: "Startup Edition", cible: "Fintechs et startups", prix: "2 400 000 XOF / an" },
  { id: "business", nom: "Business", cible: "Établissement mono-entité", prix: "36 000 000 XOF / an" },
  { id: "enterprise", nom: "Enterprise", cible: "Groupe multi-entités", prix: "79 200 000 XOF / an", actuelle: true },
  { id: "souverain", nom: "Souverain", cible: "Hébergement dédié ou sur site", prix: "Sur devis" },
];

export const lignesComparaison: LigneComparaison[] = [
  { critere: "Sièges inclus", valeurs: ["10", "50", "150", "Illimités"] },
  { critere: "Entités juridiques", valeurs: ["1", "2", "5", "Illimitées"] },
  { critere: "Stockage de preuves WORM", valeurs: ["20 Go", "100 Go", "500 Go", "2 To"] },
  { critere: "Requêtes Govern AI / mois", valeurs: ["50", "150", "500", "2 000"] },
  { critere: "Packs réglementaires inclus", valeurs: ["1", "1", "2", "Tous"] },
  { critere: "Consolidation groupe multi-filiales", valeurs: [false, false, true, true] },
  { critere: "SSO SAML 2.0 & provisionnement SCIM", valeurs: [false, "SAML seul", true, true] },
  { critere: "Canal de signalement externe", valeurs: [true, true, true, true] },
  { critere: "Hébergement", valeurs: ["Cloud UEMOA mutualisé", "Cloud UEMOA mutualisé", "Zone UEMOA (Dakar Tier-III)", "Dédié ou sur site"] },
  { critere: "Disponibilité garantie (SLA)", valeurs: ["99,5 %", "99,5 %", "99,9 %", "99,95 %"] },
  { critere: "Support", valeurs: ["E-mail, jours ouvrés", "E-mail et téléphone", "24/7 + gestionnaire dédié", "24/7 + équipe dédiée"] },
];

const HOLDING = "Groupe Atlantique (Holding)";
const abonnement2024 = [
  { libelle: "Socle Govern One Enterprise · trimestre", quantite: 1, prixUnitaireHt: 19_800_000 },
  { libelle: "Pack LCB-FT UEMOA (Sénégal) · trimestre", quantite: 1, prixUnitaireHt: 2_100_000 },
];
const abonnement2025 = [
  { libelle: "Socle Govern One Enterprise · trimestre", quantite: 1, prixUnitaireHt: 19_800_000 },
  { libelle: "Sièges supplémentaires (+25) · trimestre", quantite: 1, prixUnitaireHt: 2_400_000 },
  { libelle: "Pack LCB-FT UEMOA multi-entités · trimestre", quantite: 1, prixUnitaireHt: 2_400_000 },
];

/** Historique de facturation, du plus récent au plus ancien. */
export const factures: Facture[] = [
  {
    numero: "FAC-2025-0096",
    type: "abonnement",
    objet: "Abonnement Enterprise · T2 2025",
    periode: "01/04/2025 – 30/06/2025",
    annee: 2025,
    emission: "17/03/2025",
    echeance: "16/04/2025",
    entite: HOLDING,
    statut: "en-attente",
    suivi: "Bon pour paiement transmis à la Direction Financière",
    lignes: abonnement2025,
  },
  {
    numero: "FAC-2025-0081",
    type: "prestation",
    objet: "Paramétrage Circulaire BCEAO n°04-2025",
    periode: "Mars 2025",
    annee: 2025,
    emission: "14/03/2025",
    echeance: "13/04/2025",
    entite: HOLDING,
    statut: "en-attente",
    suivi: "En cours de validation (BC-GA-2025-0142)",
    lignes: [{ libelle: "Accompagnement à la mise à jour du pack BCEAO (jours-homme)", quantite: 3, prixUnitaireHt: 1_200_000 }],
  },
  {
    numero: "FAC-2025-0058",
    type: "prestation",
    objet: "Formation des administrateurs · Douala",
    periode: "Janvier 2025",
    annee: 2025,
    emission: "20/01/2025",
    echeance: "19/02/2025",
    entite: "Filiale Cameroun",
    statut: "en-retard",
    suivi: "Relance n°2 envoyée le 10/03/2025",
    lignes: [{ libelle: "Formation sur site des administrateurs (jours)", quantite: 2, prixUnitaireHt: 1_400_000 }],
  },
  {
    numero: "FAC-2025-0021",
    type: "abonnement",
    objet: "Abonnement Enterprise · T1 2025",
    periode: "01/01/2025 – 31/03/2025",
    annee: 2025,
    emission: "02/01/2025",
    echeance: "01/02/2025",
    entite: HOLDING,
    statut: "payee",
    suivi: "Réglée le 30/01/2025 par virement",
    lignes: abonnement2025,
  },
  {
    numero: "FAC-2024-0468",
    type: "abonnement",
    objet: "Abonnement Enterprise · T4 2024",
    periode: "01/10/2024 – 31/12/2024",
    annee: 2024,
    emission: "01/10/2024",
    echeance: "31/10/2024",
    entite: HOLDING,
    statut: "payee",
    suivi: "Réglée le 28/10/2024 par virement",
    lignes: [...abonnement2024, { libelle: "Sièges supplémentaires (+25) · trimestre", quantite: 1, prixUnitaireHt: 2_400_000 }],
  },
  {
    numero: "FAC-2024-0398",
    type: "option",
    objet: "Sièges supplémentaires (+25) · prorata",
    periode: "01/09/2024 – 30/09/2024",
    annee: 2024,
    emission: "02/09/2024",
    echeance: "02/10/2024",
    entite: HOLDING,
    statut: "payee",
    suivi: "Réglée le 30/09/2024 par virement",
    lignes: [{ libelle: "Extension de 25 sièges (prorata 1 mois)", quantite: 1, prixUnitaireHt: 800_000 }],
  },
  {
    numero: "FAC-2024-0347",
    type: "abonnement",
    objet: "Abonnement Enterprise · T3 2024",
    periode: "01/07/2024 – 30/09/2024",
    annee: 2024,
    emission: "01/07/2024",
    echeance: "31/07/2024",
    entite: HOLDING,
    statut: "payee",
    suivi: "Réglée le 29/07/2024 par virement",
    lignes: abonnement2024,
  },
  {
    numero: "FAC-2024-0231",
    type: "abonnement",
    objet: "Abonnement Enterprise · T2 2024",
    periode: "01/04/2024 – 30/06/2024",
    annee: 2024,
    emission: "01/04/2024",
    echeance: "01/05/2024",
    entite: HOLDING,
    statut: "payee",
    suivi: "Réglée le 26/04/2024 par virement",
    lignes: abonnement2024,
  },
  {
    numero: "FAC-2024-0157",
    type: "prestation",
    objet: "Déploiement et intégration SSO / SCIM",
    periode: "Février 2024",
    annee: 2024,
    emission: "29/02/2024",
    echeance: "30/03/2024",
    entite: HOLDING,
    statut: "payee",
    suivi: "Réglée le 21/03/2024 par carte corporate",
    lignes: [
      { libelle: "Intégration Azure AD (SAML 2.0) et SCIM 2.0", quantite: 1, prixUnitaireHt: 3_000_000 },
      { libelle: "Reprise des habilitations et recette", quantite: 1, prixUnitaireHt: 1_500_000 },
    ],
  },
  {
    numero: "FAC-2024-0112",
    type: "abonnement",
    objet: "Abonnement Enterprise · T1 2024",
    periode: "01/01/2024 – 31/03/2024",
    annee: 2024,
    emission: "02/01/2024",
    echeance: "01/02/2024",
    entite: HOLDING,
    statut: "payee",
    suivi: "Réglée le 24/01/2024 par virement",
    lignes: abonnement2024,
  },
];

/** Moyens de paiement : valeurs fictives, toujours masquées. */
export const moyensPaiement: MoyenPaiement[] = [
  {
    id: "virement",
    type: "virement",
    libelle: "Virement bancaire (SICA-UEMOA)",
    icone: "account_balance",
    masque: "SN•• •••• •••• •••• 4471",
    detail: "Banque Atlantique Sénégal · paiement à 30 jours, référence de facture obligatoire",
    parDefaut: true,
  },
  {
    id: "carte",
    type: "carte",
    libelle: "Carte corporate Visa",
    icone: "credit_card",
    masque: "•••• •••• •••• 4417",
    detail: "Expire le 09/2027 · réservée aux prestations ponctuelles",
    parDefaut: false,
  },
];

export const coordonneesFacturation: CoordonneesFacturation = {
  raisonSociale: "Groupe Atlantique SA",
  entite: "Holding · siège de Dakar",
  adresse: "Avenue Léopold Sédar Senghor, Dakar-Plateau",
  ville: "Dakar",
  pays: "Sénégal",
  identifiantFiscal: "NINEA •••••••2G3",
  contact: "Direction Financière Groupe",
  email: "factures@groupe-atlantique.sn",
  bonCommande: "BC-GA-2025-0142",
  envoi: "E-mail et portail (PDF signé eIDAS)",
};
