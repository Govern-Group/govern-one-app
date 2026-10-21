/** Types du module Anti-corruption & Déontologie (déclarations collaborateur, console de signalements). */

export type Devise = "XOF" | "EUR" | "USD";

/** Sens d'une déclaration de cadeau ou d'invitation. */
export type SensOperation = "recu" | "donne";

/** Statut de traitement d'une déclaration par le RCCI. */
export type StatutDeclaration = "enregistre-sans-reserve" | "enregistre" | "refuse-pool" | "en-attente-visa";

/** Déclaration de cadeau, d'invitation ou d'hospitalité déjà consignée au registre déontologique. */
export type DeclarationCadeau = {
  /** Référence stable (ex. DEF-2024-112). */
  id: string;
  date: string;
  montant: number;
  devise: Devise;
  titre: string;
  contexte: string;
  statut: StatutDeclaration;
  /** Libellé accessible du bouton de consultation du justificatif. */
  libelleJustificatif: string;
};

/** Pièce jointe déjà déposée sur le formulaire. */
export type PieceJointe = { nom: string; description: string };

/** Valeurs initiales du formulaire de déclaration en cours (brouillon). */
export type BrouillonDeclaration = {
  id: string;
  sens: SensOperation;
  interlocuteur: string;
  organisation: string;
  valeur: number;
  devise: Devise;
  dateEvenement: string;
  contexte: string;
  piecesJointes: PieceJointe[];
  certifie: boolean;
};

export type EspaceDeclarations = {
  statutEthique: { declarationsEnAttente: number };
  campagne: { titre: string; echeance: string; description: string; nombreQuestions: number; dureeMinutes: number };
  /** Seuils de vigilance au-delà desquels un visa préalable du RCCI est requis. */
  seuils: Record<Devise, number>;
  brouillon: BrouillonDeclaration;
  historique: DeclarationCadeau[];
  contact: { email: string; poste: string };
  horodatage: { date: string; hash: string };
};

/* ------------------------------------------------------------------ */
/* Console Déontologue : signalements & investigations                 */
/* ------------------------------------------------------------------ */

export type FiltreSignalement = "tous" | "instruction" | "arbitrage" | "cloture";

export type MessageSignalement = {
  id: string;
  auteur: "lanceur" | "rcci";
  /** Nom affiché (ex. « Adesuwa Okonkwo (RCCI) »). */
  nomAuteur: string;
  horodatage: string;
  texte: string;
  pieceJointe?: { nom: string; icone: string; detail: string };
};

export type JalonEnquete = {
  titre: string;
  horodatage: string;
  description: string;
  etat: "fait" | "en-cours" | "a-venir";
};

export type Signalement = {
  /** Référence stable (ex. SIG-2025-04). */
  id: string;
  titre: string;
  /** Typologie courte affichée dans la liste. */
  typologie: string;
  recuLe: string;
  anonymat: { libelle: string; ton: "fort" | "neutre" };
  /** Pastille de droite de la carte (priorité ou issue). */
  pastille: { libelle: string; ton: "haute" | "neutre" | "cloture" };
  filtre: Exclude<FiltreSignalement, "tous">;
  /** Ligne de statut des dossiers ouverts sans alerte. */
  statut?: string;
  joursRestants?: number;
  /** Alerte de délai légal (dossier proche de l'échéance). */
  alerteDelai?: { libelle: string; restant: string };
  /** Mention de clôture (dossiers clôturés). */
  cloture?: string;
  detail: {
    statutDossier: string;
    hash: string;
    dateDepot: string;
    canal: string;
    /** Le canal est le portail de signalement externe du groupe. */
    canalExterne: boolean;
    typologie: string;
    exposition: { libelle: string; critique: boolean };
    idAnonyme: string;
    clePublique: string;
    messages: MessageSignalement[];
    jalons: JalonEnquete[];
  };
};

export type OngletAntiCorruption = {
  libelle: string;
  /** Route réelle ; absente si l'écran n'existe pas encore. */
  href?: string;
  compteur?: string;
  compteurStyle?: "texte" | "pastille" | "succes";
  actif?: boolean;
};

export type ConsoleSignalements = {
  onglets: OngletAntiCorruption[];
  derniereSynchro: string;
  referent: string;
  signalements: Signalement[];
  /** Dossier ouvert par défaut dans le volet d'instruction. */
  selectionInitiale: string;
};
