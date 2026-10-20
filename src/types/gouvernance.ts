/** Types du module Gouvernance (instances, séances délibérantes, politiques & chartes). */

/** Sous-section du module Gouvernance (onglets communs aux écrans). */
export type SousSectionGouvernance = {
  id: "instances" | "reunions" | "decisions" | "politiques" | "delegations";
  libelle: string;
  icone: string;
  nombre: number;
  /** Route réelle ; absente si l'écran n'existe pas encore. */
  href?: string;
};

/* ------------------------------------------------------------------ */
/* Réunions & séances                                                  */
/* ------------------------------------------------------------------ */

export type InstanceId = "ca" | "audit" | "risques";

export type FiltreInstance = { id: "toutes" | InstanceId; libelle: string };

export type StatutSeance = "en-cours" | "pv-scelle" | "pv-signe" | "programmee";

/** Ton visuel d'un statut de point à l'ordre du jour ou d'un badge. */
export type TonBadgeGouvernance = "fixe" | "conteneur" | "neutre";

/** Ton de l'avatar d'un participant. */
export type TonAvatar = "primaire" | "teinte" | "neutre" | "secondaire" | "fort" | "attenue";

export type Emargement = {
  icone: string;
  texte: string;
  /** « secondaire » : émargement confirmé ; « neutre » : représentation ou observation. */
  ton: "secondaire" | "neutre";
  /** Icône colorée en primaire (mandat de représentation). */
  iconePrimaire?: boolean;
};

export type ParticipantSeance = {
  initiales: string;
  nom: string;
  role: string;
  avatar: TonAvatar;
  emargement: Emargement;
};

export type PieceJointe = { nom: string; taille: string; icone: string };

export type DecisionSeance = {
  reference: string;
  titre: string;
  vote: string;
  voteIcone: string;
  texte: string;
  porteur: string;
  echeance: string;
  /** Échéance proche ou dépassée : affichée en rouge. */
  echeanceAlerte?: boolean;
  statutApplication: string;
};

export type PointOrdreDuJour = {
  numero: number;
  titre: string;
  statut: string;
  statutTon: TonBadgeGouvernance;
  rapporteur?: { nom: string; complement: string };
  /** Document de référence signé (lien vers le PV). */
  document?: { nom: string; mention: string };
  /** Résultat de vote affiché sous le point. */
  vote?: string;
  pieces: PieceJointe[];
  decision?: DecisionSeance;
};

export type Seance = {
  id: string;
  reference: string;
  instance: InstanceId;
  nature: string;
  titre: string;
  statut: StatutSeance;
  /** Date affichée sur la carte (« Aujourd'hui », « 28 Fév. 2025 »…). */
  dateCourte: string;
  /** Lignes d'information de la carte (icône + texte). */
  lignesCarte: { icone: string; texte: string }[];
  /** Pied de carte : texte gauche et droite. */
  piedCarte: { gauche: string; droite: string; droiteIcone?: string; droiteMiseEnAvant?: boolean };
  /** Le pied de carte est affiché comme bandeau (séance en cours). */
  piedEnBandeau?: boolean;
  plageHoraire: string;
  lieu: string;
  president: string;
  secretaire: string;
  dossier: string;
  quorum: { presents: number; total: number; seuil: number; reference: string };
  participants: ParticipantSeance[];
  points: PointOrdreDuJour[];
  /** Nombre de points affichés avant « Dérouler ». */
  pointsVisibles: number;
  empreinte: string;
  synchronisation: string;
  conformite: string;
};

export type EspaceReunions = {
  filtres: FiltreInstance[];
  seances: Seance[];
  /** Séance ouverte par défaut. */
  seanceActiveId: string;
  registre: { titre: string; texte: string };
};

/* ------------------------------------------------------------------ */
/* Politiques & chartes                                                */
/* ------------------------------------------------------------------ */

export type CategoriePolitiqueId = "gov" | "risk" | "sec" | "eth" | "rh";

export type CategoriePolitique = {
  id: CategoriePolitiqueId;
  /** Libellé de l'option du filtre. */
  option: string;
  /** Libellé de l'étiquette dans le tableau. */
  etiquette: string;
};

export type StatutPolitique = "publiee" | "approbation" | "relecture" | "brouillon";

export type PorteePolitique = "senegal" | "groupe" | "uemoa";

export type EtapeValidation = {
  titre: string;
  date: string;
  commentaire: string;
  etat: "fait" | "en-cours" | "a-venir";
};

export type AttestationDirection = { direction: string; signes: number; total: number };

export type ExigenceLiee = { icone: string; iconeTon: "primary" | "secondary"; titre: string; detail: string };

export type DetailPolitique = {
  description: string;
  statutDetail: string;
  versions: string;
  etapeCourante: number;
  circuit: EtapeValidation[];
  attestation: {
    version: string;
    campagne: string;
    mention: string;
    directions: AttestationDirection[];
  };
  exigences: ExigenceLiee[];
};

export type Politique = {
  code: string;
  titre: string;
  categorie: CategoriePolitiqueId;
  version: string;
  sponsor: string;
  statut: StatutPolitique;
  prochaineRevue: string;
  /** Revue à moins de 60 jours : date mise en évidence. */
  revueProche?: boolean;
  /** Taux d'attestation de lecture (%). */
  attestation: number;
  portee: PorteePolitique;
  detail: DetailPolitique;
};

export type KpisPolitiques = {
  referentiel: { valeur: number; mention: string; enRevision: number };
  attestation: { taux: number; variation: number; seuil: number };
  echeances: { valeur: number; mention: string; detail: string };
  nonAttestes: { valeur: number; relance: string };
};

export type EspacePolitiques = {
  kpis: KpisPolitiques;
  categories: CategoriePolitique[];
  statuts: { id: StatutPolitique; libelle: string }[];
  perimetres: { id: "tous" | "groupe" | "uemoa"; libelle: string }[];
  politiques: Politique[];
  politiqueActiveCode: string;
  parPage: number;
  pied: { reference: string; synchronisation: string; mention: string };
};
