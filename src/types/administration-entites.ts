/** Administration du tenant : entités juridiques du Groupe Atlantique, paramètres et packs activés. */

import type { Filiale, FilialeId } from "./commun";

export type Devise = "XOF" | "XAF" | "EUR";

/** Position de l'entité dans le périmètre de consolidation prudentielle. */
export type StatutConsolidation = "consolidante" | "integration-globale" | "surveillance" | "rattache";

/** Activation d'un pack réglementaire pour une entité. */
export type EtatPackEntite = "actif" | "beta" | "en-cours";

export type ResponsableConformite = { prenom: string; nom: string; initiales: string; fonction: string; email: string };

export type SeuilEntite = { id: string; libelle: string; valeur: number; unite: string; aide: string };

export type ParametresEntite = {
  fuseau: string;
  devise: Devise;
  seuils: SeuilEntite[];
  sso: {
    mode: "herite" | "dedie";
    fournisseur: string;
    domaine: string;
    scim: boolean;
    derniereSynchro: string;
  };
  isolation: {
    cloisonnementStrict: boolean;
    remonteeConsolidation: boolean;
    cleDediee: boolean;
    residence: string;
  };
};

/** Données propres à l'administration d'une entité (complètent la fiche `Filiale`). */
export type EntiteAdministration = {
  id: FilialeId;
  /** Holding absente du référentiel `organisation` : identité complète ici. */
  fiche?: Filiale;
  /** Collaborateur de `organisation` responsable conformité, s'il existe. */
  responsableId?: string;
  responsable?: ResponsableConformite;
  /** Entité mère (absent pour la holding). */
  parent?: FilialeId;
  type: string;
  ville: string;
  agrement: string;
  formeJuridique: string;
  utilisateurs: number;
  administrateurs: number;
  packs: { id: string; etat: EtatPackEntite }[];
  consolidation: { statut: StatutConsolidation; libelle: string; detail: string; detention: string };
  derniereRevue: string;
  parametres: ParametresEntite;
};

export type PackEntite = { id: string; titre: string; autorite: string; etat: EtatPackEntite };

/** Entité telle qu'affichée : fiche filiale + responsable résolu + packs titrés. */
export type Entite = Omit<EntiteAdministration, "fiche" | "responsableId" | "responsable" | "packs"> & {
  nom: string;
  nomCourt: string;
  site: string;
  juridiction: Filiale["juridiction"];
  regulateur: string;
  responsable: ResponsableConformite;
  packs: PackEntite[];
  /** Mode API : entité non racine, archivable depuis sa fiche. */
  archivable?: boolean;
  /** Mode API : données réelles (`/entities`) qui remplacent les blocs de maquette. */
  api?: EntiteApi;
};

export type EntitesGroupe = {
  entites: Entite[];
  totalUtilisateurs: number;
  /** Packs distincts activés (actifs ou bêta) sur au moins une entité. */
  packsActifs: number;
  /** Packs en cours d'activation (toutes entités). */
  packsEnCours: number;
  /** Lignes de la matrice packs × entités. */
  packs: { id: string; titre: string; autorite: string }[];
};

/** Entité lue dans l’API : identité, historique des déplacements et destinations possibles. */
export type EntiteApi = {
  pays: string;
  libellePays: string;
  /** Pays hors référentiel réglementaire : couche gestion seule. */
  gestionSeule: boolean;
  devise: string;
  fuseau: string;
  /** Fuseau hérité du parent (non renseigné sur l’entité). */
  fuseauHerite: boolean;
  creeLe: string;
  historique: { date: string; libelle: string; auteur: string; motif: string }[];
  /** Parents possibles pour un déplacement (ni elle-même ni ses descendantes). */
  destinations: { id: string; libelle: string }[];
};
