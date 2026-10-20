/** Protection des données personnelles : registre Art. 30, AIPD, droits des personnes, violations. */

export type CategorieFinalite = "operations" | "scoring" | "rh" | "surete";
export type CategorieBaseLegale = "obligation" | "contrat" | "consentement" | "interet-legitime";
export type StatutAipd = "validee" | "en-revue" | "dispense";

export type CategorieDonnees = { libelle: string; sensible?: boolean };

/** Activité de traitement inscrite au registre (Art. 30 RGPD & lois UEMOA/CDP). */
export type Traitement = {
  id: string;
  nom: string;
  responsable: string;
  finalite: string;
  finaliteCategorie: CategorieFinalite;
  baseLegale: string;
  /** Une base légale peut combiner plusieurs fondements. */
  basesLegales: CategorieBaseLegale[];
  donnees: CategorieDonnees[];
  aipd: { statut: StatutAipd; libelle: string };
  conservation: string;
  securite: string;
  prochaineRevue: string;
  revueProche: boolean;
};

export type KpisViePrivee = {
  traitements: number;
  transferts: number;
  couverture: string;
  aipdValidees: number;
  aipdEnRevue: number;
  tauxArt35: number;
  demandesActives: number;
  delaiMoyenJours: number;
  plafondLegalJours: number;
  dossierPlusAncien: string;
  violationsEnCours: number;
  decompte: string;
  autorite: string;
};

/** Demande d'exercice de droits (accès, opposition, portabilité…). */
export type DemandeDroits = {
  id: string;
  objet: string;
  demandeur: string;
  joursEcoules: number;
  joursMax: number;
  echeance: string;
  ton: "urgent" | "normal" | "instruction";
  statut: string;
  action: string;
};

export type EtapeChecklist = { libelle: string; faite: boolean; horodatage?: string };

/** Violation de données en cours d'instruction (décompte légal de 72 h). */
export type ViolationDonnees = {
  id: string;
  qualification: string;
  description: string;
  /** Temps restant avant la notification à l'autorité, en secondes. */
  secondesRestantes: number;
  checklist: EtapeChecklist[];
};

/** Ligne générique des onglets secondaires (AIPD, droits, violations, sous-traitants). */
export type ElementOnglet = {
  reference: string;
  titre: string;
  detail: string;
  statut: string;
  ton: "succes" | "attente" | "alerte" | "neutre";
  echeance: string;
};

export type OngletViePrivee = "registre" | "aipd" | "droits" | "violations" | "sous-traitants";

export type DonneesOnglet = {
  id: OngletViePrivee;
  libelle: string;
  icone: string;
  total: number;
  pastille?: { libelle: string; ton: "alerte" | "critique" };
  critique?: boolean;
  /** Pour les onglets secondaires : éléments listés et entêtes de colonnes. */
  elements?: ElementOnglet[];
};

export type OptionFiltre<T extends string> = { valeur: T; libelle: string };

export type ViePrivee = {
  kpis: KpisViePrivee;
  onglets: DonneesOnglet[];
  traitements: Traitement[];
  finalites: OptionFiltre<CategorieFinalite>[];
  basesLegales: OptionFiltre<CategorieBaseLegale>[];
  statutsAipd: OptionFiltre<StatutAipd>[];
  dernierScellement: string;
  pagesRegistre: number;
  demandes: DemandeDroits[];
  tauxRespectDelai: string;
  violation: ViolationDonnees;
  certification: { titre: string; texte: string; horodatage: string; empreinte: string };
};
