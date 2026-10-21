import type { FilialeId } from "./commun";
import type { CategorieRisqueId, ProprietaireRisque } from "./risques";

export type FrequenceKri = "Quotidienne" | "Hebdomadaire" | "Mensuelle" | "Trimestrielle";

/** Sens défavorable : « hausse » quand une valeur élevée est mauvaise, « baisse » quand une valeur faible l'est. */
export type SensKri = "hausse" | "baisse";

export type StatutKri = "normal" | "vigilance" | "alerte";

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
  categorieLibelle: string;
  entiteLibelle: string;
};

export type TableauKri = {
  kris: KriDetaille[];
  periodes: string[];
  synthese: { total: number; automatiques: number; alertes: number; vigilances: number; aTemps: number; tauxCollecte: number };
};
