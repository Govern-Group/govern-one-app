import type { FilialeId } from "@/types/commun";

/** Périmètre fonctionnel exportable. */
export type PerimetreExportId = "risques" | "controles" | "preuves" | "audits" | "actions" | "journaux";

/** Entité exportable (hors vue consolidée « groupe »). */
export type EntiteExportId = Exclude<FilialeId, "groupe">;

export type FormatExportId = "json" | "csv" | "xbrl" | "archive";

export type ChiffrementExportId = "kms" | "pgp" | "aucun";

export type StatutExport = "en-file" | "en-cours" | "termine" | "echec" | "expire";

export type PerimetreExport = {
  id: PerimetreExportId;
  libelle: string;
  /** Libellé court pour les listes (ex. « Risques »). */
  libelleCourt: string;
  description: string;
  icone: string;
  /** Unité affichée avec le nombre d'éléments (ex. « risques », « événements »). */
  unite: string;
  /** Nombre d'éléments par entité. */
  elements: Record<EntiteExportId, number>;
  /** Volume moyen des données structurées par élément (Mo). */
  moDonneesParElement: number;
  /** Volume moyen des pièces jointes binaires par élément (Mo). */
  moFichiersParElement: number;
  /** Données sensibles : le chiffrement est obligatoire (PSSI). */
  sensible: boolean;
};

export type FormatExport = {
  id: FormatExportId;
  libelle: string;
  extension: string;
  description: string;
  icone: string;
  /** Coefficient appliqué au volume des données structurées. */
  facteurDonnees: number;
  /** Coefficient appliqué au volume des pièces jointes. */
  facteurFichiers: number;
  /** Périmètres couverts nativement (les autres sont joints en CSV). */
  perimetresNatifs?: PerimetreExportId[];
};

export type ChiffrementExport = {
  id: ChiffrementExportId;
  libelle: string;
  description: string;
};

export type ClauseReversibilite = {
  icone: string;
  libelle: string;
  valeur: string;
  detail: string;
};

export type ExigenceReglementaire = {
  regulateur: string;
  reference: string;
  exigence: string;
  couverture: string;
  statut: "conforme" | "a-surveiller";
};

export type PlanReversibilite = {
  version: string;
  statut: string;
  validation: { instance: string; date: string; signataire: string };
  prochaineRevue: string;
  clauses: ClauseReversibilite[];
  formatsOuverts: string[];
  exigences: ExigenceReglementaire[];
};

/** Export tel que stocké (demandeur référencé par identifiant de collaborateur). */
export type ExportDonnees = {
  id: string;
  date: string;
  heure: string;
  /** Identifiant du collaborateur demandeur, ou `null` pour le planificateur. */
  demandeurId: string | null;
  planification?: string;
  motif: string;
  perimetres: PerimetreExportId[];
  entites: EntiteExportId[];
  format: FormatExportId;
  chiffrement: ChiffrementExportId;
  tailleMo: number;
  elements: number;
  sha256: string | null;
  statut: StatutExport;
  /** Avancement (0–100) des exports en cours. */
  progression?: number;
  expiration?: string;
  erreur?: string;
};

/** Export prêt à afficher (demandeur résolu). */
export type ExportHistorique = Omit<ExportDonnees, "demandeurId"> & { demandeur: string; demandeurFonction: string };

export type ExportPlanifie = {
  id: string;
  libelle: string;
  frequence: string;
  prochaineExecution: string;
  destination: string;
  chiffrement: string;
  format: FormatExportId;
  perimetres: PerimetreExportId[];
  entites: EntiteExportId[];
  actif: boolean;
  derniereExecution: { date: string; resultat: "succes" | "echec" | "aucune" };
  note?: string;
};

export type CleApi = {
  id: string;
  libelle: string;
  cleMasquee: string;
  portee: string;
  creation: string;
  creePar: string;
  derniereUtilisation: string;
  expiration: string;
  statut: "active" | "expire-bientot" | "revoquee";
};

export type Connecteur = {
  id: string;
  libelle: string;
  type: string;
  icone: string;
  detail: string;
  statut: "connecte" | "a-configurer" | "erreur";
};

export type TestReversibilite = {
  annee: number;
  date: string;
  resultat: "reussi" | "reserves" | "partiel";
  libelleResultat: string;
  dureeRestauration: string;
  objetsVerifies: number;
};

export type CampagneReversibilite = {
  dernier: TestReversibilite & {
    objectifRestauration: string;
    integrite: string;
    environnement: string;
    temoins: string;
    ecarts: { libelle: string; statut: string }[];
  };
  historique: TestReversibilite[];
  prochain: { date: string; preparation: { libelle: string; fait: boolean }[] };
};

export type CentreExport = {
  plan: PlanReversibilite;
  perimetres: PerimetreExport[];
  entites: { id: EntiteExportId; libelle: string; regulateur: string }[];
  formats: FormatExport[];
  chiffrements: ChiffrementExport[];
  motifs: string[];
  /** Débit moyen observé de la chaîne d'export (Mo/min), pour l'estimation de durée. */
  debitMoParMinute: number;
  /** Durée de mise à disposition d'un export terminé (jours). */
  conservationJours: number;
  historique: ExportHistorique[];
  /** Utilisateur connecté, demandeur des nouveaux exports. */
  demandeurCourant: { nom: string; fonction: string };
  /** Date du jour dans le jeu de données. */
  aujourdhui: string;
  planifies: ExportPlanifie[];
  clesApi: CleApi[];
  connecteurs: Connecteur[];
  campagne: CampagneReversibilite;
};
