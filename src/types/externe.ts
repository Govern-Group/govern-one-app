/** Types des pages externes sécurisées (canal de signalement, questionnaire tiers). */

/* ------------------------------------------------------------------ */
/* Canal de signalement (lanceurs d'alerte)                            */
/* ------------------------------------------------------------------ */

/** Carte de garantie affichée dans le bandeau d'engagement. */
export type GarantieSignalement = {
  icone: string;
  titre: string;
  texte: string;
};

/** Mode de protection de l'identité du lanceur d'alerte. */
export type ModeSignalement = {
  valeur: "anonyme" | "nominatif";
  icone: string;
  titre: string;
  etiquette: string;
  /** Étiquette mise en avant (recommandé) ou neutre. */
  recommande: boolean;
  texte: string;
};

/** Champ d'identité demandé en mode identifié. */
export type ChampIdentite = {
  id: string;
  libelle: string;
  placeholder: string;
  type: "text" | "email" | "tel";
};

/** Catégorie légale d'une alerte. */
export type TypologieAlerte = {
  valeur: string;
  titre: string;
  description: string;
};

/** Entité du groupe pouvant être visée par l'alerte. */
export type EntiteSignalement = {
  valeur: string;
  libelle: string;
};

/** Événement de la chronologie d'instruction d'un dossier. */
export type EvenementDossier = {
  horodatage: string;
  titre: string;
  texte: string;
};

/** Dossier d'alerte consultable depuis l'espace de suivi. */
export type DossierAlerte = {
  identifiant: string;
  cleSecrete: string;
  statut: string;
  chronologie: EvenementDossier[];
  message: { auteur: string; date: string; texte: string };
};

/** Configuration du canal de signalement d'une organisation. */
export type CanalSignalement = {
  /** Identifiant d'URL (ex. « groupe-atlantique »). */
  organisation: string;
  entite: string;
  direction: string;
  protocole: string;
  hero: {
    protection: string;
    references: string;
    titre: string;
    texte: string;
  };
  garanties: GarantieSignalement[];
  session: {
    statut: string;
    engagements: string[];
    tutelle: string;
  };
  conseil: {
    titre: string;
    texte: string;
    ligneLibelle: string;
    ligneNumero: string;
  };
  modes: ModeSignalement[];
  champsIdentite: ChampIdentite[];
  typologies: TypologieAlerte[];
  recommandations: { label: string; texte: string }[];
  longueurMax: number;
  entites: EntiteSignalement[];
  /** Dossier de démonstration (récépissé émis et espace de suivi). */
  dossierDemo: DossierAlerte;
};

/* ------------------------------------------------------------------ */
/* Questionnaire tiers (TPRM)                                          */
/* ------------------------------------------------------------------ */

/** État d'avancement d'une section du questionnaire. */
export type EtatSection = "valide" | "en-cours" | "a-completer" | "non-commence" | "verrouille";

export type SectionQuestionnaire = {
  numero: string;
  titre: string;
  etat: EtatSection;
  statut: string;
};

/** Score estimé par domaine (colonne de droite). */
export type ScoreDomaine = {
  libelle: string;
  pourcentage: number;
};

export type ReponseCase = {
  id: string;
  titre: string;
  texte: string;
  coche: boolean;
  optionnelle?: boolean;
};

export type PieceJustificative = {
  nom: string;
  meta: string;
};

/** Questionnaire de diligence envoyé à un tiers par lien sécurisé. */
export type QuestionnaireTiers = {
  token: string;
  bandeau: { titre: string; securite: string; session: string };
  dossier: {
    reference: string;
    titre: string;
    donneurOrdre: string;
    direction: string;
    echeance: string;
    cadre: string;
  };
  prestataire: { nom: string; identifiant: string };
  referent: { nom: string; email: string };
  exposition: { niveau: string; note: string };
  /** Exigences validées en dehors de la section active. */
  exigencesValideesHorsSection: number;
  exigencesTotal: number;
  sections: SectionQuestionnaire[];
  sectionActive: {
    surtitre: string;
    titre: string;
    perimetre: string;
    numero: number;
  };
  q21: {
    titre: string;
    question: string;
    options: { valeur: "oui" | "non"; titre: string; texte: string }[];
    reponse: "oui" | "non";
    piece: PieceJustificative;
    expiration: string;
    numeroCertification: string;
  };
  q22: {
    titre: string;
    question: string;
    reponse: string;
    longueurMax: number;
    longueurMin: number;
  };
  q23: {
    titre: string;
    question: string;
    libelleOui: string;
    actif: boolean;
    dernierExercice: string;
    rto: { libelle: string; valeur: string; note: string };
    rpo: { libelle: string; valeur: string; note: string };
    rapport: { titre: string; texte: string };
  };
  q24: {
    titre: string;
    question: string;
    reponses: ReponseCase[];
  };
  indice: {
    score: number;
    niveau: string;
    domaines: ScoreDomaine[];
    note: string;
  };
  engagements: { texte: string; empreinte: string };
  assistance: {
    delai: string;
    texte: string;
    faq: string[];
  };
  dernierEnregistrement: string;
};
