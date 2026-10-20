/** Types partagés entre modules. */

export type NiveauRisque = "faible" | "modere" | "eleve" | "critique";

/** Ton visuel d'un statut, aligné sur les tons de Badge. */
export type Ton = "neutral" | "muted" | "primary" | "secondary" | "success" | "warning" | "danger" | "info" | "tertiary";

/** Identifiant de filiale du Groupe Atlantique. */
export type FilialeId = "groupe" | "senegal" | "cote-ivoire" | "cameroun" | "paris";

export type Filiale = {
  id: FilialeId;
  nom: string;
  nomCourt: string;
  site: string;
  juridiction: "UEMOA" | "CEMAC" | "ACPR";
  regulateur: string;
};

export type Utilisateur = {
  id: string;
  prenom: string;
  nom: string;
  initiales: string;
  fonction: string;
  /** Fonction abrégée affichée sous le nom (ex. « RCCI • Dir. Conformité »). */
  fonctionCourte?: string;
  email: string;
  filiale: FilialeId;
};
