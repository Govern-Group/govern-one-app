/** Espace partenaire (incubateurs, Business Unit) : cohortes et commissions. */

export type Partenaire = {
  nom: string;
  hub: string;
  palier: string;
};

/** Niveau de maturité GRC sur l'échelle souveraine Govern One (1 à 5). */
export type NiveauMaturite = 1 | 2 | 3 | 4 | 5;

export type Secteur = "FinTech" | "AgriTech" | "HealthTech" | "Logistique" | "CleanTech" | "EdTech" | "InsurTech" | "PropTech";

export type StatutPartage = "partage" | "agrege";

/** Ton de l'étiquette d'alerte / statut d'une startup. */
export type TonAlerte = "ok" | "neutre" | "attention" | "critique";

/** Action principale proposée sur la ligne d'une startup. */
export type ActionStartup = "cockpit" | "demander-acces" | "relancer";

export type StartupCohorte = {
  id: string;
  nom: string;
  initiales: string;
  /** Couleur des initiales. */
  initialesTon: "primary" | "secondary" | "outline";
  secteur: Secteur;
  ville: string;
  pays: string;
  fondateur: string;
  niveau: NiveauMaturite;
  score: number;
  etape: number;
  etapesTotal: number;
  progression: number;
  /** Couleur de la barre de progression du parcours. */
  barreTon: "outline-variant" | "secondary-fixed-dim" | "secondary-container" | "primary-container";
  derniereActivite: string;
  /** Plus de 14 jours sans activité. */
  inactive?: boolean;
  partage: StatutPartage;
  partageDetail?: string;
  alerte: string;
  alerteTon: TonAlerte;
  action: ActionStartup;
  /** Route du cockpit startup lorsqu'il est accessible (Startup Edition). */
  cockpitHref?: string;
};

export type KpiCohorte = {
  startupsActives: { valeur: number; selectionnees: number; variation: string };
  maturiteMoyenne: { valeur: number; max: number; pourcentage: number; variation: string; objectif: string };
  diagnostics: { pourcentage: number; valides: number; total: number; etat: string };
  inactives: { valeur: number; seuilJours: number };
};

export type JalonMaturite = {
  mois: string;
  valeur: number;
  libelle: string;
  /** Coordonnées du point sur le graphique (viewBox 500 × 160). */
  x: number;
  y: number;
  actuel?: boolean;
};

export type RepartitionNiveau = {
  niveau: NiveauMaturite;
  libelle: string;
  nombre: number;
  pourcentage: string;
};

export type Cohorte = {
  id: string;
  nom: string;
  titre: string;
  statut: string;
  description: string;
  kpis: KpiCohorte;
  /** Objectif de maturité (seuil Due Diligence VC). */
  seuilCible: number;
  repartition: RepartitionNiveau[];
  evolution: { periode: string; jalons: JalonMaturite[]; acceleration: string };
  startups: StartupCohorte[];
};

/* ,,, Commissions ,,, */

export type StatutCommission = "calculee" | "validee" | "versee";

export type Commission = {
  id: string;
  startup: string;
  initiales: string;
  initialesTon: "primary-container" | "primary" | "neutre";
  reference: string;
  date: string;
  periode: string;
  offre: string;
  offreDetail: string;
  montantHT: number;
  taux: number;
  statut: StatutCommission;
  statutDetail: string;
  piece: string;
  /** Contre-valeur de la commission en euros, telle que facturée. */
  commissionEur: number;
};

export type PalierRetribution = {
  nom: string;
  condition: string;
  taux: number;
  actif?: boolean;
};

export type ReleveScelle = {
  libelle: string;
  taille: string;
  icone: "picture_as_pdf" | "verified_user";
};

export type Periode = { id: string; libelle: string };

export type ProgrammeCommissions = {
  programme: string;
  reference: string;
  description: string;
  kpis: {
    cumulees: { montant: number; variation: string };
    enAttente: { echeance: string; dossiers: number };
    taux: { valeur: number; palier: string; ecartStandard: string; seuil: string };
    conversions: { converties: number; total: number };
  };
  periodes: Periode[];
  releves: ReleveScelle[];
  commissions: Commission[];
  paliers: PalierRetribution[];
  objectifElite: { cible: number; marge: string };
  banque: { nom: string; titulaire: string; iban: string };
  prochainVersement: { date: string; mode: string };
  contactFacturation: string;
};
