import type { Filiale, Utilisateur } from "./commun";
import type { CompteUtilisateur } from "./administration";

/** Canal de notification paramétrable par l'utilisateur. */
export type PreferenceNotification = {
  id: string;
  libelle: string;
  description: string;
  email: boolean;
  application: boolean;
  /** Notification imposée par la politique du tenant (non désactivable). */
  imposee?: boolean;
};

export type CertificatEidas = {
  emetteur: string;
  niveau: string;
  numeroSerie: string;
  validite: string;
  usage: string;
};

export type Delegation = {
  id: string;
  beneficiaire: string;
  perimetre: string;
  periode: string;
  statut: "active" | "planifiee" | "expiree";
};

export type ActiviteProfil = {
  id: string;
  date: string;
  libelle: string;
  icone: string;
  href?: string;
};

/** Informations propres au profil, en complément de la fiche collaborateur et du compte d'administration. */
export type ProfilComplement = {
  utilisateurId: string;
  /** Fonction abrégée affichée dans la barre du haut. */
  fonctionEntete: string;
  telephone: string;
  bureau: string;
  langue: string;
  fuseau: string;
  formatDate: string;
  biographie: string;
  certificat: CertificatEidas;
  notifications: PreferenceNotification[];
  delegations: Delegation[];
  activite: ActiviteProfil[];
  indicateurs: { actionsOuvertes: number; validationsEnAttente: number; preuvesDeposees: number; tauxCloture: number };
};

/** Profil complet de l'utilisateur connecté. */
export type ProfilUtilisateur = {
  utilisateur: Utilisateur;
  filiale: Filiale | null;
  compte: CompteUtilisateur;
  complement: ProfilComplement;
};

/** Espace applicatif disposant de son propre compte connecté. */
export type EspaceSession = "startup" | "partenaire";

/** Identité du compte connecté dans un espace Startup ou partenaire (affichée par le menu utilisateur). */
export type IdentiteSession = {
  prenom: string;
  nom: string;
  initiales: string;
  fonction: string;
  email: string;
  role: string;
  entite: string;
};
