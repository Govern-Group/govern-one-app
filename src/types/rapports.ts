import type { FilialeId } from "./commun";

/** Format d'export d'un rapport. */
export type FormatExport = {
  id: "pdf" | "docx" | "xlsx" | "xbrl";
  libelle: string;
  icone: string;
};

/** Modèle de rapport de la bibliothèque. */
export type ModeleRapport = {
  id: string;
  titre: string;
  description: string;
  frequence: "Annuel" | "Semestriel" | "Trimestriel" | "Mensuel";
  /** Référence réglementaire mise en avant quand le modèle est sélectionné. */
  reference?: string;
  /** Domaine fonctionnel (ex. « Audit & Gouvernance »). */
  domaine: string;
  icone: string;
};

/** Rapport planifié (envoi récurrent). */
export type RapportPlanifie = {
  id: string;
  titre: string;
  detail: string;
  statut: "actif" | "en-consolidation";
};

/** Entité du périmètre de consolidation. */
export type EntitePerimetre = {
  id: FilialeId | "holding";
  libelle: string;
  juridiction: string;
  pastille: "secondary" | "primary-container" | "secondary-container";
};

export type TonIndicateur = "primary" | "secondary" | "tertiary";

/** Indicateur clé de l'aperçu consolidé. */
export type IndicateurRapport = {
  id: string;
  libelle: string;
  icone: string;
  iconeTon: TonIndicateur;
  valeur: string;
  valeurTon: TonIndicateur;
  complement: { texte: string; icone?: string; ton: "secondary" | "outline" };
  note: string;
};

/** Série trimestrielle de la conformité prudentielle (en %). */
export type TendanceConformite = {
  periodes: string[];
  groupe: number[];
  senegal: number[];
  seuil: number;
};

/** Répartition des risques résiduels d'une famille (pourcentages). */
export type FamilleRisque = {
  id: string;
  libelle: string;
  resume: string;
  repartition: { critique: number; eleve: number; modere: number; faible: number };
};

export type SegmentRemediation = {
  id: "cloturees" | "en-cours" | "a-lancer" | "retard";
  libelle: string;
  /** Libellé de la légende (ex. « Clôturées »). */
  legende: string;
  pourcentage: number;
  nombre: number;
};

export type RemediationFiliale = {
  filiale: FilialeId;
  libelle: string;
  conformite: number;
  retards: number;
  /** Filiale sous surveillance renforcée (mise en avant). */
  vigilance?: boolean;
};

export type NoticeMethodologique = {
  texte: string;
  signataireId: string;
  fonctionSignataire: string;
  dateArrete: string;
  empreinte: string;
  norme: string;
};

export type ApercuRapport = {
  modeles: ModeleRapport[];
  modeleSelectionneId: string;
  planifies: RapportPlanifie[];
  formats: FormatExport[];
  perimetre: EntitePerimetre[];
  synchronisation: string;
  periode: string;
  comparaison: string;
  variationGlobale: string;
  indicateurs: IndicateurRapport[];
  tendance: TendanceConformite;
  familles: FamilleRisque[];
  remediations: { segments: SegmentRemediation[]; filiales: RemediationFiliale[] };
  notice: NoticeMethodologique;
};
