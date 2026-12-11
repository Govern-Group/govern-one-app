import type { NiveauRisque } from "./commun";

/** Catégorie d'un tiers (filtre « type » du registre). */
export type CategorieTiers = "it-cloud" | "distributeurs" | "bpo" | "partenaires-financiers" | "conseil-audit";

export type StatutTiers = "sous-surveillance" | "approuve" | "revue-echue" | "en-due-diligence";

/** Échéance de la prochaine revue périodique. */
export type ProchaineRevue = {
  date: string;
  delai: string;
  /** « proche » : échéance sous 30 jours ; « retard » : revue échue. */
  alerte: "normale" | "proche" | "retard";
};

export type EtatDueDiligence = "valide" | "attente" | "expire";

export type PointChecklist = {
  libelle: string;
  etat: "conforme" | "reserve" | "non-conforme";
  resultat: string;
};

export type PilierEvaluation = {
  libelle: string;
  score: number;
  appreciation: string;
  ton: "fort" | "optimal" | "alerte" | "modere";
};

export type ContratTiers = {
  titre: string;
  reference: string;
  expiration: string;
  droitAudit: string;
  droitAuditConforme: boolean;
  preavisReversibilite: string;
  garantieSla: string;
  dernierTestPca: string;
};

export type AlerteTiers = {
  date: string;
  categorie: string;
  texte: string;
  ton: "critique" | "positif" | "neutre";
};

export type EtapeValidation = { libelle: string; etat: "valide" | "bloquee" | "a-venir" };

export type CircuitValidation = {
  visa: string;
  visaTon: "provisoire" | "accorde" | "suspendu";
  etapes: EtapeValidation[];
  resolution?: string;
};

/** Dossier d'inspection affiché dans le volet de droite. */
export type DossierTiers = {
  badge: string;
  entite: string;
  statutPrudentiel: string;
  statutTon: "surveillance" | "approuve" | "alerte" | "neutre";
  checklist: PointChecklist[];
  piliers: PilierEvaluation[];
  nombreQuestions: number;
  contrat: ContratTiers;
  alertes: AlerteTiers[];
  circuit: CircuitValidation;
};

/** Tiers (prestataire, sous-traitant, distributeur…) inscrit au registre TPRM. */
export type Tiers = {
  id: string;
  /** Identifiant affiché (ex. « TIER-ID #4092 »). */
  numero: string;
  initiales: string;
  nom: string;
  service: string;
  /** Prestataire de services essentiels (externalisation critique). */
  psee: boolean;
  type: string;
  categorie: CategorieTiers;
  juridiction: string;
  /** Mention complémentaire (ex. clause BCR) et son info-bulle. */
  juridictionNote?: { libelle: string; info: string };
  horsUemoa: boolean;
  niveau: NiveauRisque;
  score: number;
  statut: StatutTiers;
  prochaineRevue: ProchaineRevue;
  dueDiligence: { libelle: string; etat: EtatDueDiligence };
  dueDiligenceEchue: boolean;
  reserveLcbFt: boolean;
  /** Jeton du questionnaire externe envoyé au tiers, s'il y en a un. */
  questionnaireToken?: string;
  dossier: DossierTiers;
};

export type KpisTiers = {
  actifs: number;
  psee: number;
  nouveauxAnnee: number;
  risqueEleve: number;
  sousPlanAttenuation: number;
  dueDiligencesEnCours: number;
  annuelles: number;
  initiales: number;
  delaiMoyenJours: number;
  revuesEchues: number;
};

export type OptionCategorie = { valeur: CategorieTiers | "tous"; libelle: string; nombre: number };

export type RegistreTiers = {
  kpis: KpisTiers;
  categories: OptionCategorie[];
  tiers: Tiers[];
  /** Effectifs des filtres rapides sur l'ensemble du registre. */
  filtresRapides: { echues: number; horsUemoa: number; reservesLcbFt: number };
  /** Tiers inspecté à l'ouverture de l'écran. */
  tiersSelectionne: string;
  lignesParPage: number;
  totalPages: number;
  rappel: { titre: string; texte: string };
  certification: { texte: string; horodatage: string; hash: string; instance: string };
};

/* ------------------------------------------------------------------ */
/* Onglets Due diligences, Questionnaires, Contrats & SLA, Alertes      */
/* ------------------------------------------------------------------ */

export type TonTiers = "info" | "warning" | "danger-soft" | "success" | "muted";

export type CarteDueDiligence = { ref: string; tiers: string; type: string; avancement: number; qui: string; badge: string; ton: TonTiers };
export type ColonneDueDiligence = { titre: string; cartes: CarteDueDiligence[] };

export type QuestionnaireTiers = {
  id: string;
  tiers: string;
  envoyeLe: string;
  destinataire: string;
  modele: string;
  repondues: number;
  total: number;
  echeance: string;
  statut: string;
  ton: TonTiers;
};

export type ModeleQuestionnaire = { icone: string; titre: string; detail: string };

export type ContratSla = {
  ref: string;
  tiers: string;
  echeance: string;
  echeanceProche: boolean;
  droitAudit: string;
  tonAudit: TonTiers;
  reversibilite: string;
  sla: string;
  testPca: string;
  clauses: string;
  tonClauses: TonTiers;
};

export type AlerteSurveillance = { id: string; icone: string; titre: string; type: string; ton: TonTiers; detail: string; tiers: string; date: string; action: string };

export type OngletsTiers = {
  colonnes: ColonneDueDiligence[];
  questionnaires: QuestionnaireTiers[];
  modelesQuestionnaire: ModeleQuestionnaire[];
  contrats: ContratSla[];
  alertes: AlerteSurveillance[];
  sources: { libelle: string; detail: string }[];
};
