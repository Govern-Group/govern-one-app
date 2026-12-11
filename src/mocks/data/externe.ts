import type { CanalSignalement, QuestionnaireTiers } from "@/types/externe";

/** Canaux de signalement publiés, par organisation (lien public). */
export const canauxSignalement: CanalSignalement[] = [
  {
    organisation: "groupe-atlantique",
    entite: "Banque Atlantique",
    direction: "Direction de la Déontologie & du Contrôle Permanent",
    protocole: "Protocole d'intégrité bancaire institutionnel conforme aux directives UEMOA & Sapin II",
    hero: {
      protection: "Protection Juridique Maximale Garantie",
      references: "Directive UE 2019/1937 • Loi Sapin II • Circulaires BCEAO N°04/2017",
      titre: "Canal institutionnel d'alerte éthique chiffré de bout en bout",
      texte:
        "Ce dispositif tiers étanche est exclusivement administré sous le sceau du secret professionnel déontologique. Aucune adresse IP, géolocalisation ou traceur technique n'est collecté. Les représailles professionnelles directes ou indirectes sont formellement prohibées et pénalement sanctionnées.",
    },
    garanties: [
      { icone: "fitbit_arrow_upward", titre: "Zero Trace IP", texte: "Purge instantanée des journaux serveur et hachage aveugle." },
      { icone: "shield_person", titre: "Anti-Représailles", texte: "Immunité disciplinaire consacrée par la charte d'éthique." },
      { icone: "enhanced_encryption", titre: "AES-256-GCM", texte: "Chiffrement sans connaissance côté client (Zero-Knowledge)." },
      { icone: "history_edu", titre: "Scellement RFC", texte: "Horodatage cryptographique opposable aux juridictions." },
    ],
    session: {
      statut: "Tunnel Certifié Actif",
      engagements: [
        "Purge automatique de toutes les métadonnées (EXIF, nom d'auteur, date système).",
        "Accusé de réception délivré sous 48 heures ouvrées par le référent assermenté.",
        "Possibilité d'échange anonyme bidirectionnel via boîte aux lettres numérique chiffrée.",
      ],
      tutelle: "Commission Bancaire UEMOA",
    },
    conseil: {
      titre: "Besoin d'un conseil préalable ?",
      texte:
        "Vous hésitez sur la qualification des faits ou craignez pour votre situation ? Vous pouvez contacter le Référent Déontologue externe sous strict anonymat téléphonique.",
      ligneLibelle: "Ligne verte dédiée (Gratuit / UEMOA)",
      ligneNumero: "+225 20 25 00 90",
    },
    modes: [
      {
        valeur: "anonyme",
        icone: "visibility_off",
        titre: "Signalement Anonyme",
        etiquette: "RECOMMANDÉ",
        recommande: true,
        texte:
          "Votre identité ne sera jamais demandée ni enregistrée. Aucune adresse IP ni métadonnée n'est conservée. Vous communiquerez avec le déontologue via une clé secrète unique.",
      },
      {
        valeur: "nominatif",
        icone: "badge",
        titre: "Signalement Identifié",
        etiquette: "CONFIDENTIEL",
        recommande: false,
        texte: "Vos nom, prénom, e-mail et fonction seront accessibles uniquement par le Déontologue assermenté sous strict secret professionnel.",
      },
    ],
    champsIdentite: [
      { id: "nom", libelle: "Nom et prénom complets", placeholder: "Ex: Kouamé Koffi", type: "text" },
      { id: "email", libelle: "Adresse e-mail personnelle (Sécurisée)", placeholder: "Ex: contact.prive@domaine.com", type: "email" },
      { id: "fonction", libelle: "Fonction / Rôle au sein du Groupe", placeholder: "Ex: Chargé de clientèle Entreprises", type: "text" },
      { id: "telephone", libelle: "Numéro de téléphone confidentiel", placeholder: "Ex: +225 07 00 00 00 00", type: "tel" },
    ],
    typologies: [
      {
        valeur: "fraude",
        titre: "Fraude financière / Détournement",
        description: "Malversation comptable, appropriation indue d'actifs bancaires, falsification de bilans.",
      },
      {
        valeur: "corruption",
        titre: "Corruption / Trafic d'influence",
        description: "Octroi ou sollicitation d'avantages indus, pots-de-vin, rétro-commissions sur crédit.",
      },
      {
        valeur: "conflit",
        titre: "Conflit d'intérêts non déclaré",
        description: "Prise de participation occulte, contrats fournisseurs favorisés, connivences familiales.",
      },
      {
        valeur: "lcbft",
        titre: "Blanchiment de capitaux & LCB-FT",
        description: "Contournement délibéré des règles KYC, facilitation de flux illicites, financement terrorisme.",
      },
      {
        valeur: "harcelement",
        titre: "Harcèlement & Discrimination",
        description: "Comportement abusif répété, atteintes à la dignité, pressions ou intimidations graves.",
      },
      {
        valeur: "cyber",
        titre: "Violation de données / Cyber-sécurité",
        description: "Fuite de secret bancaire, exfiltration de base clients, sabotage d'infrastructure SI.",
      },
    ],
    recommandations: [
      { label: "Quoi :", texte: "Quels actes ont été posés ou ordonnés ? Quels montants ou comptes sont concernés ?" },
      { label: "Quand :", texte: "S'agit-il d'un fait isolé ou d'un processus continu / récurrent ?" },
      { label: "Impact :", texte: "Quel préjudice financier, juridique ou de réputation pour la banque ?" },
    ],
    longueurMax: 4000,
    entites: [
      { valeur: "ci", libelle: "Banque Atlantique Côte d'Ivoire (Siège Plateau Abidjan)" },
      { valeur: "sn", libelle: "Banque Atlantique Sénégal (Dakar)" },
      { valeur: "cm", libelle: "Banque Atlantique Cameroun (Douala)" },
      { valeur: "bf", libelle: "Banque Atlantique Burkina Faso (Ouagadougou)" },
      { valeur: "ml", libelle: "Banque Atlantique Mali (Bamako)" },
      { valeur: "bj", libelle: "Banque Atlantique Bénin (Cotonou)" },
      { valeur: "tg", libelle: "Banque Atlantique Togo (Lomé)" },
      { valeur: "ne", libelle: "Banque Atlantique Niger (Niamey)" },
      { valeur: "holding", libelle: "Atlantic Financial Group Holding" },
    ],
    dossierDemo: {
      identifiant: "BA-2025-ALRT-8492",
      cleSecrete: "k7M9-wX2p-9QvL-4Rt8",
      statut: "En cours d'instruction contradictoire",
      chronologie: [
        {
          horodatage: "2025-02-18 14:32 UTC",
          titre: "Accusé de réception délivré",
          texte: "L'alerte a été jugée recevable par le référent Déontologie du Groupe.",
        },
        {
          horodatage: "2025-02-21 09:15 UTC",
          titre: "Mission d'investigation diligentée",
          texte: "Saisine du Contrôle Général pour vérification des pièces comptables.",
        },
      ],
      message: {
        auteur: "Message du Déontologue Référent",
        date: "Hier à 16:40",
        texte:
          "« Bonjour. Les éléments fournis ont permis d'isoler l'écriture comptable suspecte. Pourriez-vous préciser si le bordereau de virement mentionné a été validé manuellement ou via le portail Swift ? Merci pour votre vigilance continue. »",
      },
    },
  },
];

/** Questionnaires de diligence tiers envoyés par lien sécurisé (jeton). */
export const questionnairesTiers: QuestionnaireTiers[] = [
  {
    token: "qst-orange-cloud-2025",
    bandeau: {
      titre: "Propulsé par Govern One • Plateforme Sécurisée d'Évaluation Tiers (TPRM)",
      securite: "Chiffrement E2E TLS 1.3 • Données auditables WORM (RFC 3161)",
      session: "Session Certifiée #884-27A",
    },
    dossier: {
      reference: "Réf. RFQ-2027-PSEE-CORE-049",
      titre: "Évaluation de Conformité & Résilience Tiers",
      donneurOrdre: "Groupe Atlantique",
      direction: "· Direction des Achats & Contrôle des Risques Tiers.",
      echeance: "Échéance : 30 Avril 2027 (J-18 restants)",
      cadre: "Conformité BCEAO / COBAC Circ. 04-2021",
    },
    prestataire: { nom: "Finacle Cloud Services Ltd", identifiant: "ID Tiers: VEN-4902-AFR" },
    referent: { nom: "M. Babacar Sylla", email: "b.sylla@groupeatlantique.sn" },
    exposition: { niveau: "Tier-1 (Service Critique / Core SI)", note: "Audit annuel obligatoire" },
    exigencesValideesHorsSection: 13,
    exigencesTotal: 25,
    sections: [
      { numero: "01", titre: "Identité & Actionnariat", etat: "valide", statut: "Validé ✓" },
      { numero: "02", titre: "Cybersécurité & SI", etat: "en-cours", statut: "En cours (80%)" },
      { numero: "03", titre: "Données & RGPD", etat: "a-completer", statut: "À compléter (40%)" },
      { numero: "04", titre: "Éthique & LCB-FT", etat: "non-commence", statut: "0 / 6 rédigés" },
      { numero: "05", titre: "Signature eIDAS", etat: "verrouille", statut: "Verrouillé" },
    ],
    sectionActive: {
      surtitre: "Section Active (Domaine 2)",
      titre: "Cybersécurité, Infrastructure & Continuité SI",
      perimetre: "Périmètre ISO 27001 & ISO 22301",
      numero: 2,
    },
    q21: {
      titre: "Certification de Sécurité Reconnue",
      question:
        "Disposez-vous d'une certification ISO/IEC 27001:2022 ou d'un rapport SOC 2 Type II valide couvrant l'ensemble des services fournis au Groupe Atlantique ?",
      options: [
        { valeur: "oui", titre: "OUI, certification active", texte: "Auditée annuellement par un tiers accrédité" },
        { valeur: "non", titre: "NON, en cours d'obtention ou autre", texte: "Justificatifs compensatoires requis" },
      ],
      reponse: "oui",
      piece: {
        nom: "Certificat_ISO27001_Finacle_2026.pdf",
        meta: "2.4 Mo • Déposé le 12/04/2027 à 09:41 UTC • Organisme : BSI Group",
      },
      expiration: "15/12/2027",
      numeroCertification: "IS-749202-BSI-AFR",
    },
    q22: {
      titre: "Chiffrement & Gestion des Clés Cryptographiques",
      question:
        "Décrivez vos politiques et standards techniques appliqués au chiffrement des données clients au repos (at-rest) et en transit (in-transit) :",
      reponse:
        "Toutes les bases de données et volumes de stockage au repos sont chiffrés via AES-256 avec rotation automatique annuelle des clés maîtresses sous module HSM certifié FIPS 140-2 Niveau 3 (KMS ségrégué par tenant bancaire). En transit, le protocole TLS 1.3 avec suites cryptographiques PFS (Perfect Forward Secrecy) est strictement appliqué avec HSTS forcé (max-age=31536000). Aucun flux chiffré en TLS 1.1 ou TLS 1.0 n'est autorisé sur le reverse proxy d'interconnexion UEMOA.",
      longueurMax: 2000,
      longueurMin: 200,
    },
    q23: {
      titre: "Plan de Continuité & de Reprise d'Activité (PCA / PRA)",
      question:
        "Existe-t-il un Plan de Reprise d'Activité (PRA) formellement testé en conditions réelles ou simulées au cours des 12 derniers mois ?",
      libelleOui: "Oui, PRA testé annuellement et validé par un auditeur indépendant",
      actif: true,
      dernierExercice: "Dernier exercice : 18/01/2027",
      rto: { libelle: "RTO Garanti (Recovery Time Objective)", valeur: "4 heures", note: "Cible max contractuelle" },
      rpo: { libelle: "RPO Garanti (Recovery Point Objective)", valeur: "15 minutes", note: "Réplication synchrone" },
      rapport: {
        titre: "Dernier rapport de test de sinistre (Exercice 2026/2027)",
        texte: "Fichier PDF certifié contenant le PV d'exécution (Max 25 Mo)",
      },
    },
    q24: {
      titre: "Contrôle d'Accès Logique & Gestion des Privilèges",
      question:
        "Quelles mesures de contrôle d'accès sont formellement appliquées à vos environnements d'hébergement et composants d'administration ?",
      reponses: [
        {
          id: "mfa",
          titre: "Authentification multi-facteurs (MFA) matérielle obligatoire",
          texte: "Clés FIDO2/WebAuthn imposées pour tout accès console, VPN ou bastions d'administration SI.",
          coche: true,
        },
        {
          id: "moindre-privilege",
          titre: "Principe du moindre privilège (RBAC & Just-In-Time Access)",
          texte: "Attribution temporaire des droits root/admin avec approbation managériale préalable enregistrée.",
          coche: true,
        },
        {
          id: "revue",
          titre: "Revue trimestrielle formelle des comptes à privilèges",
          texte: "Révocation immédiate sous 24h lors du départ ou changement de poste d'un collaborateur technique.",
          coche: true,
        },
        {
          id: "siem",
          titre: "Traçabilité continue et centralisation SIEM / SOC 24/7",
          texte: "Journaux système horodatés et séquestrés durant 365 jours minimum à des fins d'analyse forensique.",
          coche: true,
        },
        {
          id: "pam",
          titre: "Bastion d'accès avec enregistrement vidéo des sessions (PAM)",
          texte: "Optionnel selon le niveau de service contracté par la banque mandataire.",
          coche: false,
          optionnelle: true,
        },
      ],
    },
    indice: {
      score: 88,
      niveau: "Niveau Élevé de Résilience",
      domaines: [
        { libelle: "1. Identité légale", pourcentage: 100 },
        { libelle: "2. Cybersécurité & SI", pourcentage: 80 },
        { libelle: "3. Données & RGPD", pourcentage: 40 },
        { libelle: "4. Éthique & LCB-FT", pourcentage: 0 },
      ],
      note: "Le score définitif sera calculé après examen contradictoire par le comité de revue des risques tiers du Groupe Atlantique.",
    },
    engagements: {
      texte:
        "Toutes les pièces transmises (audits SOC 2, schémas d'architecture, plans PRA) sont protégées par le secret bancaire conformément à la législation UEMOA et au NDA multilatéral signé le 14/01/2027.",
      empreinte: "SHA: 4f98...e1b0",
    },
    assistance: {
      delai: "Réponse moyenne < 2h",
      texte: "Des difficultés pour renseigner une exigence ou téléverser vos preuves cryptographiques ?",
      faq: ["Quels formats de preuves sont validés ?", "Comment caviarder les données secrètes ?", "Procédure de recours & réclamation"],
    },
    dernierEnregistrement: "Dernier enregistrement à 10:48 (il y a 2 min)",
  },
];
