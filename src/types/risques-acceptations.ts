/** Acceptation d'un risque (E04-08) : demande justifiée, durée limitée, approbation selon le niveau résiduel. */
export type StatutAcceptation = "requested" | "approved" | "rejected" | "revoked" | "expired" | string;

export type AcceptationRisque = {
  id: string;
  statut: StatutAcceptation;
  justification: string;
  /** Date de fin (JJ/MM/AAAA). */
  fin: string;
  /** Niveau résiduel au moment de la demande (low, moderate, high, critical), s'il est renvoyé. */
  niveau: string | null;
  demandeur: string;
  demandeLe: string;
  approbateur: string | null;
  approuveLe: string | null;
  motifRevocation: string | null;
};

export type AcceptationsRisque = {
  riskId: string;
  statutRisque: string;
  /** Niveau résiduel officiel, `null` si le risque n'est pas coté. */
  niveauResiduel: string | null;
  /** Acceptation en attente ou en vigueur. */
  courante: AcceptationRisque | null;
  historique: AcceptationRisque[];
  /** Date de fin maximale proposée (AAAA-MM-JJ, 12 mois). */
  finMax: string;
};
