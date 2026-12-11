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

/* ------------------------------------------------------------------ */
/* Écran « Mes actions » : file de travail opérationnelle               */
/* ------------------------------------------------------------------ */

/** Onglets de la file de travail. */
export type OngletFile = "a-faire" | "a-valider" | "en-retard" | "cloturees";

export type PrioriteFile = "urgente" | "haute" | "critique" | "moyenne" | "basse";

/** Nature de l'objet GRC auquel l'action est rattachée. */
export type NatureObjet = "risque" | "recommandation" | "obligation" | "deficience" | "injonction" | "politique";

/** Objet GRC à l'origine de l'action (risque, recommandation d'audit, obligation…). */
export type ObjetRattache = {
  nature: NatureObjet;
  /** Pictogramme affiché devant le libellé (ex. « 🛡️ »). */
  pictogramme: string;
  /** Libellé court de la puce (ex. « Risque R-052 »). */
  libelle: string;
  /** Précision affichée en petit (ex. « (Ransomware Core Banking) »). */
  precision?: string;
  /** Libellé complet dans le panneau de détail. */
  libelleDetail: string;
  /** Route de l'objet (ex. « /risques/R-052 »). */
  href: string;
};

/** Ton visuel de l'échéance dans la file. */
export type TonEcheance = "imminente" | "alerte" | "normale" | "retard";

/** Indicateur d'avancement affiché à droite de la ligne. */
export type SuiviFile =
  | { type: "progression"; libelle: string; valeur: number; ton: "secondary" | "primary" }
  | { type: "preuve"; libelle: string }
  | { type: "statut"; libelle: string }
  | { type: "escalade"; libelle: string };

/** Pièce justificative déjà jointe à une action. */
export type PreuveJointe = {
  nom: string;
  icone: string;
  taille: string;
  /** Mention de validation (ex. « SHA-256 eIDAS horodaté »). */
  mention: string;
  /** Vrai si la mention porte l'icône de certificat. */
  certifiee?: boolean;
};

/** Message du fil d'avancement et d'échanges d'audit. */
export type EchangeAction = {
  auteur: string;
  date: string;
  message: string;
  /** Vrai pour les messages du validateur (fond vert pâle). */
  validateur?: boolean;
};

/** Personne affichée dans le panneau de détail. */
export type IntervenantAction = { initiales: string; libelle: string };

/** Action de la file de travail « Mes actions ». */
export type ActionOperationnelle = {
  id: string;
  /** Onglets dans lesquels l'action apparaît. */
  onglets: OngletFile[];
  objet: ObjetRattache;
  priorite: PrioriteFile;
  titre: string;
  /** Titre condensé du panneau de détail. */
  titreCourt: string;
  /** Échéance affichée (ex. « 25/03/2025 (J-7 restants) »). */
  echeanceLibelle: string;
  echeance: string;
  tonEcheance: TonEcheance;
  /** Responsable affiché dans la file (ex. « M. Koffi Touré »). */
  responsable: string;
  suivi: SuiviFile;
  /** Ligne mise en évidence comme critique (fond rouge pâle, titre rouge). */
  critique?: boolean;
  /** Détail affiché dans le panneau de droite. */
  detail: {
    executant: IntervenantAction;
    validateur: IntervenantAction;
    description: string;
    avancement: number;
    debut: string;
    /** Référentiel des preuves attendues (ex. « Norme ISO 27001 / BCEAO »). */
    referentielPreuves: string;
    /** Aide du dépôt de livrable. */
    aideDepot: string;
    preuves: PreuveJointe[];
    echanges: EchangeAction[];
    /** Empreinte abrégée du journal d'intégrité. */
    hash: string;
  };
  /** Présent quand l’action vient de l’API réelle (`/actions`) : pilote les opérations du panneau. */
  api?: ExtraActionApi;
};

export type ExtraActionApi = {
  id: string;
  /** open, in-progress, blocked, closing, closed, cancelled… */
  statut: string;
  statutLibelle: string;
  accepte: boolean;
  brouillon: boolean;
  /** Je suis le responsable de l’action. */
  responsable: boolean;
  /** L’action attend mon visa (file « À valider »). */
  aValider: boolean;
  /** Échéance AAAA-MM-JJ (borne du report). */
  echeanceIso: string;
  reports: number;
  entityId: string;
  /** Preuves déjà liées à l’action (citables à la clôture). */
  preuves: { id: string; nom: string }[];
};

/** Indicateurs en tête de l'écran « Mes actions ». */
export type KpisMesActions = {
  aMaCharge: { valeur: number; prioritaires: number };
  enAttenteVisa: { valeur: number; circuit: string };
  echeancesImminentes: { valeur: number; alerte: string };
  completion: { valeur: number; libelle: string; variation: string };
};

export type MesActions = {
  kpis: KpisMesActions;
  /** Effectif de chaque onglet (toutes pages confondues). */
  compteurs: Record<OngletFile, number>;
  derniereSynchro: string;
  /** Date du jour de la session (JJ/MM/AAAA), base des filtres d'échéance. */
  dateReference: string;
  actions: ActionOperationnelle[];
};

/* ------------------------------------------------------------------ */
/* Onglets « Reports demandés » et « Suivies par moi »                  */
/* ------------------------------------------------------------------ */

/** Demande de report d’échéance soumise au valideur de l’action. */
export type DemandeReport = {
  id: string;
  titre: string;
  /** Rang du report pour cette action (un deuxième report remonte au directeur du domaine). */
  rang: number;
  demandeur: string;
  demandeLe: string;
  echeanceActuelle: string;
  echeanceDemandee: string;
  /** Écart affiché (ex. « +61 j »). */
  ecart: string;
  motif: string;
  /** Objets touchés par le report. */
  impact: string;
  /** Échéance fixée par un régulateur : décision à joindre. */
  reglementaire?: boolean;
};

export type StatutSuivi = "en-cours" | "en-retard" | "sans-responsable" | "a-demarrer";

/** Action créée ou déléguée par l’utilisateur, exécutée par une autre personne. */
export type ActionSuivie = {
  id: string;
  titre: string;
  responsable: string;
  echeance: string;
  statut: StatutSuivi;
  derniereRelance: string;
  creeeParMoi: boolean;
};

/** Palier du circuit de relance automatique. */
export type PalierRelance = { quand: string; quoi: string; ton: "normal" | "attention" | "escalade" };

export type SuiviActions = {
  reports: DemandeReport[];
  suivies: ActionSuivie[];
  relances: PalierRelance[];
  /** Action orpheline à réaffecter (départ du responsable), le cas échéant. */
  orpheline?: { id: string; motif: string };
};
