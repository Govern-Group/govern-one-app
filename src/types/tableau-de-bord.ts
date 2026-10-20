import type { FilialeId } from "./commun";

/** Suivi de conformité d'un pack réglementaire sur le cockpit. */
export type ConformitePack = {
  packId: string;
  code: string;
  /** Ton de l'étiquette de code. */
  codeTon: "primary" | "tertiary" | "neutral" | "muted";
  titre: string;
  obligationsConformes: number;
  obligationsTotal: number;
  pourcentage: number;
  /** Ton de la barre et du pourcentage. */
  ton: "primary" | "secondary" | "secondary-alt" | "outline";
  perimetre: string;
  /** Note de droite (exigibilité, alerte…). */
  note: string;
  noteTon: "secondary" | "neutral" | "strong" | "tertiary";
  /** Alerte affichée à gauche à la place du périmètre. */
  alerte?: string;
  /** Mise en avant d'un libellé « Exigibilité : » devant la note. */
  notePrefixe?: string;
};

/** Ton d'une case de la matrice thermique du cockpit. */
export type TonCellule =
  | "gris-50"
  | "gris"
  | "gris-150"
  | "vert-40"
  | "vert-50"
  | "vert-60"
  | "vert"
  | "rose-40"
  | "rose-60"
  | "rose-70"
  | "rose"
  | "rouge-80"
  | "rouge-85"
  | "rouge"
  | "brun";

export type CelluleMatrice = { nombre: number; ton: TonCellule; marqueur?: "point" | "alerte"; graisse?: "normal" | "medium" | "bold" };

export type MatriceResiduelle = {
  totalRisques: number;
  /** Lignes de probabilité 5 → 1, colonnes d'impact 1 → 5. */
  lignes: CelluleMatrice[][];
  repartition: { negligeable: number; modere: number; eleve: number; critique: number };
  seuilAppetence: { scoreMax: number; zoneRougeMax: number; ecart: number };
};

export type AlerteReglementaire = {
  id: string;
  etiquette: string;
  etiquetteTon: "primary" | "neutral";
  date: string;
  titre: string;
  resume: string;
  dateEffet?: string;
  impact?: string;
  alignement?: string;
};

export type SuggestionIA = { titre: string; texte: string };

export type SupervisionFiliale = {
  filialeId: FilialeId;
  libelle: string;
  sousTitre: string;
  sousTitreAlerte?: boolean;
  juridiction: string;
  conformite: number;
  critiques: number;
  /** Risques critiques au-dessus du seuil toléré pour l'entité. */
  critiquesAlerte?: boolean;
  retards: number;
  statut: "Conforme" | "Surveillance";
};

export type KpisCockpit = {
  tauxConformite: { valeur: number; variation: number; precedent: number };
  risquesCritiques: { valeur: number; total: number; seuilMax: number; tendance: string };
  actionsEnRetard: { valeur: number; directesBceao: number; delaiMoyenJours: number; encours: number };
  controlesEfficaces: { valeur: number; efficaces: number; testes: number };
};

export type Cockpit = {
  session: { identifiant: string; synchronisation: string };
  kpis: KpisCockpit;
  packs: ConformitePack[];
  nombrePacks: number;
  matrice: MatriceResiduelle;
  alertes: AlerteReglementaire[];
  suggestion: SuggestionIA;
  filiales: SupervisionFiliale[];
};
