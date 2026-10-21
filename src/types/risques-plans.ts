import type { NiveauRisque } from "./commun";
import type { ActionTraitement, CategorieRisqueId, ProprietaireRisque } from "./risques";

/** Stratégie de traitement COSO ERM. */
export type StrategieTraitement = "reduire" | "transferer" | "eviter";

export type StatutPlan = "urgence" | "retard" | "en-cours" | "a-definir";

export type PlanTraitement = {
  id: string;
  risqueId: string;
  risqueLibelle: string;
  categorie: CategorieRisqueId;
  categorieLibelle: string;
  proprietaire: ProprietaireRisque;
  niveau: NiveauRisque;
  score: number;
  /** Score résiduel visé à l'issue du plan. */
  scoreCible: number;
  strategie: StrategieTraitement;
  statut: StatutPlan;
  avancement: number;
  echeance: string;
  retardJours?: number;
  /** Budget alloué, en millions de FCFA. */
  budget: number;
  actions: ActionTraitement[];
};

export type PortefeuillePlans = {
  plans: PlanTraitement[];
  synthese: { total: number; urgences: number; retards: number; aDefinir: number; avancementMoyen: number; budget: number; actions: number };
};
