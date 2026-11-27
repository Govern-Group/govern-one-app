import type { FilialeId } from "./commun";
import type { CategorieRisqueId, ProprietaireRisque } from "./risques";

export type FrequenceKri = "Quotidienne" | "Hebdomadaire" | "Mensuelle" | "Trimestrielle";

/** Sens défavorable : « hausse » quand une valeur élevée est mauvaise, « baisse » quand une valeur faible l'est. */
export type SensKri = "hausse" | "baisse";

/** `non-mesure` : échéance de saisie dépassée sans mesure (API réelle), jamais Vert. */
export type StatutKri = "normal" | "vigilance" | "alerte" | "non-mesure";

/** Indicateur clé de risque tel que stocké dans le référentiel. */
export type Kri = {
  code: string;
  libelle: string;
  risqueId: string;
  categorie: CategorieRisqueId;
  proprietaireId: string;
  entite: FilialeId;
  frequence: FrequenceKri;
  unite: string;
  sens: SensKri;
  seuilVigilance: number;
  /** Limite de tolérance validée par le Comité des Risques. */
  seuilAlerte: number;
  /** Six dernières mesures (oct. 2024 → mars 2025), la dernière étant la valeur courante. */
  historique: number[];
  source: string;
  collecte: "Automatique" | "Manuelle";
  derniereMesure: string;
  /** Mesure transmise dans le délai de collecte attendu. */
  aTemps: boolean;
  commentaire?: string;
};

/** Indicateur enrichi pour l'affichage (statut calculé, propriétaire, risque lié). */
export type KriDetaille = Kri & {
  statut: StatutKri;
  valeur: number;
  /** Variation par rapport à la mesure précédente, en %. */
  variation: number;
  proprietaire: ProprietaireRisque;
  risqueLibelle: string;
  /** Référence affichée du risque lié (RSK-000001) quand `risqueId` est un identifiant technique. */
  risqueReference?: string;
  categorieLibelle: string;
  entiteLibelle: string;
  /** Données propres à l'API réelle (absentes en maquette). */
  api?: KriApi;
};

/** Cycle de vie et saisie d'un KRI de l'API (`/kris`). */
export type KriApi = {
  id: string;
  /** draft (seuils à approuver), active, archived. */
  etat: string;
  versionSeuils: number | null;
  /** Fins de période des mesures affichées (JJ/MM/AAAA), alignées sur `historique`. */
  periodes: string[];
  /** Mesures détaillées, de la plus récente à la plus ancienne. */
  mesures: { id: string; periode: string; valeur: number | null; statut: StatutKri; commentaire: string | null; saisiePar: string; version: number }[];
  /** Fin de la prochaine période à mesurer (AAAA-MM-JJ), si connue. */
  prochainePeriode: string | null;
  plage: { min?: number; max?: number } | null;
  /** Valeurs actuelles, pour le formulaire de modification. */
  valeurs: { name: string; formula: string; source: string; ownerId: string };
};

export type TableauKri = {
  kris: KriDetaille[];
  /** Responsables possibles (API réelle). */
  responsables?: { value: string; label: string }[];
  periodes: string[];
  synthese: { total: number; automatiques: number; alertes: number; vigilances: number; aTemps: number; tauxCollecte: number; /** Non mesurés ou Brouillon (API réelle). */ nonMesures?: number };
};
