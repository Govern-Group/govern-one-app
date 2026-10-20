import type { FilialeId, NiveauRisque } from "./commun";

/** Compteurs affichés dans les onglets du module Contrôle interne. */
export type CompteursControleInterne = {
  controles: number;
  tests: number;
  /** Libellé du badge de l'onglet « Plan de tests » (ex. « 34 tests T1/T2 »). */
  testsLibelle: string;
  deficiences: number;
  csa: number;
};

/* ------------------------------------------------------------------ */
/* Plan de tests                                                       */
/* ------------------------------------------------------------------ */

export type Trimestre = "T1" | "T2" | "T3" | "T4";

export type TonStatutTest = "warning" | "success" | "danger" | "neutral";

/** Test de contrôle planifié dans la campagne annuelle. */
export type TestControle = {
  /** Identifiant court affiché sur la carte (ex. « CTRL-TEST-042 »). */
  code: string;
  statut: { libelle: string; ton: TonStatutTest };
  titre: string;
  /** Identifiant du testeur (src/mocks/data/organisation.ts). */
  testeurId: string;
  /** Ton de la pastille d'initiales. */
  avatarTon: "primary" | "secondary" | "neutral";
  /** Échéance ou date de clôture affichée en pied de carte. */
  echeance: string;
  echeanceEnRetard?: boolean;
  trimestre: Trimestre;
  /** Taille d'échantillon (badge de la carte active). */
  echantillon?: string;
};

export type AvancementCampagne = {
  libelle: string;
  pourcentage: number;
  segments: { libelle: string; legende: string; nombre: number; pourcentage: number; ton: "secondary" | "warning" | "outline" | "error" }[];
};

export type RepartitionConstats = {
  titre: string;
  tauxConformite: { valeur: string; variation: string };
  deficiencesOuvertes: { valeur: number; detail: string };
};

export type ConstatEchantillon = "conforme" | "exception";

/** Écriture comptable testée dans l'échantillon. */
export type ElementEchantillon = {
  reference: string;
  dateValeur: string;
  montant: string;
  libelle: string;
  constat: ConstatEchantillon;
  /** Observation complète (info-bulle). */
  observationComplete: string;
  observation: string;
  preuve: string;
};

export type CoteEfficacite = "efficace" | "partiel" | "inefficace";

export type OptionConclusion = {
  cote: CoteEfficacite;
  badge: string;
  titre: string;
  description: string;
  pied: string;
};

export type VisaTest = {
  initiales: string;
  nom: string;
  statut: string;
  role: string;
  appose: boolean;
};

/** Exécution détaillée d'un test (fiche de droite). */
export type ExecutionTest = {
  code: string;
  reference: string;
  statut: string;
  niveau: string;
  titre: string;
  informations: { libelle: string; valeur: string; accent?: boolean }[];
  description: string;
  objectif: string;
  periodicite: string;
  population: string;
  etapes: { numero: number; texte: string; faite: boolean }[];
  echantillon: {
    sousTitre: string;
    taille: number;
    parPage: number;
    tauxAnomalie: string;
    elements: ElementEchantillon[];
  };
  conclusion: {
    options: OptionConclusion[];
    retenue: CoteEfficacite;
    synthese: string;
  };
  deficience: { code: string; risque: string; description: string };
  visas: VisaTest[];
  pied: { reference: string; hash: string; horodatage: string };
};

export type PlanTests = {
  campagne: string;
  tests: TestControle[];
  testActif: string;
  avancement: AvancementCampagne;
  constats: RepartitionConstats;
  execution: ExecutionTest;
};

/* ------------------------------------------------------------------ */
/* Matrice risques-contrôles (RCM)                                     */
/* ------------------------------------------------------------------ */

/** Contrôle de la bibliothèque (colonne de la matrice). */
export type ControleRcm = {
  id: string;
  libelle: string;
  /** Niveau et nature (ex. « L2 • Auto »). */
  nature: string;
};

export type CelluleRcm =
  | { type: "efficace"; taux: number }
  | { type: "partiel"; taux: number; icone: string }
  | { type: "deficient"; taux: number; titre: string }
  | { type: "absent"; icone: "close" | "warning"; titre: string }
  | { type: "non-applicable" }
  | { type: "tiret" }
  | { type: "vide" };

export type CategorieRcm = "cyber" | "lcb-ft" | "gouvernance" | "reglementaire" | "tiers";

/** Ligne de la matrice : un risque et sa couverture par les contrôles. */
export type RisqueRcm = {
  /** Identifiant du risque (fiche : /risques/<id>). */
  id: string;
  libelle: string;
  macroProcessus: string;
  categorie: CategorieRcm;
  filiales: FilialeId[];
  urgent?: boolean;
  /** Couleur de la barre verticale devant la référence. */
  barre: "error" | "primary" | "secondary";
  inherent: { niveau: NiveauRisque; score: string };
  residuel: { niveau: NiveauRisque; score: string; ton: "error" | "neutral" | "secondary" };
  couverture:
    | { type: "orphelin"; libelle: string }
    | { type: "couvert" | "partiel"; libelle: string; icone: string };
  cellules: Record<string, CelluleRcm>;
};

export type InspectionRcm = {
  risqueId: string;
  badge: string;
  badgeTon: "error" | "warning" | "secondary";
  titre: string;
  confiance: string;
  /** Paragraphe : texte libre avec segments mis en gras. */
  segments: { texte: string; style?: "gras" | "attenue" }[];
};

export type KpisRcm = {
  risquesCartographies: { valeur: number; total: number; pourcentage: string };
  risquesCouverts: { valeur: number; couverture: string; pourcentage: number };
  orphelins: { valeur: number; libelle: string; reference: string; risqueId: string };
  efficacite: { valeur: string; ratio: string; efficaces: number; partiels: number; deficients: number };
  automatisation: { automatises: number; manuels: number };
};

export type MatriceRcm = {
  kpis: KpisRcm;
  controles: ControleRcm[];
  risques: RisqueRcm[];
  totalRisques: number;
  totalPages: number;
  inspections: InspectionRcm[];
  pied: { horodatage: string; reference: string; hash: string };
};
