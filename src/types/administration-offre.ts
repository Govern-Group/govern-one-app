/** Administration — offre souscrite, consommation, comparaison des offres, factures et facturation. */

/** Ligne de l'abonnement annuel (socle, options). Montants HT en XOF. */
export type LigneAbonnement = { libelle: string; detail: string; montantHt: number };

export type OffreSouscrite = {
  nom: string;
  segment: string;
  /** Pastille de l'onglet (ex. « Enterprise »). */
  niveau: string;
  statut: string;
  referenceContrat: string;
  debut: string;
  fin: string;
  dureeMois: number;
  moisEcoules: number;
  /** Date du relevé de consommation. */
  dateReleve: string;
  prochaineEcheance: string;
  preavis: string;
  dateLimitePreavis: string;
  reconduction: string;
  periodicite: string;
  tauxTva: number;
  /** Parité fixe XOF / EUR (1 EUR = 655,957 XOF). */
  pariteEur: number;
  lignes: LigneAbonnement[];
  hebergement: string;
  sla: string;
  interlocuteur: { nom: string; fonction: string; email: string };
};

export type EtatModule = "inclus" | "option" | "essai" | "disponible";

export type ModuleOffre = { id: string; libelle: string; icone: string; href: string; etat: EtatModule; detail: string };

export type PackOffre = {
  id: string;
  titre: string;
  autorite: string;
  etat: EtatModule;
  detail: string;
  /** Prix annuel HT en XOF lorsque le pack est une option (souscrite ou disponible). */
  prixAnnuelHt?: number;
};

export type Consommation = {
  id: string;
  libelle: string;
  icone: string;
  utilise: number;
  quota: number;
  unite: string;
  detail: string;
  /** Décimales affichées (stockage en Go). */
  decimales?: number;
};

export type ValeurComparaison = string | boolean;

export type OffreCatalogue = {
  id: string;
  nom: string;
  cible: string;
  prix: string;
  actuelle?: boolean;
};

export type LigneComparaison = { critere: string; valeurs: ValeurComparaison[] };

export type StatutFacture = "payee" | "en-attente" | "en-retard";
export type TypeFacture = "abonnement" | "option" | "prestation";

export type LigneFacture = { libelle: string; quantite: number; prixUnitaireHt: number };

export type Facture = {
  numero: string;
  type: TypeFacture;
  objet: string;
  periode: string;
  annee: number;
  emission: string;
  echeance: string;
  entite: string;
  statut: StatutFacture;
  /** Date de règlement ou relance. */
  suivi: string;
  lignes: LigneFacture[];
};

/** Facture enrichie des montants calculés. */
export type FactureCalculee = Facture & { montantHt: number; tva: number; montantTtc: number };

export type MoyenPaiement = {
  id: string;
  type: "virement" | "carte";
  libelle: string;
  icone: string;
  /** Valeur toujours masquée (aucune donnée réelle). */
  masque: string;
  detail: string;
  parDefaut: boolean;
};

export type CoordonneesFacturation = {
  raisonSociale: string;
  entite: string;
  adresse: string;
  ville: string;
  pays: string;
  identifiantFiscal: string;
  contact: string;
  email: string;
  bonCommande: string;
  envoi: string;
};

export type OffreFactures = {
  offre: OffreSouscrite & { montantAnnuelHt: number; montantAnnuelEur: number };
  modules: ModuleOffre[];
  packs: PackOffre[];
  consommation: Consommation[];
  catalogue: { offres: OffreCatalogue[]; lignes: LigneComparaison[] };
  factures: FactureCalculee[];
  moyensPaiement: MoyenPaiement[];
  coordonnees: CoordonneesFacturation;
};
