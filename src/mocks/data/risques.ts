import type { FilialeId, NiveauRisque } from "@/types/commun";
import type {
  Cartographie,
  CategorieRisque,
  CategorieRisqueId,
  Cotation,
  EntiteFiltre,
  FicheRisque,
  OngletRisques,
  ProprietaireRisque,
  Risque,
  SyntheseRegistre,
  TendanceRisque,
  TonPlan,
} from "@/types/risques";

/* ------------------------------------------------------------------ */
/* Référentiels                                                        */
/* ------------------------------------------------------------------ */

/** Niveau d'un score sur 25 selon la grille du registre (Critique > 16, Élevé 10–16, Modéré 5–9, Faible 1–4). */
function niveau(score: number): NiveauRisque {
  if (score >= 17) return "critique";
  if (score >= 10) return "eleve";
  if (score >= 5) return "modere";
  return "faible";
}

function cotation(probabilite: number, impact: number, score = probabilite * impact): Cotation {
  return { probabilite, impact, score, niveau: niveau(score) };
}

export const categoriesRisques: CategorieRisque[] = [
  { id: "op", libelle: "Opérationnel" },
  { id: "jur", libelle: "Juridique & Réglementaire" },
  { id: "cyber", libelle: "Cyber & Données" },
  { id: "credit", libelle: "Crédit & Contrepartie" },
  { id: "gouv", libelle: "Gouvernance" },
  { id: "aml", libelle: "Blanchiment / LCB-FT" },
];

/** Libellé court de catégorie affiché dans le registre. */
const CATEGORIE_COURTE: Record<CategorieRisqueId, string> = {
  op: "Opérationnel",
  jur: "Juridique & Réglo.",
  cyber: "Cyber & Données",
  credit: "Crédit & Contrepartie",
  gouv: "Gouvernance",
  aml: "Blanchiment / LCB-FT",
};

/** Propriétaires de risques (collaborateurs de src/mocks/data/organisation.ts). */
export const proprietairesRisques: ProprietaireRisque[] = [
  { utilisateurId: "u-okonkwo", initiales: "AO", nom: "Adesuwa Okonkwo", fonction: "RCCI • Dir. Conformité", libelleFiltre: "Adesuwa Okonkwo (RCCI)", role: "RCCI" },
  { utilisateurId: "u-toure", initiales: "KT", nom: "M. Koffi Touré", fonction: "CISO • Sécurité SI", libelleFiltre: "M. Koffi Touré (CISO)", role: "CISO" },
  { utilisateurId: "u-ba", initiales: "MB", nom: "Mariama Ba", fonction: "Resp. Pôle LCB-FT", libelleFiltre: "Mariama Ba (LCB-FT)", role: "LCB-FT" },
  { utilisateurId: "u-ndiaye", initiales: "BN", nom: "Babacar Ndiaye", fonction: "Directeur SI & Télécoms", libelleFiltre: "Babacar Ndiaye (DSI)", role: "DSI" },
  { utilisateurId: "u-kone", initiales: "MK", nom: "Moussa Koné", fonction: "Dir. Risques de Crédit", libelleFiltre: "Moussa Koné (Crédit)", role: "Crédit" },
];

/** Entités proposées dans le filtre du registre. */
export const entitesFiltre: EntiteFiltre[] = [
  { id: "senegal", libelle: "Filiale Sénégal (Dakar)" },
  { id: "cote-ivoire", libelle: "Filiale Côte d'Ivoire (Abidjan)" },
  { id: "cameroun", libelle: "Filiale Cameroun (Douala)" },
  { id: "paris", libelle: "Bureau Paris (Représentation)" },
  { id: "groupe", libelle: "Groupe Atlantique (Consolidé)" },
];

export const ongletsRisques: OngletRisques[] = [
  { id: "registre", libelle: "Registre", icone: "list_alt", href: "/risques", compteur: 142 },
  { id: "cartographie", libelle: "Cartographie", icone: "grid_view", href: "/risques/cartographie" },
  { id: "kri", libelle: "Indicateurs KRI", icone: "monitoring", href: "/risques/kri", compteur: 28 },
  { id: "incidents", libelle: "Incidents & Pertes", icone: "report", href: "/risques/incidents", compteur: 14 },
  { id: "plans", libelle: "Plans de traitement", icone: "assignment", href: "/risques/plans", compteur: 37 },
  { id: "campagnes", libelle: "Campagnes de revue", icone: "event_repeat", href: "/risques/campagnes" },
  { id: "methode", libelle: "Méthode d’évaluation", icone: "tune", href: "/risques/methode" },
  { id: "scenarios", libelle: "Scénarios", icone: "science", href: "/risques/scenarios" },
];

/* ------------------------------------------------------------------ */
/* Risques clés (maquettes)                                            */
/* ------------------------------------------------------------------ */

const risquesCles: Risque[] = [
  {
    id: "R-014",
    libelle: "Entrave à l'indépendance de la fonction RCCI ou conflit de gouvernance",
    description: "Pressions hiérarchiques potentielles limitant la transmission des rapports prudentiels au Comité d'Audit.",
    categorie: "gouv",
    categorieLibelle: "Gouvernance",
    proprietaireId: "u-okonkwo",
    entites: ["senegal", "cote-ivoire", "cameroun", "paris"],
    inherent: cotation(4, 4),
    residuel: cotation(2, 4),
    tendance: "stable",
    controles: 2,
    controlesEfficaces: 2,
    plan: { libelle: "Plan conforme (100%)", ton: "conforme" },
    risqueCle: true,
    derniereRevue: "05/03/2025",
    prochaineRevue: "30/06/2025",
    kri: { libelle: "Rapports RCCI transmis", detail: "100 % dans les délais", alerte: false },
    attenuation: { libelle: "Charte RCCI révisée", urgent: false },
  },
  {
    id: "R-038",
    libelle: "Non-conformité aux exigences de circularité BCEAO et pénalités de commission",
    description: "Risque de sanctions financières ou de blâme lors du contrôle annuel sur pièces par la Commission Bancaire.",
    categorie: "jur",
    categorieLibelle: "Juridique & Réglo.",
    proprietaireId: "u-okonkwo",
    entites: ["senegal", "cote-ivoire"],
    inherent: cotation(4, 5),
    residuel: cotation(1, 4),
    tendance: "baisse",
    controles: 4,
    controlesEfficaces: 4,
    plan: { libelle: "Sous contrôle (0 requis)", ton: "neutre" },
    risqueCle: true,
    derniereRevue: "28/02/2025",
    prochaineRevue: "31/05/2025",
    kri: { libelle: "Reportings hors délai", detail: "0 sur le trimestre", alerte: false },
    attenuation: { libelle: "Veille réglementaire", urgent: false },
  },
  {
    id: "R-052",
    libelle: "Attaque par ransomware ciblant le core banking ou fuite massive de données clients",
    description: "Vérification de la résilience opérationnelle et des sauvegardes immuables hors-ligne exigées par l'annexe Cyber BCEAO.",
    categorie: "cyber",
    categorieLibelle: "Cyber & Données",
    proprietaireId: "u-toure",
    entites: ["senegal", "cote-ivoire", "cameroun"],
    inherent: cotation(5, 5),
    // Score résiduel normalisé (probabilité 3/5 × impact 6 normalisé) positionné en P4 × I5 sur la cartographie.
    residuel: cotation(4, 5, 18),
    tendance: "hausse",
    controles: 5,
    controlesEfficaces: 3,
    plan: { libelle: "Plan d'urgence (3 act.)", ton: "alerte" },
    depassementAppetence: true,
    risqueCle: true,
    derniereRevue: "12/03/2025",
    prochaineRevue: "30/04/2025",
    kri: { libelle: "Alerte Intrusion", detail: "Seuil critique dépassé (J-2)", alerte: true },
    attenuation: { libelle: "Action urgente J+7 (EDR)", urgent: true },
  },
  {
    id: "R-087",
    libelle: "Défaut de vigilance LCB-FT sur les bénéficiaires effectifs des personnes exposées (PEP)",
    description: "Imprécision dans la chaîne de détention capitalistique entraînant un risque de blanchiment transfrontalier.",
    categorie: "aml",
    categorieLibelle: "Blanchiment / LCB-FT",
    proprietaireId: "u-ba",
    entites: ["senegal", "cote-ivoire", "cameroun"],
    inherent: cotation(4, 5),
    residuel: cotation(3, 4),
    tendance: "baisse",
    controles: 3,
    controlesEfficaces: 2,
    plan: { libelle: "En cours (65%)", ton: "conforme" },
    risqueCle: true,
    derniereRevue: "10/03/2025",
    prochaineRevue: "30/06/2025",
    kri: { libelle: "PPE Non Scannées : 1.2%", detail: "Seuil tolérance 0.5%", alerte: false },
    attenuation: { libelle: "Renforcement filtrage", urgent: false },
  },
  {
    id: "R-104",
    libelle: "Défaillance opérationnelle d'un prestataire informatique critique hébergeant le SI distant",
    description: "Non-respect des SLA contractuels et carence dans les plans de reprise d'activité (PRA/PCA mutualisés).",
    categorie: "op",
    categorieLibelle: "Opérationnel / Tiers",
    proprietaireId: "u-ndiaye",
    entites: ["senegal", "cote-ivoire", "cameroun"],
    inherent: cotation(3, 5),
    residuel: cotation(2, 5),
    tendance: "stable",
    controles: 2,
    controlesEfficaces: 1,
    plan: { libelle: "En retard (J+12)", ton: "alerte" },
    risqueCle: true,
    derniereRevue: "18/02/2025",
    prochaineRevue: "31/05/2025",
    kri: { libelle: "Disponibilité SLA prestataire", detail: "98,1 % (cible 99,5 %)", alerte: true },
    attenuation: { libelle: "Clause de réversibilité", urgent: false },
  },
  {
    id: "R-119",
    libelle: "Non-respect des limites prudentielles de concentration des grands risques de crédit",
    description: "Exposition supérieure à 25% des fonds propres nets sur un groupe de clients liés en zone agro-industrielle.",
    categorie: "credit",
    categorieLibelle: "Crédit & Contrepartie",
    proprietaireId: "u-kone",
    entites: ["senegal", "cote-ivoire"],
    inherent: cotation(4, 4),
    residuel: cotation(2, 3),
    tendance: "baisse",
    controles: 3,
    controlesEfficaces: 3,
    plan: { libelle: "Plan conforme (90%)", ton: "conforme" },
    risqueCle: true,
    derniereRevue: "07/03/2025",
    prochaineRevue: "30/06/2025",
    kri: { libelle: "Ratio grands risques", detail: "21,4 % des FPN (limite 25 %)", alerte: false },
    attenuation: { libelle: "Syndication des encours", urgent: false },
  },
  {
    id: "R-134",
    libelle: "Perte de clé privée et altération des certificats d'horodatage eIDAS pour la signature dématérialisée des contrats clients",
    description: "Risque orphelin : aucun contrôle compensatoire sur les HSM et la PKI de signature électronique.",
    categorie: "cyber",
    categorieLibelle: "Cyber & Données",
    proprietaireId: "u-toure",
    entites: ["senegal", "paris"],
    inherent: cotation(4, 5),
    residuel: cotation(4, 5),
    tendance: "hausse",
    controles: 0,
    controlesEfficaces: 0,
    plan: { libelle: "Plan à définir (orphelin)", ton: "alerte" },
    depassementAppetence: true,
    risqueCle: true,
    derniereRevue: "20/03/2025",
    prochaineRevue: "15/04/2025",
    kri: { libelle: "Certificats non supervisés", detail: "Aucun contrôle associé", alerte: true },
    attenuation: { libelle: "Affecter CTRL-SEC-29", urgent: true },
  },
];

/* ------------------------------------------------------------------ */
/* Portefeuille complet (142 risques)                                  */
/* ------------------------------------------------------------------ */

type Modele = [libelle: string, description: string];

const MODELES: Record<CategorieRisqueId, Modele[]> = {
  jur: [
    ["Retard de transmission des états réglementaires périodiques à la BCEAO", "Production manuelle des reportings prudentiels exposant à des pénalités de retard."],
    ["Non-conformité des conditions générales de banque aux règles de transparence tarifaire", "Écarts entre la grille tarifaire publiée et les frais effectivement prélevés."],
    ["Litige contractuel majeur avec un client entreprise sur une garantie à première demande", "Contentieux en cours devant le tribunal de commerce de Dakar."],
    ["Défaut d'agrément préalable pour le lancement d'un nouveau produit d'épargne", "Mise sur le marché sans visa préalable de la Commission Bancaire."],
    ["Non-respect des règles de protection des données personnelles (loi CDP Sénégal)", "Traitements non déclarés auprès de la Commission de protection des données."],
    ["Mauvaise application du règlement sur les relations financières extérieures", "Opérations de change non documentées au regard de la réglementation UEMOA."],
    ["Défaillance du dispositif de réclamations clients et de médiation bancaire", "Délais de traitement supérieurs aux 30 jours exigés par l'instruction BCEAO."],
    ["Non-conformité du dispositif de contrôle interne aux exigences COBAC R-2016/04", "Écarts relevés lors de la dernière mission d'inspection en Filiale Cameroun."],
    ["Évolution défavorable de la fiscalité des produits financiers en zone UEMOA", "Impact non anticipé de la loi de finances sur la rentabilité des placements."],
    ["Non-respect des obligations de publication des comptes annuels certifiés", "Retard de certification par les commissaires aux comptes."],
    ["Défaut de conformité des contrats de crédit à la consommation", "Mentions obligatoires manquantes sur le TEG et les frais annexes."],
    ["Sanction pour manquement aux règles de commercialisation à distance", "Souscriptions en ligne sans recueil formalisé du consentement."],
    ["Non-respect des exigences ACPR applicables au Bureau de représentation de Paris", "Activités de démarchage dépassant le périmètre d'une représentation."],
    ["Absence de mise à jour du registre des mandataires sociaux et des pouvoirs", "Délégations de signature obsolètes sur les engagements hors bilan."],
    ["Recours collectif lié à des frais de tenue de compte jugés abusifs", "Contestation d'associations de consommateurs à Abidjan."],
    ["Non-conformité des conventions de compte aux règles sur les comptes dormants", "Absence de procédure de transfert des avoirs en déshérence."],
    ["Défaut de déclaration des incidents de paiement à la Centrale des incidents", "Déclarations tardives des chèques impayés à la BCEAO."],
  ],
  op: [
    ["Fraude interne sur les opérations de caisse en agence", "Manipulation des arrêtés de caisse et absence de double contrôle en fin de journée."],
    ["Erreurs de saisie sur les virements SWIFT de montant élevé", "Absence de contrôle à quatre yeux sur les ordres manuels supérieurs à 50 M FCFA."],
    ["Indisponibilité prolongée du réseau d'agences suite à une coupure électrique", "Autonomie insuffisante des groupes électrogènes sur les sites secondaires."],
    ["Fraude externe par usurpation d'identité à l'ouverture de compte", "Faux documents d'identité non détectés par les chargés de clientèle."],
    ["Défaillance du processus de rapprochement des comptes de correspondants", "Suspens non apurés au-delà de 30 jours sur les comptes nostro."],
    ["Perte ou altération des dossiers physiques de crédit archivés", "Conditions de conservation non conformes dans le centre d'archives de Rufisque."],
    ["Rupture d'approvisionnement en numéraire des guichets automatiques", "Planification insuffisante des tournées de convoyage de fonds."],
    ["Erreur de calcul des intérêts et commissions dans le système central", "Paramétrage incorrect des barèmes après la migration de version."],
    ["Fraude sur les moyens de paiement monétiques (skimming, cartes clonées)", "Recrudescence des fraudes sur les GAB des zones touristiques."],
    ["Défaillance du transporteur de fonds lors des opérations de convoyage", "Dépendance à un prestataire unique sans plan de substitution."],
    ["Non-respect des délais de traitement des oppositions sur chèques", "Traitement manuel des oppositions reçues par les agences."],
    ["Défaut de continuité d'activité du centre d'appels clients", "Absence de site de repli pour la plateforme téléphonique."],
    ["Mauvaise exécution des ordres de bourse transmis à la BRVM", "Erreurs de transmission par la société de gestion partenaire."],
    ["Détournement de fonds par un agent de banque mobile partenaire", "Faiblesse du suivi des soldes de float des agents du réseau Mobile Money."],
    ["Dysfonctionnement de la chaîne de compensation des chèques UEMOA", "Rejets techniques répétés sur le système SICA-UEMOA."],
    ["Perte de compétences clés lors du départ de collaborateurs experts", "Absence de plan de succession sur les fonctions de trésorerie."],
    ["Erreur dans la valorisation des garanties hypothécaires", "Expertises immobilières non actualisées depuis plus de trois ans."],
    ["Accident du travail ou atteinte à la sécurité physique en agence", "Exposition au risque de braquage dans les agences périurbaines."],
    ["Défaillance du processus de clôture comptable mensuelle", "Écritures manuelles de régularisation non justifiées."],
    ["Non-maîtrise des comptes d'attente et des suspens comptables", "Accumulation de suspens sur le compte d'attente agence Dakar Plateau."],
    ["Fraude documentaire sur les opérations de crédit documentaire import", "Connaissements falsifiés présentés à l'appui des remises."],
    ["Erreur de paramétrage des plafonds de paiement des cartes bancaires", "Plafonds incohérents après la refonte de la gamme de cartes."],
    ["Défaillance de l'externalisation de l'éditique et de l'envoi des relevés", "Retards d'envoi des relevés de compte trimestriels."],
    ["Retard dans le traitement des successions et des comptes de défunts", "Délais excessifs de déblocage des avoirs aux ayants droit."],
    ["Mauvaise gestion des clés et combinaisons des coffres-forts d'agence", "Détention simultanée des deux clés par un même agent."],
    ["Erreur d'exécution des virements de salaires des grands comptes", "Fichiers de masse intégrés sans contrôle de cohérence préalable."],
    ["Défaillance du prestataire de maintenance des GAB", "Taux de disponibilité des automates inférieur à l'engagement contractuel."],
    ["Défaut de conservation des enregistrements des salles de marché", "Archivage incomplet des conversations des opérateurs de trésorerie."],
    ["Dépendance excessive à des tableurs non maîtrisés (EUC) pour le reporting", "Calculs prudentiels réalisés sur des fichiers non sécurisés."],
    ["Fraude au président par ingénierie sociale sur les virements urgents", "Tentatives répétées ciblant les assistantes de direction."],
    ["Retard de mise en œuvre des recommandations de l'audit interne", "Recommandations prioritaires échues non clôturées."],
    ["Non-maîtrise des habilitations sur les applications métiers", "Comptes actifs d'anciens collaborateurs dans le système central."],
    ["Interruption de service du prestataire de messagerie SWIFT (service bureau)", "Absence de connexion de secours au réseau SWIFT."],
    ["Erreur de comptabilisation des opérations en devises", "Cours de conversion non mis à jour quotidiennement."],
    ["Défaillance du processus d'escompte des effets de commerce", "Effets escomptés sans vérification de la solvabilité du tiré."],
    ["Retard dans le déploiement du nouveau système de gestion des garanties", "Glissement du projet de 6 mois par rapport au planning initial."],
    ["Mauvaise qualité des données clients dans le référentiel tiers", "Doublons et adresses incomplètes affectant les reportings."],
    ["Atteinte à l'image suite à une campagne négative sur les réseaux sociaux", "Réclamations clients relayées sans réponse coordonnée."],
    ["Défaillance du plan de reprise après sinistre du site central de Dakar", "Dernier test de bascule complet datant de plus de 18 mois."],
    ["Non-maîtrise des projets de transformation digitale", "Dérives budgétaires et dépendance aux intégrateurs externes."],
    ["Retard de traitement des dossiers de crédit en agence", "Délais moyens d'instruction supérieurs à 21 jours."],
  ],
  credit: [
    ["Dégradation de la qualité du portefeuille de crédits aux PME", "Hausse du taux de créances en souffrance au-delà de 9 %."],
    ["Concentration sectorielle excessive sur le BTP et les travaux publics", "Dépendance aux paiements de l'État et aux arriérés intérieurs."],
    ["Défaut d'un grand emprunteur du secteur de l'énergie", "Fragilité financière d'une contrepartie représentant 12 % des fonds propres."],
    ["Insuffisance de provisionnement des créances douteuses", "Écart entre les provisions comptables et les pertes attendues."],
    ["Risque de contrepartie sur les opérations interbancaires", "Exposition non garantie sur des banques de la sous-région."],
    ["Mauvaise appréciation de la capacité de remboursement des particuliers", "Taux d'endettement des emprunteurs non vérifié sur pièces."],
    ["Défaut de suivi des clauses contractuelles (covenants) des crédits corporate", "Ratios financiers des emprunteurs non suivis annuellement."],
    ["Risque de change sur les crédits libellés en devises", "Emprunteurs sans revenus en devises exposés à la dépréciation."],
    ["Défaillance de recouvrement des créances contentieuses", "Taux de recouvrement amiable inférieur aux objectifs."],
    ["Risque pays sur les expositions transfrontalières CEMAC", "Contraintes de transfert de devises en zone CEMAC."],
    ["Non-respect de la norme de division des risques sur les apparentés", "Encours sur dirigeants et actionnaires proches de la limite de 20 %."],
    ["Dégradation du portefeuille de microfinance des agents partenaires", "Hausse des impayés sur les microcrédits distribués par mobile."],
    ["Insuffisance des garanties sur les crédits de campagne agricole", "Garanties sur stocks difficilement réalisables."],
    ["Restructurations successives masquant des créances en difficulté", "Crédits restructurés plus de deux fois sans déclassement."],
    ["Risque de règlement-livraison sur les titres publics UEMOA", "Décalages de règlement sur le marché des titres publics."],
    ["Concentration du portefeuille sur les fonctionnaires (crédits salariés)", "Dépendance aux retards de paiement des salaires publics."],
    ["Défaut de mise à jour des notations internes des contreparties", "Notations non revues depuis plus de 12 mois."],
    ["Risque de contrepartie sur les engagements par signature (cautions)", "Appels en garantie sur des marchés publics non exécutés."],
    ["Non-conformité au dispositif de classement des créances (BCEAO 2016)", "Créances non déclassées malgré des impayés supérieurs à 90 jours."],
    ["Exposition excessive au secteur du négoce de matières premières", "Volatilité des cours du cacao et du coton."],
    ["Fraude au crédit par surévaluation des garanties immobilières", "Collusion entre emprunteurs et experts immobiliers."],
    ["Risque de crédit sur les découverts non autorisés", "Dépassements récurrents sans revue des autorisations."],
    ["Dégradation du portefeuille de crédits immobiliers aux particuliers", "Hausse des impayés sur les prêts habitat à taux variable."],
    ["Insuffisance des fonds propres au regard des exigences Bâle II/III UEMOA", "Ratio de solvabilité proche du minimum réglementaire."],
    ["Risque de taux d'intérêt global sur le portefeuille bancaire", "Décalage de maturité entre emplois longs et ressources courtes."],
    ["Risque de liquidité en cas de retrait massif de dépôts", "Concentration des dépôts sur quelques grands déposants."],
    ["Défaut de suivi des engagements hors bilan des filiales", "Consolidation tardive des engagements de la Filiale Cameroun."],
    ["Risque de crédit sur les avances aux entreprises publiques", "Arriérés de paiement des sociétés d'État."],
    ["Mauvaise tarification du risque de crédit (marges insuffisantes)", "Marges ne couvrant pas le coût du risque attendu."],
    ["Risque de contrepartie sur les opérations de pension livrée", "Décote insuffisante sur les titres reçus en garantie."],
  ],
  cyber: [
    ["Hameçonnage ciblé (phishing) des collaborateurs et compromission de comptes", "Taux de clic de 14 % lors de la dernière campagne de sensibilisation."],
    ["Intrusion sur les applications de banque en ligne exposées sur Internet", "Vulnérabilités applicatives non corrigées sur le portail clients."],
    ["Fuite de données clients par un collaborateur ou un prestataire", "Absence de solution de prévention des fuites de données (DLP)."],
    ["Obsolescence des systèmes d'exploitation des postes de travail", "Postes sous systèmes non maintenus dans les agences."],
    ["Compromission des comptes à privilèges des administrateurs SI", "Absence de bastion d'administration et de coffre-fort de mots de passe."],
    ["Attaque par déni de service sur les canaux digitaux", "Protection anti-DDoS limitée sur l'application mobile."],
    ["Fraude sur l'application mobile banking par prise de contrôle de compte", "Authentification forte non généralisée sur les virements."],
    ["Défaut de cloisonnement réseau entre agences et site central", "Réseau plat permettant une propagation latérale."],
    ["Vulnérabilités non corrigées sur les serveurs exposés", "Délai moyen de correction des failles critiques de 45 jours."],
    ["Perte de données suite à une défaillance des sauvegardes", "Tests de restauration non réalisés sur les bases secondaires."],
    ["Compromission de l'environnement SWIFT (Customer Security Programme)", "Écarts résiduels au référentiel SWIFT CSP."],
    ["Shadow IT et usage non maîtrisé de services cloud", "Partage de documents sensibles sur des messageries personnelles."],
    ["Absence de supervision de sécurité 24/7 sur les filiales", "Couverture SOC limitée aux heures ouvrées en Filiale Cameroun."],
    ["Compromission de la chaîne d'approvisionnement logicielle", "Mises à jour d'éditeurs déployées sans contrôle d'intégrité."],
    ["Fuite de données via les environnements de recette", "Données de production non anonymisées en environnement de test."],
    ["Défaillance de la gestion des identités et des accès (IAM)", "Revue annuelle des habilitations non exhaustive."],
    ["Compromission des terminaux de paiement électronique (TPE)", "Parc de TPE commerçants non mis à jour."],
    ["Non-conformité au référentiel PCI DSS pour les données de cartes", "Stockage de numéros de cartes en clair dans des journaux applicatifs."],
    ["Attaque sur les interfaces API ouvertes aux fintechs partenaires", "Absence de passerelle API avec limitation de débit."],
    ["Défaut de chiffrement des postes nomades et supports amovibles", "Ordinateurs portables des commerciaux non chiffrés."],
    ["Compromission de la messagerie d'entreprise", "Règles de transfert automatique non surveillées."],
    ["Insuffisance des compétences internes en cybersécurité", "Équipe sécurité réduite à trois personnes pour le Groupe."],
    ["Indisponibilité du système d'information central (core banking)", "Point unique de défaillance sur le cluster de base de données."],
    ["Attaque par rançongiciel sur les filiales via le VPN prestataires", "Accès distants prestataires sans authentification multifacteur."],
    ["Non-détection d'incidents de sécurité faute de journalisation", "Journaux applicatifs non centralisés dans le SIEM."],
    ["Défaut de sécurité des sites web institutionnels des filiales", "CMS non maintenus sur les sites vitrines."],
  ],
  gouv: [
    ["Insuffisance de la supervision des filiales par l'organe délibérant", "Comités spécialisés des filiales tenus de manière irrégulière."],
    ["Conflits d'intérêts non déclarés au sein des organes de direction", "Registre des déclarations d'intérêts incomplet."],
    ["Défaut d'adéquation des compétences des administrateurs", "Absence d'évaluation formelle du Conseil d'Administration."],
    ["Dérive de la culture du risque et de la conformité", "Résultats de l'enquête de culture risque en baisse."],
    ["Non-respect de la politique de rémunération des preneurs de risques", "Rémunérations variables sans critères de risque."],
    ["Défaut de mise à jour du cadre d'appétence au risque", "Indicateurs d'appétence non révisés depuis 2023."],
    ["Faiblesse de la fonction d'audit interne dans les filiales", "Couverture du plan d'audit inférieure à 70 %."],
    ["Dépendance à une personne clé dans la gouvernance du Groupe", "Concentration des pouvoirs de décision sur la Direction générale."],
  ],
  aml: [
    ["Défaillance du filtrage des listes de sanctions internationales", "Paramétrage du moteur de filtrage générant des faux négatifs."],
    ["Insuffisance des déclarations de soupçon transmises à la CENTIF", "Délais d'analyse des alertes supérieurs à 30 jours."],
    ["Mise à jour tardive des dossiers de connaissance client (KYC)", "Dossiers KYC des clients à risque élevé non revus annuellement."],
    ["Utilisation des comptes de passage pour des opérations de blanchiment", "Mouvements atypiques sur des comptes de non-résidents."],
    ["Défaut de vigilance sur les transferts d'argent rapides (Western Union, MoneyGram)", "Fractionnement d'opérations sous le seuil de déclaration."],
    ["Risque de financement du terrorisme via les organismes à but non lucratif", "Associations clientes sans justification des fonds reçus."],
    ["Non-conformité à la loi uniforme LBC/FT de l'UEMOA", "Écarts relevés par la mission d'évaluation du GIABA."],
    ["Défaut de surveillance des opérations en espèces de montant élevé", "Dépôts en espèces non justifiés au-delà de 15 M FCFA."],
    ["Insuffisance de la formation LCB-FT du personnel en agence", "Taux de formation annuelle de 62 % du personnel exposé."],
    ["Risque de blanchiment via le commerce international (TBML)", "Surfacturation détectée sur des opérations d'import."],
    ["Défaut de contrôle des correspondants bancaires étrangers", "Questionnaires Wolfsberg non actualisés."],
    ["Usage abusif des comptes Mobile Money adossés à la banque", "Plafonds de transaction contournés par multiplication de comptes."],
    ["Défaut de gel des avoirs dans les délais réglementaires", "Procédure de gel non testée depuis 2023."],
  ],
};

const PROPRIETAIRES_CATEGORIE: Record<CategorieRisqueId, string[]> = {
  jur: ["u-okonkwo"],
  op: ["u-ndiaye", "u-okonkwo", "u-ndiaye", "u-kone"],
  credit: ["u-kone"],
  cyber: ["u-toure", "u-toure", "u-ndiaye"],
  gouv: ["u-okonkwo"],
  aml: ["u-ba"],
};

/** Cases (probabilité, impact) utilisées pour chaque niveau résiduel. */
const CASES: Record<NiveauRisque, [number, number][]> = {
  critique: [
    [5, 4],
    [5, 5],
    [5, 4],
    [5, 4],
  ],
  eleve: [
    [2, 5],
    [3, 4],
    [4, 3],
    [5, 2],
    [3, 5],
    [4, 4],
    [5, 3],
  ],
  modere: [
    [3, 2],
    [2, 3],
    [2, 4],
    [4, 2],
    [3, 3],
    [1, 5],
    [5, 1],
  ],
  faible: [
    [1, 2],
    [2, 1],
    [2, 2],
    [1, 3],
    [3, 1],
    [1, 4],
    [4, 1],
    [1, 1],
  ],
};

const TENDANCES: TendanceRisque[] = ["stable", "baisse", "stable", "hausse", "baisse", "stable"];
const DATES_REVUE = ["14/01/2025", "28/01/2025", "06/02/2025", "19/02/2025", "03/03/2025", "11/03/2025", "21/03/2025"];
const PROCHAINES_REVUES = ["30/04/2025", "31/05/2025", "30/06/2025", "30/09/2025"];

function genererPortefeuille(): Risque[] {
  // Niveaux résiduels des 135 risques générés (6 critiques, 24 élevés, 68 modérés, 44 faibles au total).
  const niveaux: NiveauRisque[] = [
    ...Array<NiveauRisque>(4).fill("critique"),
    ...Array<NiveauRisque>(22).fill("eleve"),
    ...Array<NiveauRisque>(66).fill("modere"),
    ...Array<NiveauRisque>(43).fill("faible"),
  ];
  const ordre: [CategorieRisqueId, number][] = [];
  (Object.keys(MODELES) as CategorieRisqueId[]).forEach((c) => MODELES[c].forEach((_, i) => ordre.push([c, i])));
  // Répartition déterministe des catégories sur les numéros libres.
  const melange = ordre.map((_, i) => ordre[(i * 53) % ordre.length]);
  const pris = new Set(risquesCles.map((r) => r.id));
  const numeros: string[] = [];
  for (let n = 1; numeros.length < melange.length; n++) {
    const id = `R-${String(n).padStart(3, "0")}`;
    if (!pris.has(id)) numeros.push(id);
  }
  const compteurs: Partial<Record<NiveauRisque, number>> = {};
  return melange.map(([categorie, indice], i): Risque => {
    const [libelle, description] = MODELES[categorie][indice];
    const niv = niveaux[(i * 37) % niveaux.length];
    const k = (compteurs[niv] = (compteurs[niv] ?? 0) + 1) - 1;
    const [p, im] = CASES[niv][k % CASES[niv].length];
    const pi = Math.min(5, p + (i % 3 === 0 ? 2 : 1));
    const ii = Math.min(5, im + (i % 4 === 0 ? 1 : 0));
    const residuel = cotation(p, im);
    const inherent = cotation(pi, ii);
    const controles = niv === "faible" ? 1 + (i % 2) : 2 + (i % 4);
    const controlesEfficaces = Math.max(1, controles - (niv === "critique" || niv === "eleve" ? 1 : 0));
    let plan: { libelle: string; ton: TonPlan };
    if (niv === "critique") plan = { libelle: `Plan d'urgence (${2 + (i % 3)} act.)`, ton: "alerte" };
    else if (niv === "eleve") plan = i % 5 === 0 ? { libelle: `En retard (J+${3 + (i % 20)})`, ton: "alerte" } : { libelle: `En cours (${40 + ((i * 7) % 50)}%)`, ton: "conforme" };
    else if (niv === "modere") plan = i % 3 === 0 ? { libelle: `En cours (${50 + ((i * 11) % 45)}%)`, ton: "conforme" } : { libelle: `Plan conforme (${80 + ((i * 3) % 21)}%)`, ton: "conforme" };
    else plan = { libelle: "Sous contrôle (0 requis)", ton: "neutre" };
    const entites: FilialeId[] = ["senegal"];
    if (i % 3 === 0) entites.push("cote-ivoire");
    if (i % 4 === 1) entites.push("cameroun");
    if (i % 9 === 2) entites.push("paris");
    const proprietaires = PROPRIETAIRES_CATEGORIE[categorie];
    return {
      id: numeros[i],
      libelle,
      description,
      categorie,
      categorieLibelle: CATEGORIE_COURTE[categorie],
      proprietaireId: proprietaires[indice % proprietaires.length],
      entites,
      inherent: inherent.score >= residuel.score ? inherent : residuel,
      residuel,
      tendance: niv === "critique" ? "hausse" : TENDANCES[i % TENDANCES.length],
      controles,
      controlesEfficaces,
      plan,
      derniereRevue: DATES_REVUE[i % DATES_REVUE.length],
      prochaineRevue: PROCHAINES_REVUES[i % PROCHAINES_REVUES.length],
      attenuation: { libelle: plan.ton === "neutre" ? "Aucune action requise" : "Plan de traitement", urgent: niv === "critique" },
    };
  });
}

/** Registre centralisé des risques du Groupe Atlantique (142 risques actifs). */
export const risques: Risque[] = [...risquesCles, ...genererPortefeuille()];

/* ------------------------------------------------------------------ */
/* Synthèses                                                           */
/* ------------------------------------------------------------------ */

export const syntheseRegistre: SyntheseRegistre = {
  totalPrecedent: 138,
  seuilCritiques: 4,
  couverture: { taux: "88,4 %", variation: "+2.1%", risquesCouverts: 126 },
  campagne: { libelle: "Campagne T1 2025", taux: "94 %", cloture: "Clôture 31 Mars", revuesEnCours: 8, echeance: "J-14" },
  synchronisation: "Aujourd'hui à 11:45 UTC",
  session: "#9f8c12e",
};

const c = (nombre: number, ton: Cartographie["inherent"]["lignes"][number][number]["ton"]) => ({ nombre, ton });

export const cartographie: Cartographie = {
  referentiel: "Référentiel Bâle III / BCEAO v2.4",
  periode: "Exercice en cours : T1 2025",
  perimetre: "Consolidation Groupe Atlantique › Filiale Sénégal",
  categorie: "Toutes les catégories (Bâle / Opérationnel / Conformité)",
  seuilAppetence: 15,
  kpis: {
    inherentsCritiques: 28,
    total: 142,
    partCritiques: "19.7 %",
    residuelsCritiques: 6,
    attenuationCritiques: "-78.5 %",
    efficaciteControles: "72.4 %",
    controlesEvalues: 248,
    depassements: 2,
  },
  attenuationBrute: "-58 %",
  inherent: {
    lignes: [
      [c(2, "gris"), c(6, "vert"), c(11, "rose"), c(7, "alerte"), c(6, "critique")],
      [c(3, "gris-clair"), c(8, "gris"), c(14, "vert-fort"), c(7, "alerte"), c(8, "critique-contour")],
      [c(5, "gris-clair"), c(9, "gris"), c(12, "gris-fonce"), c(9, "vert-fort"), c(6, "rose")],
      [c(6, "gris-clair"), c(8, "gris-clair"), c(8, "gris"), c(5, "gris"), c(4, "vert")],
      [c(2, "blanc"), c(3, "gris-clair"), c(2, "gris-clair"), c(4, "gris"), c(3, "gris")],
    ],
    repartition: { critique: 28, eleve: 46, modere: 44, faible: 24 },
  },
  residuel: {
    lignes: [
      [c(1, "gris"), c(2, "gris"), c(4, "vert"), c(3, "alerte"), c(1, "critique")],
      [c(4, "gris-clair"), c(7, "gris"), c(8, "vert"), c(5, "rose"), c(2, "critique-contour")],
      [c(11, "gris-clair"), c(18, "gris"), c(14, "gris-fonce"), c(4, "vert"), c(3, "rose")],
      [c(14, "gris-clair"), c(12, "gris-clair"), c(8, "gris"), c(6, "gris"), c(2, "vert")],
      [c(7, "blanc"), c(8, "gris-clair"), c(4, "gris-clair"), c(2, "gris"), c(1, "gris")],
    ],
    repartition: { critique: 6, eleve: 22, modere: 68, faible: 46 },
    ecarts: { critique: -22, eleve: -24, modere: 24, faible: 22 },
  },
  selection: { probabilite: 4, impact: 5 },
  methodologie: "Méthodologie de cotation validée par le Comité des Risques du 10/01/2025 • Modèle conforme Bâle III & COSO ERM 2017",
  horodatage: "Horodatage audit: 2025-03-29 14:42:19 UTC • Réf: GRC-MAP-5X5-SN",
};

/* ------------------------------------------------------------------ */
/* Fiches détaillées                                                   */
/* ------------------------------------------------------------------ */

/** Contenu détaillé des fiches documentées (les autres fiches sont dérivées du registre). */
export const fichesRisques: Record<string, Omit<FicheRisque, "risque">> = {
  "R-052": {
    entite: "Filiale Sénégal (Dakar)",
    secteur: "Secteur Bancaire / UEMOA",
    titre: "Cyberattaque par ransomware sur le core banking ou fuite de données bancaires sensibles",
    alerte: { plafond: 15, notification: "12/03/2025 à 10:15 UTC", escalade: "Escalade CODIR Actif" },
    inherentTexte: {
      qualification: "Critique Maximal",
      probabiliteNote: "5/5",
      probabilite: "Exposition continue, volume massif d'attaques ciblant le secteur financier ouest-africain.",
      impactNote: "5/5",
      impact: "Blocage du core banking, indisponibilité RTGS/SICA, perte directe estimée > 500M FCFA, sanctions BCEAO.",
      argumentaire: "Absence de ségrégation historique complète entre environnements de recette et de production; forte interconnexion SWIFT/GIM-UEMOA accroissant l'effet de propagation latérale.",
    },
    residuelTexte: {
      qualification: "Tolérance Expirée",
      attenuation: "-28% Atténuation",
      impactAffiche: "6",
      impactUnite: "norm.",
      probabiliteNote: "3/5",
      probabilite: "Réduite via agent EDR managé, détection SOC 24/7 et filtrage périmétrique WAF.",
      impactNote: "Critique maintenu",
      impact: "L'impact opérationnel demeure intolérable en l'absence de certification d'immuabilité des backups.",
      argumentaire:
        "Le dispositif EDR bloque les charges actives standards. Néanmoins, l'absence de tests de bascule PCA testés à blanc et le retard d'immuabilité maintiennent l'impact résiduel à un palier critique.",
    },
    kris: [
      {
        code: "KRI-SEC-01",
        libelle: "Nombre de tentatives d'intrusion bloquées (WAF / SIEM)",
        statut: "Seuil franchi",
        alerte: true,
        valeur: "14 280",
        unite: "/ semaine",
        debut: "Oct 2024",
        fin: "Semaine 11 (Mar 2025)",
        seuil: "Seuil alerte : 10 000",
        points: [
          [10, 50],
          [60, 48],
          [110, 44],
          [160, 38],
          [210, 32],
          [260, 20],
          [310, 12],
        ],
        seuilY: 32,
        pointsNeutres: [0, 3],
        pointsAlerte: [4, 6],
        tendance: "+42.8% vs moyenne trimestrielle",
        tendanceIcone: "trending_up",
        note: "Max: 15 110 le 08/03",
        pied: "Alerte de niveau 2 transmise au CISO",
        piedAlerte: true,
        lien: "Détails logs SOC →",
      },
      {
        code: "KRI-SEC-04",
        libelle: "Taux de couverture des patchs de sécurité critiques sous 72h",
        statut: "Sous l'objectif",
        alerte: false,
        valeur: "84 %",
        unite: "Cible : > 95 %",
        debut: "Oct 2024",
        fin: "Fév 2025",
        seuil: "Objectif : 95%",
        points: [
          [10, 38],
          [60, 34],
          [110, 32],
          [160, 26],
          [210, 30],
          [260, 35],
          [310, 32],
        ],
        seuilY: 16,
        pointsNeutres: [0, 3],
        pointsAlerte: [6],
        tendance: "Écart de conformité : -11 pts",
        tendanceIcone: "info",
        note: "18 serveurs en attente",
        pied: "Cycle de patch : Hebdomadaire",
        piedAlerte: false,
        lien: "Rapport vulnérabilités →",
      },
    ],
    plan: {
      objectif: "3 actions actives • Objectif de réduction score résiduel < 12",
      avancement: 60,
      dateCible: "30 Avril 2025",
      budget: "68 000 000 FCFA",
      actions: [
        {
          id: "ACT-CYBER-101",
          priorite: "Urgente",
          titre: "Déploiement d'une solution de sauvegarde immuable Air-Gap hors site",
          responsable: "B. Ndiaye (DSI)",
          echeance: "25/03/2025",
          avancement: 75,
          statut: "En cours",
        },
        {
          id: "ACT-CYBER-102",
          priorite: "Haute",
          titre: "Exercice de simulation de crise et test de bascule PCA sur site de secours",
          responsable: "K. Touré (CISO)",
          echeance: "15/04/2025",
          avancement: 0,
          statut: "À lancer",
        },
        {
          id: "ACT-CYBER-103",
          priorite: "Normale",
          titre: "Campagne de test d'intrusion externe TLPT par cabinet accrédité",
          responsable: "Cabinet Deloitte",
          echeance: "30/04/2025",
          avancement: 40,
          statut: "En cours",
        },
      ],
    },
    controlesDescription: "Contrôles clés atténuant la probabilité ou l'impact de l'événement ransomware.",
    controlesLies: [
      { id: "CTRL-SEC-08", libelle: "Revue mensuelle des alertes SIEM et rapports SOC", efficacite: "100% Efficace", ton: "efficace", dernierTest: "28/02/2025", resultat: "Conforme" },
      {
        id: "CTRL-SEC-12",
        libelle: "Sauvegarde quotidienne des bases core banking",
        efficacite: "75% Partiel",
        ton: "partiel",
        dernierTest: "04/03/2025",
        resultat: "Réserve",
        deficience: "Déficience constatée sur validation de bande LTO distante.",
      },
      { id: "CTRL-SEC-15", libelle: "Chiffrement AES-256 des données au repos et en transit", efficacite: "100% Efficace", ton: "efficace", dernierTest: "15/01/2025", resultat: "Robuste" },
    ],
    exigences: [
      {
        source: "BCEAO",
        sourceTon: "primary",
        statut: "Conforme",
        statutTon: "conforme",
        statutIcone: "verified",
        reference: "Circulaire n°04-2021 · Art. 38",
        description: "Gouvernance et exigences de résilience opérationnelle des systèmes informatiques bancaires.",
      },
      {
        source: "DORA / UE",
        sourceTon: "neutral",
        statut: "En cours",
        statutTon: "en-cours",
        statutIcone: "pending",
        reference: "Règlement DORA · Article 12",
        description: "Gestion et notification sans délai des incidents majeurs liés aux TIC.",
      },
      {
        source: "ISO Standard",
        sourceTon: "primary",
        statut: "Certifié",
        statutTon: "conforme",
        statutIcone: "check_circle",
        reference: "ISO/IEC 27001:2022 · Clause 8.2",
        description: "Appréciation continue et traitement documenté des risques de sécurité de l'information.",
      },
    ],
    journal: [
      {
        horodatage: "12/03/2025 10:14:22 UTC",
        ton: "error",
        texte: "Cotation résiduelle révisée à",
        valeur: "18/25",
        auteur: "M. Koffi Touré",
        suite: "suite aux résultats de l'audit de pénétration.",
      },
      { horodatage: "15/01/2025 14:00:00 UTC", ton: "secondary", texte: "Revue annuelle en Comité des Risques : Confirmation du score inhérent à 25/25." },
      { horodatage: "10/11/2024 09:30:15 UTC", ton: "outline", texte: "Création initiale de la fiche par l'administrateur GRC." },
    ],
    sceau: "e7d9b418ac93f8e02d41b5cf3e82046187ba91f2c4193da4c1e4a5d8912efc01",
  },
};
