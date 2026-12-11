import type { FilialeId } from "./commun";
import type { ProprietaireRisque } from "./risques";

/** Catégories d'événements de risque opérationnel (Bâle II, niveau 1). */
export type CategorieBaleId = "fraude-interne" | "fraude-externe" | "emploi" | "clients" | "dommages" | "systemes" | "execution";

export type CategorieBale = { id: CategorieBaleId; libelle: string; icone: string };

export type GraviteIncident = "majeur" | "significatif" | "modere" | "mineur";

export type StatutIncident = "declare" | "analyse" | "remediation" | "clos";

export type Incident = {
  id: string;
  titre: string;
  description: string;
  categorie: CategorieBaleId;
  ligneMetier: string;
  entite: FilialeId;
  risqueId: string;
  survenance: string;
  detection: string;
  gravite: GraviteIncident;
  statut: StatutIncident;
  /** Montants en millions de FCFA. */
  perteBrute: number;
  recuperation: number;
  declarantId: string;
  causes: string;
  mesures: string[];
  /** Déclaration à la Commission Bancaire / BCEAO au titre des incidents majeurs. */
  declarationRegulateur?: string;
  actionId?: string;
};

/** Données propres à l'API réelle (absentes en maquette). */
export type ExtraIncidentApi = {
  id: string;
  statutApi: string;
  graviteRang: number | null;
  graviteLibelle: string;
  processus: string;
  sensible: boolean;
  donneesPersonnelles: boolean;
  /** Clôture proposée (cause racine, retour d’expérience), en attente de validation ou validée. */
  cloture: { causeRacine: string; retex: string; proposePar: string; proposeLe: string; valideePar: string } | null;
  /** Déclarations aux autorités exigées pour cet incident. */
  declarations: { id: string; autorite: string; statut: string; echeance: string; reference: string }[];
  /** Actions correctives rattachées. */
  actions: string[];
  /** Pièces jointes (JPEG, PNG ou PDF, 5 au plus). */
  pieces: { id: string; nom: string; type: string; taille: number; ajouteLe: string }[];
};

export type IncidentDetaille = Incident & {
  perteNette: number;
  /** Référence affichée du risque lié quand `risqueId` est un identifiant technique. */
  risqueReference?: string;
  api?: ExtraIncidentApi;
  categorieLibelle: string;
  entiteLibelle: string;
  risqueLibelle: string;
  declarant: ProprietaireRisque;
};

export type RegistreIncidents = {
  incidents: IncidentDetaille[];
  /** API réelle : échelles de gravité par entité et risques proposés à la qualification. */
  suivi?: { gravites: Record<string, string[]>; risques: { id: string; libelle: string }[]; actions: { id: string; libelle: string }[] };
  categories: CategorieBale[];
  mois: { libelle: string; nombre: number; perteNette: number }[];
  synthese: {
    total: number;
    majeurs: number;
    ouverts: number;
    perteBrute: number;
    recuperation: number;
    perteNette: number;
    /** Enveloppe annuelle de pertes opérationnelles tolérée par le Conseil (M FCFA). */
    appetenceAnnuelle: number;
    declaresRegulateur: number;
    delaiDetectionMoyen: number;
  };
};
