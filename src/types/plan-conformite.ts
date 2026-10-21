import type { NiveauRisque } from "./commun";

/** Plan de conformité : déclinaison d'un pack réglementaire en obligations évaluées pour une entité. */

export type StatutObligation = "conforme" | "partiel" | "non-conforme" | "non-evalue";

export type RisqueLie = {
  /** Identifiant du registre des risques (fiche : /risques/<id>). */
  id: string;
  titre: string;
  niveau: NiveauRisque;
  /** Score résiduel sur 25. */
  score: number;
  nature: string;
  tendance: "stable" | "baisse" | "hausse";
};

export type ControleLie = {
  id: string;
  titre: string;
  resultat: string;
  resultatTon: "success" | "warning" | "danger";
  periodicite: string;
  detail: string;
};

export type PreuveLiee = {
  id: string;
  titre: string;
  icone: string;
  iconeTon: "error" | "primary";
  statut: "Validée" | "En revue" | "Expirée";
  detail: string;
  echeance: string;
};

export type KriLie = {
  id: string;
  titre: string;
  valeur: string;
  /** Complément affiché après la valeur (ex. « en 2024 »). */
  complement?: string;
  valeurTon: "neutral" | "secondary" | "error";
  seuil: string;
  statut: string;
  statutTon: "success" | "warning" | "danger";
};

export type EvenementAudit = {
  titre: string;
  badge: string;
  badgeTon: "success" | "neutral" | "systeme";
  horodatage: string;
  puce: "primary" | "secondary" | "muted";
  /** Auteur mis en gras après « Par ». */
  auteur?: string;
  texte: string;
  /** Citation en italique après le texte. */
  citation?: string;
  trace: string;
};

export type Obligation = {
  /** Identifiant stable de l'obligation (OBL-…). */
  id: string;
  /** Référence réglementaire codifiée (ex. BCEAO-GCI-ART-14-1). */
  reference: string;
  article: string;
  /** Intitulé court affiché dans l'arborescence. */
  intitule: string;
  /** Intitulé complet affiché dans la fiche. */
  titre: string;
  statut: StatutObligation;
  portee: string;
  validationExpert?: string;
  regulateur: string;
  domaine: string;
  texte: string;
  source: { document: string; localisation: string };
  synthese?: { date: string; auteur: string; texte: string };
  risques: RisqueLie[];
  controles: ControleLie[];
  prochainTest: string;
  preuves: PreuveLiee[];
  empreintePreuves: string;
  kri: KriLie[];
  historique: EvenementAudit[];
};

export type ChapitrePlan = {
  id: string;
  titre: string;
  /** Nombre total d'obligations du chapitre. */
  total: number;
  /** Affichage compact (« Art. 4-1 : … » sur une ligne). */
  compact?: boolean;
  obligations: Obligation[];
};

export type TitrePlan = { id: string; titre: string; total: number; chapitres: ChapitrePlan[] };

export type RepartitionStatuts = Record<StatutObligation, number>;

export type PlanConformite = {
  packId: string;
  identifiant: string;
  packLibelle: string;
  alerte: { version: string; dateEffet: string; modifications: string; texte: string };
  referentiels: string[];
  entites: string[];
  applicableAu: string;
  totalObligations: number;
  nombreChapitres: number;
  repartition: RepartitionStatuts;
  titres: TitrePlan[];
  /** Obligation ouverte par défaut. */
  obligationParDefaut: string;
  derniereSynchro: string;
};
