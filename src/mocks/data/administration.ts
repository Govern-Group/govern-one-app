import type { CompteAdministration, DroitsModule, HabilitationModule, OnboardingTenant, PolitiqueSecurite } from "@/types/administration";

const d = (lecture: boolean, contribution: boolean, validation: boolean, admin: boolean): DroitsModule => ({ lecture, contribution, validation, admin });

const MODULES = ["Packs réglementaires", "Gouvernance & PV", "Risques & Heatmap", "Contrôle interne", "Anti-corruption"] as const;
const matrice = (...droits: DroitsModule[]): HabilitationModule[] => MODULES.map((module, i) => ({ module, droits: droits[i] }));

const LECTURE = d(true, false, false, false);
const AUCUN = d(false, false, false, false);

export const totalMembres = 148;

export const onboarding: OnboardingTenant = {
  etapesFaites: 6,
  etapesTotal: 9,
  statut: "En progression",
  detail: "3 délégations de pouvoirs et 1 liaison SSO filiale en attente de validation prudentielle.",
  avancement: 66,
};

/**
 * Comptes du tenant Groupe Atlantique. Les collaborateurs déjà connus (`organisation`) sont référencés
 * par `utilisateurId` : leur identité vient de la fiche collaborateur, ces données la complètent.
 */
export const comptes: CompteAdministration[] = [
  {
    id: "cpt-okonkwo",
    utilisateurId: "u-okonkwo",
    matricule: "#EMP-8821",
    rolePrincipal: "Directrice Conformité & RCCI",
    famille: "rcci",
    entites: ["Groupe Atlantique (Holding)"],
    entitesSupplementaires: "+3 filiales",
    perimetres: ["holding", "senegal", "cote-ivoire", "cameroun", "paris"],
    mfa: { methode: "fido2", libelle: "FIDO2 / YubiKey (Vérifié)" },
    derniereConnexion: { libelle: "Aujourd'hui, 08:30", precision: "(Dakar)" },
    statut: { code: "actif", libelle: "Actif" },
    eidas: true,
    avatar: "primaire",
    selectionParDefaut: true,
    profil: {
      badge: "RCCI Groupe",
      membreDepuis: "oct. 2023",
      conformite: "Conforme eIDAS",
      dateSod: "15/01/2025",
      perimetre: {
        entite: "Groupe Atlantique (Holding)",
        portee: "Périmètre complet",
        modules: matrice(d(true, true, true, true), d(true, true, true, false), d(true, true, true, true), d(true, true, true, false), d(true, true, true, true)),
      },
      mandats: [
        {
          entite: "Filiale Sénégal (BCEAO)",
          portee: "Mandat territorial",
          droits: [
            { libelle: "Lecture totale", accorde: true },
            { libelle: "Validation prudentielle déléguée", accorde: true },
          ],
        },
      ],
      sessions: [
        { id: "s-ao-1", appareil: "MacBook Pro 16\" — Chrome 124", icone: "laptop_mac", detail: "IP: 196.207.241.12 • Dakar, SN • Ping: à l'instant", enCours: true },
        { id: "s-ao-2", appareil: "iPhone 15 Pro — Safari Mobile", icone: "smartphone", detail: "IP: 196.207.241.88 • Dernier ping: Hier à 19:12" },
        { id: "s-ao-3", appareil: "Poste Fixe Salle des Marchés (Abidjan)", icone: "desktop_windows", detail: "IP: 154.68.22.10 • 05/03/2025" },
      ],
    },
  },
  {
    id: "cpt-diallo",
    utilisateurId: "u-diallo",
    matricule: "#EMP-4109",
    rolePrincipal: "Responsable Contrôle Interne",
    famille: "controle-interne",
    entites: ["Filiale Sénégal"],
    perimetres: ["senegal"],
    mfa: { methode: "totp", libelle: "TOTP Authenticator" },
    derniereConnexion: { libelle: "Hier, 17:45", precision: "(Dakar)" },
    statut: { code: "actif", libelle: "Actif" },
    avatar: "neutre",
    selectionParDefaut: true,
    profil: {
      badge: "Contrôle Interne",
      membreDepuis: "janv. 2024",
      conformite: "MFA conforme",
      dateSod: "15/01/2025",
      perimetre: {
        entite: "Filiale Sénégal (BCEAO)",
        portee: "Périmètre filiale",
        modules: matrice(LECTURE, d(true, true, false, false), d(true, true, false, false), d(true, true, true, false), LECTURE),
      },
      mandats: [],
      sessions: [
        { id: "s-md-1", appareil: "Dell Latitude 7440 — Edge 124", icone: "laptop_windows", detail: "IP: 196.207.241.31 • Dakar, SN • Ping: Hier à 17:45", enCours: true },
      ],
    },
  },
  {
    id: "cpt-toure",
    utilisateurId: "u-toure",
    matricule: "#EMP-7230",
    rolePrincipal: "Gestionnaire des Risques Opér.",
    famille: "risques",
    entites: ["Filiale Côte d'Ivoire"],
    perimetres: ["cote-ivoire"],
    mfa: { methode: "totp", libelle: "TOTP Authenticator" },
    derniereConnexion: { libelle: "12 mars 2025" },
    statut: { code: "actif", libelle: "Actif" },
    avatar: "neutre",
    profil: {
      badge: "Risques Opér.",
      membreDepuis: "mai 2024",
      conformite: "MFA conforme",
      dateSod: "15/01/2025",
      perimetre: {
        entite: "Filiale Côte d'Ivoire",
        portee: "Périmètre filiale",
        modules: matrice(LECTURE, LECTURE, d(true, true, true, false), d(true, true, false, false), AUCUN),
      },
      mandats: [],
      sessions: [
        { id: "s-kt-1", appareil: "ThinkPad X1 Carbon — Firefox 125", icone: "laptop_windows", detail: "IP: 154.68.22.41 • Abidjan, CI • 12/03/2025" },
      ],
    },
  },
  {
    id: "cpt-lambert",
    identite: { prenom: "Sophie", nom: "Lambert", initiales: "SL", email: "s.lambert@atlantique-group.eu" },
    matricule: "#EMP-1904",
    rolePrincipal: "Auditeur Interne Senior",
    famille: "auditeur",
    entites: ["Bureau Paris", "Filiale Cameroun"],
    perimetres: ["paris", "cameroun"],
    mfa: { methode: "sms", libelle: "SMS Secours (Non recommandé)" },
    derniereConnexion: { libelle: "08 mars 2025" },
    statut: { code: "actif", libelle: "Actif" },
    avatar: "neutre",
    profil: {
      badge: "Audit Interne",
      membreDepuis: "sept. 2024",
      conformite: "Exception MFA tolérée",
      dateSod: "15/01/2025",
      perimetre: {
        entite: "Bureau Paris (ACPR)",
        portee: "Lecture audit",
        modules: matrice(LECTURE, LECTURE, LECTURE, d(true, true, false, false), LECTURE),
      },
      mandats: [
        {
          entite: "Filiale Cameroun (COBAC)",
          portee: "Mission d'audit",
          droits: [
            { libelle: "Lecture totale", accorde: true },
            { libelle: "Validation prudentielle déléguée", accorde: false },
          ],
        },
      ],
      sessions: [
        { id: "s-sl-1", appareil: "MacBook Air 13\" — Safari 17", icone: "laptop_mac", detail: "IP: 195.154.120.12 • Paris, FR • 08/03/2025" },
      ],
    },
  },
  {
    id: "cpt-cisse",
    identite: { prenom: "Ibrahim", nom: "Cissé", initiales: "IC", email: "i.cisse@extern-audit.com" },
    matricule: "#EXT-0042",
    rolePrincipal: "Auditeur Externe (Mandat COBAC)",
    famille: "auditeur",
    entites: ["Filiale Cameroun"],
    perimetres: ["cameroun"],
    mfa: { methode: "passkey", libelle: "Passkey FIDO2" },
    derniereConnexion: { libelle: "Jamais", precision: "(Envoyé)" },
    statut: { code: "invite", libelle: "Invité (Expire 4j)" },
    avatar: "externe",
    profil: {
      badge: "Auditeur externe",
      membreDepuis: "mars 2025",
      conformite: "Invitation en attente",
      dateSod: "15/01/2025",
      perimetre: {
        entite: "Filiale Cameroun (COBAC)",
        portee: "Mandat COBAC",
        modules: matrice(LECTURE, LECTURE, LECTURE, LECTURE, AUCUN),
      },
      mandats: [],
      sessions: [],
    },
  },
  {
    id: "cpt-traore",
    identite: { prenom: "Bamba", nom: "Traoré", initiales: "BT", email: "b.traore@atlantique-bank.sn" },
    matricule: "#EMP-3318",
    rolePrincipal: "Ancien Correspondant Conformité",
    famille: null,
    entites: ["Filiale Sénégal"],
    perimetres: ["senegal"],
    mfa: { methode: "desactive", libelle: "Désactivé" },
    derniereConnexion: { libelle: "14 janv. 2025" },
    statut: { code: "suspendu", libelle: "Suspendu (Départ)" },
    avatar: "inactif",
    profil: {
      badge: "Compte suspendu",
      membreDepuis: "févr. 2022",
      conformite: "Accès révoqués",
      dateSod: "15/01/2025",
      perimetre: {
        entite: "Filiale Sénégal (BCEAO)",
        portee: "Accès gelés",
        modules: matrice(AUCUN, AUCUN, AUCUN, AUCUN, AUCUN),
      },
      mandats: [],
      sessions: [],
    },
  },
];

export const politiqueSecurite: PolitiqueSecurite = {
  niveauAssurance: "ISO/IEC 27001:2022 • BCEAO Circulaire 04-2021",
  mfa: {
    globalActif: true,
    effectivite: "Appliqué (100% effectif)",
    methodes: [
      {
        id: "fido2",
        libelle: "Clés de sécurité physiques FIDO2 / WebAuthn (YubiKey)",
        description: "Cryptographie asymétrique inviolable par phishing. Exigence standard pour les administrateurs GRC.",
        badge: "Recommandé banque centrale",
        badgeTon: "recommande",
        active: true,
      },
      {
        id: "totp",
        libelle: "Applications d'authentification TOTP (Microsoft Authenticator, Google Auth)",
        description: "Génération de codes à usage unique temporisés RFC 6238.",
        badge: "Conforme",
        badgeTon: "conforme",
        active: true,
      },
      {
        id: "sms",
        libelle: "SMS / Voix cellulaire non chiffrée",
        description: "Interdit par la politique groupe pour l'ensemble des profils à privilèges (faiblesse SIM Swapping).",
        badge: "Interdit",
        badgeTon: "interdit",
        active: false,
        interdite: true,
      },
    ],
    frequences: [
      { valeur: "24h", libelle: "Toutes les 24 heures" },
      { valeur: "7d", libelle: "Tous les 7 jours pour postes de confiance" },
      { valeur: "14d", libelle: "Tous les 14 jours" },
      { valeur: "strict", libelle: "À chaque session (Zéro confiance)" },
    ],
    frequenceParDefaut: "7d",
  },
  sso: {
    statut: "SSO Azure AD Actif & Synchronisé",
    tuiles: [
      { libelle: "Identifiant d'entité (Issuer)", valeur: "https://sts.windows.net/atlantique-bank-grp/", detail: "Tenant Azure ID validé", icone: "domain_verification", tonDetail: "neutre", tronquee: true },
      { libelle: "URL SSO ACS du Service Provider", valeur: "https://senegal.govern-one.com/saml/sso/consume", detail: "Chiffrement SHA-256", icone: "security", tonDetail: "neutre", tronquee: true },
      { libelle: "Certificat de signature SAML", valeur: "Valide jusqu'au 18/11/2026", detail: "624 jours restants", icone: "check_circle", tonDetail: "succes" },
      { libelle: "Provisionnement SCIM 2.0", valeur: "Automatique (actif)", detail: "Intervalle : toutes les 15 min", icone: "sync", tonDetail: "neutre" },
    ],
    breakGlassActif: false,
  },
  session: { delais: [10, 15, 30, 60], delaiParDefaut: 15, verrouillageArrierePlan: true, sessionsUniques: true },
  reseau: {
    filtrageActif: true,
    plages: [
      { cidr: "196.207.241.0/24", designation: "Siège Groupe Atlantique (Dakar, Almadies)", icone: "corporate_fare", delivrance: "Admin Principal • 10/01/2025", validite: "Permanente" },
      { cidr: "154.68.22.0/24", designation: "Filiale Abidjan Plateau (Réseau bancaire VPN)", icone: "vpn_lock", delivrance: "SecOps UEMOA • 15/12/2024", validite: "Permanente" },
      { cidr: "195.154.120.45/32", designation: "Passerelle sécurisée Auditeur Externe (Mandat T1)", icone: "badge", delivrance: "CISO Bureau • 02/01/2025", validite: "Expire le 31/03/2025", temporaire: true },
    ],
  },
  ia: {
    actif: true,
    engagements: [
      {
        titre: "Engagement absolu de non-entraînement",
        icone: "gavel",
        texte:
          "Aucune donnée d'audit, cartographie des risques, pièces justificatives ou informations financières soumises à Govern AI n'est conservée ni utilisée pour réentraîner des modèles publics ou mutualisés.",
        garantie: "Clause contractuelle opposable • Certifiée SOC 2 Type II",
        iconeGarantie: "verified",
      },
      {
        titre: "Localisation & Souveraineté des calculs",
        icone: "dns",
        texte:
          "Inférence exécutée exclusivement sur notre infrastructure souveraine certifiée ISO 27001 et SecNumCloud. Aucun appel d'API vers des fournisseurs tiers non qualifiés hors zone agréée.",
        garantie: "Hébergement Datacenter Zone Ouest-Africaine & UE",
        iconeGarantie: "location_on",
      },
    ],
  },
  revision: { email: "ciso@groupe-atlantique.com", horodatage: "2025-01-14 16:42:09 UTC" },
};
