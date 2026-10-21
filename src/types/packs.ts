/** Catalogue des packs réglementaires (référentiels numérisés en obligations opérationnelles). */

export type JuridictionPack = "uemoa" | "cemac" | "france" | "intl";
export type DomainePack = "gov" | "lcb" | "ict" | "prudential" | "data";
/** Maturité de transposition : production, bêta assistée, en cours de codification. */
export type MaturitePack = "prod" | "beta" | "roadmap";
/** Statut du pack pour le Groupe Atlantique. */
export type TypeStatutPack = "active" | "non-active" | "beta" | "regulee";

/** Action principale proposée sur la carte du pack. */
export type TypeActionPack = "plan" | "activer" | "bac-a-sable" | "deverrouiller" | "livrables";

export type IndicateurPack = { valeur: string; libelle: string; accent?: boolean };

/** Section de la décomposition des obligations d'un pack (tiroir de détail). */
export type SectionPack = { titre: string; obligations: number; description: string };

export type FichePack = {
  autoriteEmettrice: string;
  applicabilite: string;
  entitesCibles: string;
  sections: SectionPack[];
  /** Nombre de contrôles types générés à l'activation. */
  controlesTypes: number;
  /** Filiales (ou entités) proposées par l'assistant d'applicabilité. */
  filiales: string[];
};

export type PackReglementaire = {
  /** Identifiant stable (mêmes identifiants que le tableau de bord). */
  id: string;
  titre: string;
  /** Titre court (vue tabulaire, en-tête du tiroir). */
  titreCourt: string;
  titreFiche: string;
  autorite: string;
  autoriteIcone: string;
  autoriteCourte: string;
  /** Étiquette de zone sur la carte (ex. « UEMOA », « GIABA / GAFI »). */
  etiquette: string;
  /** Zone affichée dans la vue tabulaire. */
  zone: string;
  juridictions: JuridictionPack[];
  domaine: DomainePack;
  maturite: MaturitePack;
  statut: TypeStatutPack;
  statutLibelle: string;
  /** Libellé du statut dans la vue tabulaire, s'il diffère. */
  statutTable?: string;
  /** Pack suivi sur le cockpit du groupe (compté parmi les packs activés). */
  suiviGroupe: boolean;
  /** Affiché dans la sélection par défaut du catalogue. */
  enAvant: boolean;
  /** Icône d'état en haut à droite de la carte, ou badge « Nouveau ». */
  marque: { icone: string; ton: "secondary" | "primary" | "muted"; titre?: string } | { badge: string };
  version: string;
  versionAccent?: boolean;
  exigibilite: string;
  exigibiliteTon: "error" | "secondary" | "primary" | "muted";
  obligations: number;
  controles: number;
  indicateurs: [IndicateurPack, IndicateurPack, IndicateurPack];
  perimetre: string;
  action: TypeActionPack;
  fiche: FichePack;
};

export type CataloguePacks = {
  packs: PackReglementaire[];
  obligationsCouvertes: number;
  derniereCirculaire: string;
};
