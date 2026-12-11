/** Indicateur en tête de la bibliothèque des preuves. */
export type KpiPreuves = {
  libelle: string;
  icone: string;
  /** Classes de la pastille d'icône (fond + couleur). */
  ton: "primary" | "secondary" | "secondary-alt" | "tertiary";
  valeur: string;
  unite: string;
  note: string;
};

/** Dossier réglementaire du plan de classement (arborescence à deux niveaux). */
export type DossierPreuves = {
  id: string;
  libelle: string;
  nombre: number;
  /** Titre et sous-titre de l'en-tête du tableau quand le dossier est sélectionné. */
  titre: string;
  sousTitre: string;
  sousDossiers?: DossierPreuves[];
};

/** Étiquette affichée sous le nom d'une pièce. */
export type EtiquettePiece = {
  type: "gel" | "expiration" | "sequestre" | "confidentiel" | "neutre" | "officiel";
  libelle: string;
};

/** Objet GRC auquel une pièce est rattachée. */
export type ObjetLiePiece = { libelle: string; href: string };

export type ValiditePiece = {
  date: string;
  note: string;
  ton: "normal" | "imminente" | "conforme" | "neutre";
};

/** Pièce probatoire archivée dans le coffre-fort numérique. */
export type PiecePreuve = {
  id: string;
  dossierId: string;
  nom: string;
  icone: string;
  iconeTon: "tertiary" | "secondary";
  etiquettes: EtiquettePiece[];
  type: string;
  version: string;
  objetsLies: ObjetLiePiece[];
  validite: ValiditePiece;
  proprietaire: { nom: string; role: string };
  sha256: string;
  /** Pièce sous gel de conservation (séquestre légal). */
  gelee: boolean;
  /** Statuts d'intégrité couverts (filtre « Statut d'intégrité »). */
  statuts: StatutIntegrite[];
};

export type StatutIntegrite = "verifiee" | "worm" | "sequestre" | "a-renouveler";

/** Options des listes du formulaire de versement. */
export type FormulaireVersement = {
  typesPreuve: string[];
  dossiersCibles: { id: string; libelle: string }[];
  objetsParDefaut: { libelle: string; ton: "primary" | "secondary" | "neutre" }[];
  periode: { debut: string; fin: string };
  /** Utilisateur connecté, propriétaire des pièces versées. */
  versePar: { nom: string; role: string };
};

export type BibliothequePreuves = {
  kpis: KpiPreuves[];
  nombreDossiersRacines: number;
  dossiers: DossierPreuves[];
  /** Dossier ouvert par défaut. */
  dossierActif: string;
  stockage: { pourcentage: number; libelle: string; horodatage: string };
  pieces: PiecePreuve[];
  /** Types proposés au filtre (valeur = type porté par la pièce). */
  typesDocument: { valeur: string; libelle: string }[];
  statutsIntegrite: { valeur: StatutIntegrite; libelle: string }[];
  dernierScellement: string;
  /** Nombre de pages de la pagination du dossier actif. */
  pages: number;
  formulaire: FormulaireVersement;
};

/* ------------------------------------------------------------------ */
/* Onglets Demandes, Documents, Validité, Conservation                  */
/* ------------------------------------------------------------------ */

export type TonSuivi = "info" | "warning" | "danger-soft" | "success" | "muted";

/** Demande de preuve adressée à une personne interne ou à un tiers (lien sécurisé). */
export type DemandePreuve = {
  ref: string;
  titre: string;
  envoyeeLe: string;
  externe: boolean;
  destinataire: string;
  /** Objet que la preuve justifiera. */
  pour: string;
  echeance: string;
  statut: string;
  ton: TonSuivi;
  /** Réponse reçue, à vérifier avant classement. */
  reponse?: { recueLe: string; fichier: string; controles: string; message: string; lien: string };
};

export type VersionDocument = { version: string; date: string; auteur: string; note: string };

/** Document de la GED : versions figées, verrou d’édition, droits d’accès. */
export type DocumentGed = {
  id: string;
  titre: string;
  icone: string;
  dossier: string;
  version: string;
  proprietaire: string;
  modifieLe: string;
  statut: string;
  ton: TonSuivi;
  verrouPar?: string;
  versions: VersionDocument[];
  acces: { qui: string; droit: string }[];
};

/** Ligne commune de l’onglet Validité (données de démonstration ou réelles). */
export type LigneValidite = {
  id: string;
  titre: string;
  type: string;
  objet: string;
  echeance: string;
  dans: string;
  urgent: boolean;
  responsable: string;
  statut: string;
  ton: TonSuivi;
};

export type RegleConservation = { categorie: string; duree: string; base: string; volume: string; statut: string; ton: TonSuivi };
export type GelConservation = { ref: string; motif: string; objets: number; poseLe: string; posePar: string };

export type GedEtConservation = {
  demandes: DemandePreuve[];
  dossiersGed: { libelle: string; nombre: number }[];
  documents: DocumentGed[];
  validite: LigneValidite[];
  retention: RegleConservation[];
  gels: GelConservation[];
  purge: { lot: string; pieces: number; categorie: string; echue: string };
};
