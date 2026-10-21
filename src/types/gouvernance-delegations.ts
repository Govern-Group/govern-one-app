import type { FilialeId } from "@/types/commun";

/* ------------------------------------------------------------------ */
/* Délégations de pouvoirs et de signature                              */
/* ------------------------------------------------------------------ */

export type StatutDelegation = "active" | "planifiee" | "expiree" | "revoquee";

export type NatureDelegationId = "pouvoirs-bancaires" | "engagement-credit" | "signature-reglementaire" | "validation-conformite";

export type NatureDelegation = {
  id: NatureDelegationId;
  libelle: string;
  icone: string;
  /** Nature assortie d'un plafond financier en XOF. */
  financiere: boolean;
};

/** Niveau dans la chaîne : 0 Conseil, 1 Direction générale, 2 directeurs, 3 responsables. */
export type NiveauActeur = 0 | 1 | 2 | 3;

/** Organe ou personne pouvant déléguer ou recevoir une délégation. */
export type ActeurDelegation = {
  id: string;
  /** Collaborateur de l'annuaire (organisation) ; absent pour les organes sociaux et les dirigeants hors annuaire. */
  utilisateurId?: string;
  nom: string;
  initiales: string;
  fonction: string;
  entite: FilialeId;
  niveau: NiveauActeur;
  /** Rattachement hiérarchique dans la chaîne. */
  parentId?: string;
  /** Pouvoirs détenus en propre (statuts, charte) et non par délégation. */
  pouvoirsPropres?: string;
};

export type BaseJuridique = { libelle: string; reference: string; href?: string };

export type EvenementDelegation = { date: string; libelle: string; auteur: string; icone: string };

export type ConflitSod = { code: string; libelle: string; description: string; reference: string };

export type ActeDelegation = {
  nom: string;
  reference: string;
  signataires: string;
  horodatage: string;
  empreinte: string;
};

export type Delegation = {
  id: string;
  delegantId: string;
  delegataireId: string;
  nature: NatureDelegationId;
  intitule: string;
  /** Périmètre précis : opérations couvertes. */
  perimetre: string[];
  /** Plafond en XOF ; null pour une délégation sans engagement financier. */
  plafond: number | null;
  plafondMention?: string;
  entite: FilialeId;
  bases: BaseJuridique[];
  /** Dates ISO (AAAA-MM-JJ). */
  debut: string;
  fin: string;
  subdelegation: { autorisee: boolean; conditions: string };
  statut: StatutDelegation;
  /** Délégation dont celle-ci est une subdélégation. */
  parentId?: string;
  conditions: string[];
  /** Acte signé ; absent tant que la délégation n'est pas signée. */
  acte?: ActeDelegation;
  historique: EvenementDelegation[];
  conflitSod?: ConflitSod;
  revocation?: { date: string; motif: string };
};

export type RegistreDelegations = {
  /** Date de situation du registre (ISO). */
  dateReference: string;
  /** Fenêtre d'alerte avant expiration, en jours. */
  seuilExpirationJours: number;
  natures: NatureDelegation[];
  acteurs: ActeurDelegation[];
  delegations: Delegation[];
  entites: { id: FilialeId; libelle: string }[];
  principes: { icone: string; titre: string; detail: string }[];
  pied: { mention: string; reference: string; synchronisation: string };
};
