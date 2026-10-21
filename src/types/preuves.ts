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
