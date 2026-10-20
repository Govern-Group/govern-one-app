export type StatutAction = "en-retard" | "urgent" | "planifie" | "en-cours" | "a-lancer" | "termine";

/** Action de remédiation ou de conformité assignée à un collaborateur. */
export type Action = {
  id: string;
  titre: string;
  /** Icône Material Symbols illustrant la nature de l'action. */
  icone: string;
  /** Collaborateur assigné (identifiant dans organisation). */
  assigneId: string;
  /** Nom abrégé affiché (ex. « M. Diallo »). */
  assigne: string;
  echeance: string;
  statut: StatutAction;
  /** Libellé du statut tel qu'affiché (ex. « En retard de 4j »). */
  statutLibelle: string;
};
