/** Types du registre des décisions et mandats issus des séances des instances délibérantes. */
import type { InstanceId } from "./gouvernance";

export type TypeDecision = "decision" | "mandat" | "resolution" | "recommandation";

/** Statut d'exécution saisi ; « en retard » est déduit de l'échéance à la date de référence. */
export type StatutSaisi = "a-lancer" | "en-cours" | "executee";
export type StatutExecution = StatutSaisi | "en-retard";

/** Séance délibérante d'origine d'une décision. */
export type SeanceOrigine = {
  reference: string;
  instance: InstanceId;
  titre: string;
  /** Date ISO (AAAA-MM-JJ). */
  date: string;
};

export type VoteDecision = { pour: number; contre: number; abstention: number; mention: string };

export type Mandataire = { nom: string; fonction: string; initiales: string };

export type Livrable = { libelle: string; fait: boolean };

export type Jalon = { libelle: string; /** Date ISO. */ date: string; fait: boolean };

export type PreuveDecision = { reference: string; nom: string; icone: string; /** Date ISO. */ date: string };

export type EvenementDecision = { /** Horodatage « JJ/MM/AAAA HH:mm ». */ horodatage: string; auteur: string; libelle: string; icone: string };

export type LiensDecision = {
  actions: { id: string; libelle: string }[];
  risques: { id: string; libelle: string }[];
  politiques: { code: string; titre: string }[];
};

export type Decision = {
  reference: string;
  intitule: string;
  type: TypeDecision;
  /** Référence de la séance d'origine. */
  seance: string;
  porteur: string;
  mandataire: Mandataire;
  /** Échéance d'exécution (date ISO). */
  echeance: string;
  statut: StatutSaisi;
  /** Avancement d'exécution (%). */
  avancement: number;
  texte: string;
  vote: VoteDecision;
  livrables: Livrable[];
  jalons: Jalon[];
  preuves: PreuveDecision[];
  historique: EvenementDecision[];
  liens: LiensDecision;
};

export type RegistreDecisions = {
  /** Date de référence du registre (date ISO) : calcul des retards et des échéances. */
  dateReference: string;
  /** Horizon des échéances proches (jours). */
  horizonJours: number;
  instances: { id: InstanceId; libelle: string; court: string }[];
  types: { id: TypeDecision; libelle: string }[];
  statuts: { id: StatutExecution; libelle: string }[];
  seances: SeanceOrigine[];
  decisions: Decision[];
  registre: { identifiant: string; mention: string };
};
