import type { FilialeId, NiveauRisque } from "./commun";
import type { ProprietaireRisque, TendanceRisque } from "./risques";

export type StatutPhase = "terminee" | "en-cours" | "a-venir";

export type PhaseCampagne = { libelle: string; description: string; debut: string; fin: string; statut: StatutPhase; responsable: string };

export type CampagneRevue = {
  id: string;
  libelle: string;
  periode: string;
  statut: "en-cours" | "cloturee";
  risques: number;
  /** Taux de revues validées (en %). */
  taux: number;
  reevaluations: number;
  validation?: string;
};

export type StatutRevue = "soumise" | "validee";

/** Revue d'un risque du registre dans la campagne en cours. */
export type RevueRisque = {
  risqueId: string;
  libelle: string;
  proprietaire: ProprietaireRisque;
  entites: FilialeId[];
  niveau: NiveauRisque;
  score: number;
  tendance: TendanceRisque;
  dateRevue: string;
  statut: StatutRevue;
  commentaire: string;
};

export type CampagneEnCours = {
  campagne: CampagneRevue;
  historique: CampagneRevue[];
  phases: PhaseCampagne[];
  revues: RevueRisque[];
  echeance: string;
  joursRestants: number;
  parProprietaire: { proprietaire: ProprietaireRisque; total: number; validees: number }[];
  parEntite: { id: FilialeId; libelle: string; total: number; validees: number }[];
  synthese: { total: number; validees: number; soumises: number; aggraves: number; ameliores: number };
};
