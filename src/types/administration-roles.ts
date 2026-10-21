/** Administration du tenant : catalogue des rôles RBAC, matrice rôle × module, séparation des tâches et journal des droits. */
import type { NiveauRisque } from "./commun";
import type { DroitsModule } from "./administration";

export type IdModule = "packs" | "gouvernance" | "risques" | "controle-interne" | "audits" | "anti-corruption" | "preuves" | "administration";

export type ModuleRbac = { id: IdModule; libelle: string; icone: string };

/** Niveau de droit d'une case de la matrice (mêmes clés que les habilitations de l'annuaire). */
export type Droit = keyof DroitsModule;

export type MatriceRole = Record<IdModule, DroitsModule>;

/** Titulaire d'un rôle cité nommément : compte de l'annuaire (`cpt-…`) ou fiche collaborateur (`u-…`). */
export type TitulaireRole = { prenom: string; nom: string; initiales: string; suspendu?: boolean };

export type RoleRbac = {
  id: string;
  code: string;
  libelle: string;
  description: string;
  type: "systeme" | "personnalise";
  /** Rôle verrouillé par la politique réglementaire : matrice non modifiable. */
  verrouille?: boolean;
  /** Rôle attribué à des tiers externes (auditeurs, régulateurs). */
  externe?: boolean;
  criticite: NiveauRisque;
  perimetre: string[];
  membres: number;
  titulaires: TitulaireRole[];
  mfa: string;
  derniereRevue: string;
  proprietaire: string;
  matrice: MatriceRole;
};

export type CaseSod = { module: IdModule; droit: Droit };

export type RegleSod = {
  id: string;
  code: string;
  libelle: string;
  description: string;
  reference: string;
} & ({ type: "paire"; a: CaseSod; b: CaseSod } | { type: "lecture-seule-externe" });

export type DerogationSod = { regleId: string; roleId: string; mesure: string; validePar: string; echeance: string };

export type StatutModification = "approuve" | "attente" | "rejete";

export type ModificationDroits = {
  id: string;
  horodatage: string;
  auteur: { nom: string; initiales: string };
  action: string;
  icone: string;
  roleId: string;
  detail: string;
  ticket: string;
  statut: StatutModification;
  validation?: string;
};

/** Formes stockées : titulaires et auteurs référencés par identifiant (compte `cpt-…` ou collaborateur `u-…`). */
export type RoleRbacDonnees = Omit<RoleRbac, "titulaires"> & { titulaires: string[] };
export type ModificationDroitsDonnees = Omit<ModificationDroits, "auteur"> & { auteur: string };

export type CampagneRevue = { libelle: string; echeance: string; avancement: number; revus: number; total: number };

export type RolesPermissions = {
  totalMembres: number;
  /** Auteur des modifications faites depuis l'écran. */
  utilisateurCourant: { nom: string; initiales: string };
  /** Entités proposées comme périmètre d'un nouveau rôle. */
  entites: string[];
  modules: ModuleRbac[];
  roles: RoleRbac[];
  reglesSod: RegleSod[];
  derogations: DerogationSod[];
  journal: ModificationDroits[];
  campagne: CampagneRevue;
};
