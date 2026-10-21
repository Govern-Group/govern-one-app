/** Types de l'écran Gouvernance — Instances (organes statutaires et comités spécialisés). */

import type { InstanceId, StatutSeance } from "./gouvernance";

/** Identifiant d'instance : les trois instances des séances, plus le comité des rémunérations & nominations. */
export type InstanceGouvernanceId = InstanceId | "remunerations";

/** Qualité d'un administrateur au regard de la Circulaire BCEAO n°04-2021. */
export type QualiteAdministrateur = "independant" | "non-executif" | "executif";

/** Statut de l'agrément individuel délivré par la Commission bancaire de l'UMOA. */
export type AgrementAdministrateur = "agree" | "instruction";

export type Administrateur = {
  id: string;
  initiales: string;
  nom: string;
  civilite: "M." | "Mme";
  /** Fonction au sein du Conseil (« Président du Conseil », « Représentant permanent… »). */
  fonction: string;
  qualite: QualiteAdministrateur;
  /** Date de première nomination au Conseil (ISO). */
  premiereNomination: string;
  /** Date de la nomination ou du renouvellement en cours (ISO). */
  nomination: string;
  /** Fin du mandat en cours (ISO) : assemblée générale appelée à statuer. */
  finMandat: string;
  /** Mention sur l'échéance (renouvellement, ratification de cooptation…). */
  mentionMandat?: string;
  agrement: AgrementAdministrateur;
  competences: string[];
};

/** Appartenance d'un administrateur à une instance. */
export type MembreInstance = {
  administrateurId: string;
  role: "president" | "membre";
  /** Date de désignation au sein de l'instance (ISO). */
  designation: string;
  /** Séances suivies sur les 12 derniers mois. */
  presences: number;
  /** Séances auxquelles le membre était convoqué sur les 12 derniers mois. */
  convocations: number;
};

export type SeanceCalendrier = {
  reference: string;
  /** Date de la séance (ISO). */
  date: string;
  libelle: string;
  nature: "ordinaire" | "extraordinaire";
  /** Identifiant de la séance dans l'espace Réunions, quand elle y est instruite. */
  seanceId?: string;
};

export type CritereEvaluation = { libelle: string; note: number };

export type RecommandationEvaluation = { texte: string; statut: "realisee" | "en-cours" | "a-lancer" };

export type EvaluationInstance = {
  exercice: string;
  /** Date de restitution à l'instance (ISO). */
  date: string;
  methode: string;
  evaluateur: string;
  criteres: CritereEvaluation[];
  recommandations: RecommandationEvaluation[];
  prochaine: string;
};

export type InstanceGouvernance = {
  id: InstanceGouvernanceId;
  sigle: string;
  nom: string;
  nature: string;
  icone: string;
  fondement: string;
  /** Secrétaire de l'instance (fonction transverse, hors membres). */
  secretaire: string;
  membres: MembreInstance[];
  invites: { nom: string; fonction: string }[];
  periodicite: string;
  seancesMinimum: number;
  quorum: { seuil: number; regle: string; reference: string };
  majorite: string;
  /** Part minimale d'indépendants exigée (0–1) et libellé de la règle. */
  exigenceIndependance: { part: number; libelle: string };
  /** Codes des textes de référence (référentiel Politiques & Chartes) ; le premier est la charte de l'instance. */
  referentiels: string[];
  attributions: string[];
  calendrier: SeanceCalendrier[];
  evaluation: EvaluationInstance;
};

export type DonneesInstances = {
  /** Date de référence des calculs (échéances, prochaines séances), ISO. */
  dateReference: string;
  /** Horizon d'alerte sur les fins de mandat, en jours. */
  horizonAlerteJours: number;
  administrateurs: Administrateur[];
  instances: InstanceGouvernance[];
  pied: { reference: string; synchronisation: string; mention: string };
};

/* ------------------------------------------------------------------ */
/* Vue préparée par l'API pour l'écran                                 */
/* ------------------------------------------------------------------ */

export type StatutSeanceCalendrier = "tenue" | "en-cours" | "programmee";

export type SeanceCalendrierVue = SeanceCalendrier & {
  dateLongue: string;
  dateCourte: string;
  statut: StatutSeanceCalendrier;
  /** Statut de la séance dans l'espace Réunions, quand elle y figure. */
  statutReunion?: StatutSeance;
  href: string;
};

export type TexteReference = { code: string; titre: string; version: string; statut: string; href: string };

export type MembreVue = MembreInstance & {
  administrateur: Administrateur;
  designationTexte: string;
  nominationTexte: string;
  finMandatTexte: string;
  joursAvantFin: number;
  /** Taux d'assiduité individuel (%) ; null si aucune convocation. */
  assiduite: number | null;
};

export type InstanceVue = Omit<InstanceGouvernance, "calendrier" | "membres" | "referentiels" | "evaluation"> & {
  membres: MembreVue[];
  president: MembreVue;
  independants: number;
  partIndependants: number;
  conformeIndependance: boolean;
  assiduite: number;
  seancesTenues: number;
  calendrier: SeanceCalendrierVue[];
  prochaine?: SeanceCalendrierVue;
  charte: TexteReference;
  referentiels: TexteReference[];
  evaluation: EvaluationInstance & { dateTexte: string; moyenne: number };
};

export type AlerteMandat = {
  administrateur: Administrateur;
  finMandatTexte: string;
  joursAvantFin: number;
  instances: { id: InstanceGouvernanceId; sigle: string }[];
  /** Mandat au sein du Conseil d'un administrateur présidant un comité. */
  presidences: string[];
};

export type KpisInstances = {
  instances: number;
  comites: number;
  administrateurs: number;
  independants: number;
  tauxIndependance: number;
  seuilIndependance: number;
  assiduiteMoyenne: number;
  seancesTenues: number;
};

export type EspaceInstances = {
  dateReferenceTexte: string;
  horizonAlerteJours: number;
  kpis: KpisInstances;
  administrateurs: Administrateur[];
  instances: InstanceVue[];
  alertes: AlerteMandat[];
  instanceActiveId: InstanceGouvernanceId;
  pied: DonneesInstances["pied"];
};
