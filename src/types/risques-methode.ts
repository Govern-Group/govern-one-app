/** Méthode d'évaluation des risques (jeu de paramètres `risk-method.<entité>`) : échelles, matrice et critères d'impact. */

export type NiveauMethode = "low" | "moderate" | "high" | "critical";

export type EchelonMethode = { libelle: string; definition: string };

export type DimensionImpact = "financial" | "operational" | "regulatory" | "reputational" | "human" | "continuity";

export type StatutVersionMethode = "draft" | "awaiting-approval" | "scheduled" | "active" | "superseded" | "rejected";

export type VersionMethode = {
  cle: string;
  version: number;
  statut: StatutVersionMethode;
  avertissement: string | null;
  probabilite: EchelonMethode[];
  impact: EchelonMethode[];
  /** `matrice[p - 1][i - 1]` : niveau pour la probabilité p et l'impact i. */
  matrice: NiveauMethode[][];
  criteres: Partial<Record<DimensionImpact, string[]>>;
  empreinte: string;
  dateEffet: string | null;
  motif: string | null;
  approbationsRequises: number;
  approbations: number;
  /** Rédigée par le système (gabarit) : pas de conflit de séparation des tâches pour l'approbateur. */
  gabarit: boolean;
  /** Valeurs brutes du jeu (base d’une nouvelle version : les clés inconnues sont conservées). */
  brut?: Record<string, unknown>;
};

export type MethodeEntite = {
  entiteId: string;
  entite: string;
  racine: boolean;
  /** `own` : méthode propre ; `inherited` : celle d'un parent ; `none` : aucune méthode approuvée. */
  mode: "own" | "inherited" | "none";
  sourceEntite: string | null;
  versionActive: number | null;
  versionBrouillon: number | null;
  aMigrer: number;
  active: VersionMethode | null;
  brouillon: VersionMethode | null;
  /** Clé du jeu `risk-method.<entité>` (mode API). */
  cle?: string;
  /** Méthode en vigueur héritée d’une entité parente (`GET /risks/methods/effective`). */
  heritee?: VersionMethode | null;
};

export type MethodesEvaluation = {
  entites: MethodeEntite[];
  /** L'utilisateur peut approuver (`risks.method.approve`). */
  peutApprouver: boolean;
  /** Gabarit 5×5 de départ (`GET /risks/methods/template`), pour une entité sans méthode. */
  gabarit?: VersionMethode | null;
};

/** Formulaire de cotation d'un risque (`GET /risks/{id}/assessments/form`). */
export type FormulaireCotation =
  | {
      disponible: true;
      riskId: string;
      methode: { cle: string; version: number; probabilite: EchelonMethode[]; impact: EchelonMethode[]; matrice: NiveauMethode[][]; criteres: Partial<Record<DimensionImpact, string[]>> };
      controles: { id: string; libelle: string; etat: string }[];
      /** Résiduel proposé à partir du meilleur contrôle (si fourni par l'API). */
      proposition: { probabilite: number; impact: number } | null;
      cotationCourante: string | null;
      cotationEnAttente: string | null;
      devise: string;
    }
  | { disponible: false; motif: string };
