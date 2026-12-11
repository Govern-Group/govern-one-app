import type { FilialeId, NiveauRisque } from "./commun";

/** Catégories du registre des risques (référentiel COSO ERM / Bâle). */
export type CategorieRisqueId = "op" | "jur" | "cyber" | "credit" | "gouv" | "aml";

export type CategorieRisque = { id: CategorieRisqueId; libelle: string };

/** Cotation probabilité × impact sur la matrice 5 × 5. */
export type Cotation = {
  probabilite: number;
  impact: number;
  /** Score sur 25 (peut être normalisé, cf. R-052). */
  score: number;
  niveau: NiveauRisque;
};

export type TendanceRisque = "hausse" | "stable" | "baisse";

/** Ton visuel du statut du plan de traitement dans le registre. */
export type TonPlan = "conforme" | "neutre" | "alerte";

/** Propriétaire d'un risque (collaborateur de l'organisation enrichi pour l'affichage). */
export type ProprietaireRisque = {
  utilisateurId: string;
  initiales: string;
  /** Nom affiché (ex. « M. Koffi Touré »). */
  nom: string;
  /** Fonction abrégée (ex. « CISO • Sécurité SI »). */
  fonction: string;
  /** Libellé dans le filtre du registre (ex. « Mariama Ba (LCB-FT) »). */
  libelleFiltre: string;
  /** Libellé court entre parenthèses (ex. « CISO »). */
  role: string;
};

export type Risque = {
  /** Identifiant d'URL (code du mock, `_id` de l'API). */
  id: string;
  /** Référence affichée (ex. « RSK-000042 ») ; à défaut, `id`. */
  reference?: string;
  libelle: string;
  description: string;
  categorie: CategorieRisqueId;
  /** Libellé de catégorie tel qu'affiché dans le registre (ex. « Opérationnel / Tiers »). */
  categorieLibelle: string;
  proprietaireId: string;
  /** Entités du Groupe dans le périmètre du risque (le siège de Dakar porte le registre consolidé). */
  entites: FilialeId[];
  inherent: Cotation;
  residuel: Cotation;
  tendance: TendanceRisque;
  controles: number;
  controlesEfficaces: number;
  plan: { libelle: string; ton: TonPlan };
  /** Score résiduel au-delà du plafond toléré par le Conseil d'Administration. */
  depassementAppetence?: boolean;
  /** Risque clé suivi par le Comité des Risques (affiché en tête du registre). */
  risqueCle?: boolean;
  derniereRevue: string;
  prochaineRevue: string;
  /** Indicateur clé principal (vue cartographie). */
  kri?: { libelle: string; detail: string; alerte: boolean };
  /** Plan d'atténuation résumé (vue cartographie). */
  attenuation?: { libelle: string; urgent: boolean };
};

/** Risque enrichi de son propriétaire, prêt à l'affichage. */
export type RisqueDetaille = Risque & { proprietaire: ProprietaireRisque };

export type EntiteFiltre = { id: FilialeId | "groupe"; libelle: string };

/* ------------------------------------------------------------------ */
/* Registre                                                            */
/* ------------------------------------------------------------------ */

export type OngletRisques = {
  id: "registre" | "cartographie" | "kri" | "incidents" | "plans" | "campagnes" | "methode" | "scenarios";
  libelle: string;
  icone: string;
  href?: string;
  compteur?: number;
};

export type SyntheseRegistre = {
  totalPrecedent: number;
  seuilCritiques: number;
  couverture: { taux: string; variation: string; risquesCouverts: number };
  campagne: { libelle: string; taux: string; cloture: string; revuesEnCours: number; echeance: string };
  synchronisation: string;
  session: string;
};

/* ------------------------------------------------------------------ */
/* Cartographie                                                        */
/* ------------------------------------------------------------------ */

/** Ton d'une case des cartes thermiques 5 × 5. */
export type TonCase = "blanc" | "gris-clair" | "gris" | "gris-fonce" | "vert" | "vert-fort" | "rose" | "alerte" | "critique-contour" | "critique";

export type CaseCarte = { nombre: number; ton: TonCase };

export type RepartitionCarte = { critique: number; eleve: number; modere: number; faible: number };

export type CarteThermique = {
  /** Lignes de probabilité 5 → 1, colonnes d'impact 1 → 5. */
  lignes: CaseCarte[][];
  repartition: RepartitionCarte;
  /** Écarts par rapport à la carte inhérente (carte résiduelle). */
  ecarts?: RepartitionCarte;
};

export type Cartographie = {
  referentiel: string;
  periode: string;
  perimetre: string;
  categorie: string;
  seuilAppetence: number;
  kpis: {
    inherentsCritiques: number;
    total: number;
    partCritiques: string;
    residuelsCritiques: number;
    attenuationCritiques: string;
    efficaciteControles: string;
    controlesEvalues: number;
    depassements: number;
  };
  attenuationBrute: string;
  inherent: CarteThermique;
  residuel: CarteThermique;
  /** Case résiduelle sélectionnée par défaut (probabilité, impact). */
  selection: { probabilite: number; impact: number };
  methodologie: string;
  horodatage: string;
  /** Mode API : libellé de niveau de chaque case selon la méthode (`[p - 1][i - 1]`), au lieu des seuils de score des maquettes. */
  niveauxCases?: string[][];
  /** Mode API : état de l’appétit au risque, au lieu du seuil de score du Conseil des maquettes. */
  appetence?: { libelle: string; actif: boolean };
  /** Mode API : libellés des échelons de la méthode (de 1 à 5). */
  axes?: { probabilite: string[]; impact: string[] };
  /** Mode API : risques non évalués, à migrer, brouillons. */
  compteurs?: { nonEvalues: number; aMigrer: number; brouillons: number };
  /** Niveau de la méthode par case résiduelle, ligne 0 = probabilité 5 (mode API). */
  niveauxResiduels?: ("faible" | "modere" | "eleve" | "critique")[][];
  /** Méthode de la carte (API réelle) : désigne une case pour `/risks/heatmap/risks`. */
  methodeCarte?: { cle: string; version: number };
};

/* ------------------------------------------------------------------ */
/* Fiche détaillée                                                     */
/* ------------------------------------------------------------------ */

export type KriRisque = {
  code: string;
  libelle: string;
  statut: string;
  alerte: boolean;
  valeur: string;
  unite: string;
  debut: string;
  fin: string;
  seuil: string;
  /** Points de la courbe (x de 10 à 310, y de 0 à 64). */
  points: [number, number][];
  /** Ordonnée de la ligne de seuil. */
  seuilY: number;
  /** Indices des points mis en évidence (gris) et du dernier point. */
  pointsNeutres: number[];
  pointsAlerte: number[];
  tendance: string;
  tendanceIcone: string;
  note: string;
  pied: string;
  piedAlerte: boolean;
  lien: string;
};

export type PrioriteAction = "Urgente" | "Haute" | "Normale";

export type ActionTraitement = {
  id: string;
  priorite: PrioriteAction;
  titre: string;
  responsable: string;
  echeance: string;
  avancement: number;
  statut: string;
};

export type ControleLie = {
  id: string;
  libelle: string;
  efficacite: string;
  ton: "efficace" | "partiel";
  dernierTest: string;
  resultat: string;
  deficience?: string;
};

export type ExigenceLiee = {
  source: string;
  sourceTon: "primary" | "neutral";
  statut: string;
  statutTon: "conforme" | "en-cours";
  statutIcone: string;
  reference: string;
  description: string;
};

export type EvenementAudit = { horodatage: string; ton: "error" | "secondary" | "outline"; texte: string; valeur?: string; auteur?: string; suite?: string };

export type EvaluationTexte = {
  probabilite: string;
  impact: string;
  /** Libellé de la note d'impact (ex. « 5/5 » ou « Critique maintenu »). */
  impactNote: string;
  probabiliteNote: string;
  argumentaire: string;
  qualification: string;
};

export type FicheRisque = {
  /** Méthode ayant servi à la cotation officielle (mode API), affichée à la place du référentiel des maquettes. */
  methode?: string;
  risque: RisqueDetaille;
  entite: string;
  secteur: string;
  /** Texte du titre principal (peut être plus explicite que le libellé du registre). */
  titre: string;
  alerte?: { plafond: number; notification: string; escalade: string };
  inherentTexte: EvaluationTexte;
  residuelTexte: EvaluationTexte & { attenuation: string; impactAffiche: string; impactUnite: string };
  kris: KriRisque[];
  plan: { objectif: string; avancement: number; dateCible: string; budget: string; actions: ActionTraitement[] };
  controlesDescription: string;
  controlesLies: ControleLie[];
  exigences: ExigenceLiee[];
  journal: EvenementAudit[];
  sceau: string;
};
