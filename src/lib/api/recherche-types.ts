import type {
  PageIndexee,
  ActionRapide,
} from "@/features/recherche/index-pages";

/** Un objet trouvé : famille (« Risques »…), référence, intitulé, chemin dans l’application et lien. */
export type ResultatObjet = {
  type: string;
  icone: string;
  reference: string;
  titre: string;
  detail?: string;
  statut?: string;
  /** Module › Onglet où l’objet se consulte. */
  chemin: string;
  /** Module de la barre latérale, pour le filtre. */
  module: string;
  href: string;
};

export type ResultatsRecherche = {
  pages: PageIndexee[];
  actions: ActionRapide[];
  objets: ResultatObjet[];
};
