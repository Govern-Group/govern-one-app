import type { ReactNode } from "react";
import { CadreOnglets, type OngletModule } from "@/features/commun/cadre-onglets";
import { getRelationsApi, type RelationsApi } from "@/lib/api/analyse-reelle";

const ONGLETS: readonly OngletModule<RelationsApi>[] = [
  {
    href: "/relations",
    libelle: "Explorer",
    icone: "hub",
    titre: "Carte des relations",
    description: "Partez d’un objet et suivez ses liens : obligations, risques, contrôles, preuves, incidents et actions.",
  },
  {
    href: "/relations/ruptures",
    libelle: "Chaînes rompues",
    icone: "link_off",
    titre: "Chaînes rompues",
    description: "Les objets publiés à qui manque un maillon attendu par les règles en vigueur.",
    compteur: (d) => d.ruptures.length,
  },
  {
    href: "/relations/regles",
    libelle: "Règles",
    icone: "account_tree",
    titre: "Règles de chaîne",
    description: "La suite d’objets attendue, versionnée et approuvée par une autre personne que son auteur.",
    compteur: (d) => d.regles.filter((r) => !!r.pending).length,
  },
];

/** Écran réel Carte des relations : une lecture, trois onglets. */
export function ModuleRelations({ actif, rendu, actions }: { actif: string; rendu: (d: RelationsApi) => ReactNode; actions?: (d: RelationsApi) => ReactNode }) {
  return (
    <CadreOnglets
      module="Carte des relations"
      racine={{ libelle: "Carte des relations", href: "/relations" }}
      label="Sections de la carte des relations"
      onglets={ONGLETS}
      actif={actif}
      lecture={getRelationsApi()}
      rendu={rendu}
      actions={actions}
    />
  );
}
