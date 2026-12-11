import type { ReactNode } from "react";
import { CadreOnglets, type OngletModule } from "@/features/commun/cadre-onglets";
import { type ConsolidationApi, getConsolidationApi } from "@/lib/api/analyse-reelle";

const ONGLETS: readonly OngletModule<ConsolidationApi>[] = [
  {
    href: "/consolidation",
    libelle: "Modèles",
    icone: "account_tree",
    titre: "Consolidation de groupe",
    description: "Des modèles versionnés et approuvés, des exécutions immuables, une attestation d’expert déclarée.",
    compteur: (d) => d.modeles.length,
  },
  {
    href: "/consolidation/executions",
    libelle: "Exécutions",
    icone: "play_circle",
    titre: "Exécutions",
    description: "Chaque exécution fige le périmètre, les taux et les valeurs à sa date d’arrêté : son résultat ne change plus.",
    compteur: (d) => d.executions.length,
  },
  {
    href: "/consolidation/resultat",
    libelle: "Dernier résultat",
    icone: "insights",
    titre: "Dernier résultat",
    description: "Valeurs consolidées, détail par entité, rapprochement et taux de la dernière exécution terminée.",
  },
];

/** Écran réel Consolidation : une lecture, trois onglets. */
export function ModuleConsolidation({ actif, rendu, actions }: { actif: string; rendu: (d: ConsolidationApi) => ReactNode; actions?: (d: ConsolidationApi) => ReactNode }) {
  return (
    <CadreOnglets
      module="Consolidation de groupe"
      racine={{ libelle: "Consolidation de groupe", href: "/consolidation" }}
      label="Sections de la consolidation"
      onglets={ONGLETS}
      actif={actif}
      lecture={getConsolidationApi()}
      rendu={rendu}
      actions={actions}
    />
  );
}
