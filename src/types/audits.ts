/** Types du module Conformité & audits (missions, constats, recommandations, auditeurs externes). */

/** Onglet de la barre de navigation du module Audits. */
export type OngletAudit = {
  id: "evaluations" | "programme" | "missions" | "recommandations" | "derogations" | "auditeurs";
  libelle: string;
  icone: string;
  compteur: string;
  /** Route réelle de l'onglet ; absent = vue pas encore disponible. */
  href?: string;
};

export type CriticiteConstat = "majeure" | "moderee" | "mineure";

/** Avancement de la phase contradictoire d'un constat. */
export type StatutContradictoire = "accepte" | "accepte-reserve" | "arbitrage" | "attente-reponse";

export type Constat = {
  id: string;
  criticite: CriticiteConstat;
  /** Référence réglementaire affichée à côté de la criticité. */
  reference: string;
  statut: StatutContradictoire;
  fait: string;
  position: { direction: string; texte: string };
  /** Recommandation prescrite (identifiant partagé avec le suivi des recommandations). */
  recommandationId: string;
  /** Libellé de la recommandation tel que prescrit dans le rapport. */
  libelleRecommandation: string;
  responsable: { nom: string; fonction: string; utilisateurId?: string };
  /** Échéance au format JJ/MM/AAAA. */
  echeance: string;
  /** Risques du registre auxquels le constat se rattache. */
  risqueIds: string[];
};

export type EtapeMission = {
  numero: string;
  libelle: string;
  intitule: string;
  periode: string;
  etat: "termine" | "actif" | "a-venir" | "verrouille";
};

export type PointProgramme = { libelle: string; ecart?: string; /** Icône de l'écart (warning, error…). */ iconeEcart?: string };

export type RubriqueProgramme = {
  numero: number;
  icone: string;
  titre: string;
  realises: number;
  total: number;
  points: PointProgramme[];
};

export type MissionAudit = {
  id: string;
  /** Libellé court affiché dans le fil d'Ariane. */
  libelleCourt: string;
  titre: string;
  statut: string;
  description: string;
  perimetre: { libelle: string; sousPerimetre: string };
  equipe: { chefId: string; role: string; membres: string };
  periode: { libelle: string; note: string };
  referentiels: string[];
  supervision: { libelle: string; copie: string };
  indice: { valeur: number; appreciation: string; reserves: number };
  etapes: EtapeMission[];
  programme: { realises: number; total: number; rubriques: RubriqueProgramme[] };
  preuves: { total: number; types: { icone: string; libelle: string; detail: string }[] };
  constats: Constat[];
  registre: { mention: string; empreinte: string; horodatage: string };
};

export type PrioriteRecommandation = "critique" | "elevee" | "moderee";

export type StatutRecommandation = "a-lancer" | "en-cours" | "a-verifier" | "cloturee";

export type Recommandation = {
  id: string;
  /** Mission d'origine lorsqu'elle est suivie dans Govern One. */
  missionId?: string;
  /** Mission, inspection ou thème d'origine affiché sur la carte. */
  source: string;
  /** Origine réglementaire externe (inspection de la Commission Bancaire…). */
  inspection?: boolean;
  priorite: PrioriteRecommandation;
  statut: StatutRecommandation;
  titre: string;
  /** Libellé complet tel que prescrit dans le rapport. */
  libelleComplet?: string;
  constatId?: string;
  porteur: string;
  filiale: "senegal" | "cote-ivoire" | "cameroun" | "paris";
  echeance: string;
  avancement?: number;
  retard?: { jours: number; critique?: boolean };
  alerte?: string;
  preuveAttendue?: string;
  preuvesDeposees?: { nombre: number; date: string; description: string };
  fichier?: string;
  /** Pied de carte (colonnes « À vérifier » et « Clôturée »). */
  pied?: { gauche: string; droite: string; ton: "primary" | "secondary" | "on-surface" | "warning" };
  sceau?: string;
  risqueIds: string[];
};

export type ColonneKanban = {
  statut: StatutRecommandation;
  libelle: string;
  /** Nombre total de recommandations dans la colonne (registre complet). */
  total: number;
  /** Nombre de cartes affichées dans la vue ordonnée par criticité. */
  cartesVisibles: number;
  note: string;
};

export type AuditeurConnecte = {
  initiales: string;
  nom: string;
  detail: string;
  enLigne: boolean;
  ton: "secondary" | "primary";
};

export type EvenementJournal = {
  horodatage: string;
  type: string;
  marque: string;
  marqueTon: "empreinte" | "neutre" | "succes";
  acteur?: string;
  texte: string;
  objet?: string;
  suite?: string;
};

export type SuiviRecommandations = {
  kpis: {
    total: number;
    missionsActives: number;
    tauxRealisation: number;
    realisees: number;
    enRetard: number;
    delaiInjonction: number;
    auditeursActifs: number;
    cabinets: string[];
  };
  colonnes: ColonneKanban[];
  recommandations: Recommandation[];
  acces: {
    cabinet: string;
    jours: number;
    perimetre: string;
    expiration: string;
    controle: string;
  };
  auditeurs: AuditeurConnecte[];
  journal: EvenementJournal[];
  pied: { mention: string; synchronisation: string; integrite: string };
};
