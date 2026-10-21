/** Types de la Startup Edition (PayWave Africa SAS). */

/** Profil de la startup accompagnée. */
export type StartupProfil = {
  raisonSociale: string;
  activite: string;
  ville: string;
  pays: string;
  rccm: string;
  stade: string;
  incubateur: string;
  /** Nom court de l'incubateur (bandeau d'accueil). */
  incubateurCourt: string;
  cohorte: string;
  programme: string;
  sandbox: string;
  dirigeante: { prenom: string; nom: string; fonction: string };
};

/** Niveau de maturité GRC (référentiel Startup). */
export type Maturite = {
  referentiel: string;
  niveau: number;
  niveauMax: number;
  stade: string;
  niveauSuivant: string;
  /** Progression vers le niveau suivant (%). */
  progression: number;
  actionsRestantes: number;
  score: number;
  variationMois: number;
  /** Préparation à la Due Diligence (%). */
  preparationDueDiligence: number;
  prochainJalon: string;
};

/** Ton d'une barre ou d'une icône de domaine. */
export type TonDomaine = "secondary" | "secondary-container" | "surface-tint" | "outline";

/** Domaine réglementaire évalué (7 domaines du référentiel). */
export type DomaineMaturite = {
  numero: number;
  /** Libellé sur l'accueil. */
  libelle: string;
  /** Libellé sur le passeport. */
  libellePasseport: string;
  pourcentage: number;
  /** Ton de la barre sur l'accueil. */
  ton: TonDomaine;
  icone: string;
  iconeTon: "secondary" | "outline";
  statut: string;
  statutTon: "secondary" | "variant" | "outline";
};

export type StatutEtape = "complete" | "en-cours" | "a-venir" | "verrouille";

/** Étape du parcours guidé (de l'incorporation à la Série A). */
export type EtapeParcours = {
  numero: number;
  titre: string;
  statut: StatutEtape;
  description: string;
  icone: string;
  /** Durée passée ou estimée. */
  duree?: string;
  progression?: number;
  piecesArchivees?: number;
  /** Points de contrôle de l'étape en cours. */
  checklist?: { libelle: string; fait: boolean }[];
  /** Modèles proposés par l'IA. */
  modeles?: string;
};

export type SeveriteStartup = "critique" | "eleve" | "moyen";

/** Risque du registre simplifié. */
export type RisqueStartup = {
  id: string;
  titre: string;
  severite: SeveriteStartup;
  categorie: string;
  statut: string;
  pastille: "secondary" | "surface-tint";
  suivi: { icone: string; libelle: string; valeur?: string };
};

/** Action prioritaire de la semaine. */
export type PrioriteStartup = {
  id: string;
  domaine: string;
  duree: string;
  etiquette: string;
  etiquetteMiseEnAvant?: boolean;
  titre: string;
  description: string;
  action: { libelle: string; icone: string; principal?: boolean; toast: string };
};

export type RessourceJuridique = { titre: string; description: string; icone: string };

export type Mentor = { nom: string; cabinet: string; cabinetCourt: string; role: string; disponibilite: string; delaiReponse: string };

/** Résumé du passeport sur l'accueil. */
export type ResumePasseport = {
  validiteJours: number;
  investisseurs: string;
  documentsAudites: number;
  risquesMaitrises: number;
  nonConformitesCritiques: number;
  lienCourt: string;
  lien: string;
};

/** Données de la page d'accueil Startup. */
export type AccueilStartup = {
  profil: StartupProfil;
  maturite: Maturite;
  domaines: DomaineMaturite[];
  passeport: ResumePasseport;
  etapes: EtapeParcours[];
  etapeActive: number;
  risques: RisqueStartup[];
  catalogueRisques: number;
  modelesBibliotheque: number;
  priorites: PrioriteStartup[];
  ressources: RessourceJuridique[];
  mentor: Mentor;
};

/** Pièce probatoire scellée du passeport. */
export type PieceProbatoire = { id: string; titre: string; empreinte: string; label: string };

export type AccesDataroom = {
  id: string;
  initiales: string;
  organisation: string;
  description: string;
  echeance: string;
  echeanceTon: "secondary" | "neutral" | "danger";
  avatarTon: "primary" | "neutral";
  perimetre: string;
  actions: { libelle: string; type: "modifier" | "revoquer" | "prolonger"; gras?: boolean }[];
};

/** Événement du journal de consultation. */
export type EvenementJournal = {
  id: string;
  acteur: string;
  action: string;
  document?: string;
  suite?: string;
  date: string;
  detail: string;
  detailType: "code" | "succes";
};

/** Données de la page Passeport. */
export type PasseportStartup = {
  profil: StartupProfil;
  maturite: Maturite;
  domaines: DomaineMaturite[];
  horodatage: string;
  emisLe: string;
  valideJusquau: string;
  joursRestants: number;
  pieces: PieceProbatoire[];
  sceau: { identifiant: string; certificateur: string; certificateurQualite: string; autorite: string; autoriteQualite: string };
  lienEphemere: string;
  partage: {
    emailParDefaut: string;
    contreparties: string[];
    durees: string[];
    perimetre: { libelle: string; coche: boolean; masque?: boolean }[];
  };
  acces: AccesDataroom[];
  journal: EvenementJournal[];
  statistiques: { vuesUniques: number; telechargements: number; anomalies: number };
};
