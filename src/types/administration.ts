/** Administration du tenant : comptes utilisateurs, habilitations RBAC et politique de sécurité. */

export type MethodeMfa = "fido2" | "totp" | "sms" | "passkey" | "desactive";
export type StatutCompte = "actif" | "invite" | "suspendu";
/** Filtre « rôle » de la barre d'outils (familles de profils RBAC). */
export type FamilleRole = "rcci" | "controle-interne" | "risques" | "auditeur";
/** Filtre « filiale » de la barre d'outils. */
export type PerimetreFiltre = "holding" | "senegal" | "cote-ivoire" | "cameroun" | "paris";

export type DroitsModule = { lecture: boolean; contribution: boolean; validation: boolean; admin: boolean };

export type HabilitationModule = { module: string; droits: DroitsModule };

export type MandatTerritorial = {
  entite: string;
  portee: string;
  droits: { libelle: string; accorde: boolean }[];
};

export type SessionAppareil = {
  id: string;
  appareil: string;
  icone: string;
  detail: string;
  enCours?: boolean;
};

export type ProfilHabilitations = {
  badge: string;
  membreDepuis: string;
  /** Date de création du compte (ISO), quand l’API la fournit. */
  creeLe?: string;
  conformite: string;
  dateSod: string;
  perimetre: { entite: string; portee: string; modules: HabilitationModule[] };
  mandats: MandatTerritorial[];
  sessions: SessionAppareil[];
};

/** Données d'administration propres à un compte (complète la fiche collaborateur). */
export type CompteAdministration = {
  id: string;
  /** Collaborateur de `organisation` correspondant, s'il existe. */
  utilisateurId?: string;
  /** Identité des comptes sans fiche collaborateur (auditeurs, départs). */
  identite?: { prenom: string; nom: string; initiales: string; email: string };
  matricule: string;
  rolePrincipal: string;
  famille: FamilleRole | null;
  entites: string[];
  entitesSupplementaires?: string;
  perimetres: PerimetreFiltre[];
  mfa: { methode: MethodeMfa; libelle: string };
  derniereConnexion: { libelle: string; precision?: string };
  statut: { code: StatutCompte; libelle: string };
  eidas?: boolean;
  avatar: "primaire" | "neutre" | "externe" | "inactif";
  selectionParDefaut?: boolean;
  profil: ProfilHabilitations;
};

/** Compte enrichi de l'identité du collaborateur, tel qu'affiché. */
export type CompteUtilisateur = Omit<CompteAdministration, "identite" | "utilisateurId"> & {
  prenom: string;
  nom: string;
  initiales: string;
  email: string;
  /** Mode API : affectation principale modifiable, et `moi` = compte connecté (non retirable). */
  api?: {
    roleId: string;
    entityId: string | null;
    inherit: boolean;
    moi: boolean;
    /** Toutes les affectations (filtres de l’annuaire) ; `null` = toute l’organisation. */
    roleIds: string[];
    entityIds: (string | null)[];
    /** Responsable hiérarchique (destinataire des escalades). */
    managerId: string;
    actif: boolean;
    /** Suspension en cours (`POST /users/{id}/suspension`) : début et motif, visible des administrateurs. */
    suspension?: { depuis: string; motif: string | null };
  };
};

/** Rôles et entités proposés à l'affectation (mode API). */
export type ReferentielsAdministration = {
  roles: { id: string; libelle: string; description: string; systeme: boolean }[];
  entites: { id: string; libelle: string; racine: boolean }[];
  /** Utilisateurs actifs (choix du responsable hiérarchique). */
  utilisateurs?: { id: string; libelle: string }[];
};

export type OnboardingTenant = {
  etapesFaites: number;
  etapesTotal: number;
  statut: string;
  detail: string;
  avancement: number;
};

export type AnnuaireUtilisateurs = {
  totalMembres: number;
  onboarding: OnboardingTenant;
  comptes: CompteUtilisateur[];
  pagination: { lignesParPage: number[]; pages: number };
  referentiels?: ReferentielsAdministration;
};

/* ---------- Politique de sécurité ---------- */

export type MethodeAutorisee = {
  id: string;
  libelle: string;
  description: string;
  badge: string;
  badgeTon: "recommande" | "conforme" | "interdit";
  active: boolean;
  interdite?: boolean;
};

export type TuileSso = { libelle: string; valeur: string; detail: string; icone: string; tonDetail: "neutre" | "succes"; tronquee?: boolean };

export type PlageIp = {
  cidr: string;
  designation: string;
  icone: string;
  delivrance: string;
  validite: string;
  temporaire?: boolean;
};

export type EngagementIa = { titre: string; icone: string; texte: string; garantie: string; iconeGarantie: string };

export type PolitiqueSecurite = {
  niveauAssurance: string;
  mfa: {
    globalActif: boolean;
    effectivite: string;
    methodes: MethodeAutorisee[];
    frequences: { valeur: string; libelle: string }[];
    frequenceParDefaut: string;
  };
  sso: {
    statut: string;
    tuiles: TuileSso[];
    breakGlassActif: boolean;
  };
  session: {
    delais: number[];
    delaiParDefaut: number;
    verrouillageArrierePlan: boolean;
    sessionsUniques: boolean;
  };
  reseau: { filtrageActif: boolean; plages: PlageIp[] };
  ia: { actif: boolean; engagements: EngagementIa[] };
  revision: { email: string; horodatage: string };
};
