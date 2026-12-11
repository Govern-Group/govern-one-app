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
  /** Référence lisible du risque (mode API ; `risqueId` reste l’identifiant de route). */
  risqueReference?: string;
  /** Budget alloué, en millions de FCFA. */
  budget: number;
  actions: ActionTraitement[];
};

export type PortefeuillePlans = {
  /** Données de l’API : prochaines échéances triées par date, pas de budget. */
  reel?: boolean;
  plans: PlanTraitement[];
  /** Risques élevés ou critiques évalués qui n’ont aucun plan en cours (mode API). */
  sansPlan?: { id: string; reference: string }[];
  synthese: { total: number; urgences: number; retards: number; aDefinir: number; avancementMoyen: number; budget: number; actions: number };
};

/* Mode API : plans d'un risque (`GET /risks/{id}/plans`) et actions E08 rattachées. */

export type OptionPlan = "reduce" | "transfer" | "avoid";

export type ActionPlanReelle = { id: string; titre: string; responsable: string; echeance: string; statut: string; avancement: number; retardJours: number };

export type PlanRisqueReel = {
  id: string;
  /** Statut API : `draft`, `active`, `closed`, `cancelled`… */
  statut: string;
  option: OptionPlan;
  description: string;
  cible: { probabilite: number; impact: number } | null;
  actionIds: string[];
  actions: ActionPlanReelle[];
  creeLe: string;
  motifAnnulation: string | null;
};

/** Contexte du bloc « Plan de traitement » de la fiche (mode API). */
export type PlansRisqueReels = {
  riskId: string;
  entityId: string;
  /** Plan en cours (Brouillon ou actif), s'il existe. */
  courant: PlanRisqueReel | null;
  historique: PlanRisqueReel[];
  /** Résiduel officiel (pour proposer une cible), `null` si le risque n'est pas coté. */
  residuel: { probabilite: number; impact: number } | null;
  statutRisque: string;
  responsables: { id: string; nom: string }[];
};
