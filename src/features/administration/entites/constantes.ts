import type { BadgeTone } from "@/components/ui";
import type { Devise, EtatPackEntite, StatutConsolidation } from "@/types/administration-entites";
import type { FilialeId } from "@/types/commun";

/** Carte de premier niveau des écrans d'administration. */
export const CARTE = "rounded-xl border border-line bg-surface-container-lowest p-space-xl shadow-hairline";
export const SURTITRE = "font-label-md text-mini font-semibold tracking-wider text-on-surface-variant uppercase";

export const CONSOLIDATION: Record<StatutConsolidation, { ton: BadgeTone; icone: string; point: string }> = {
  consolidante: { ton: "primary-soft", icone: "hub", point: "bg-primary-container" },
  "integration-globale": { ton: "success", icone: "check_circle", point: "bg-success" },
  surveillance: { ton: "warning", icone: "visibility", point: "bg-warning" },
  rattache: { ton: "muted", icone: "link", point: "bg-outline" },
};

export const ETAT_PACK: Record<EtatPackEntite, { libelle: string; ton: BadgeTone; icone: string }> = {
  actif: { libelle: "Activé", ton: "success", icone: "check_circle" },
  beta: { libelle: "Bêta", ton: "info", icone: "science" },
  "en-cours": { libelle: "En cours d'activation", ton: "warning", icone: "schedule" },
};

export const DEVISES: { value: Devise; label: string }[] = [
  { value: "XOF", label: "XOF · Franc CFA (BCEAO)" },
  { value: "XAF", label: "XAF · Franc CFA (BEAC)" },
  { value: "EUR", label: "EUR · Euro" },
];

export const FUSEAUX = [
  { value: "Africa/Dakar", label: "Africa/Dakar (UTC+0)" },
  { value: "Africa/Abidjan", label: "Africa/Abidjan (UTC+0)" },
  { value: "Africa/Douala", label: "Africa/Douala (UTC+1)" },
  { value: "Europe/Paris", label: "Europe/Paris (UTC+1 / UTC+2)" },
];

export const RESIDENCES = ["Dakar · souverain (UEMOA)", "Abidjan · souverain (UEMOA)", "Douala · souverain (CEMAC)", "Paris · SecNumCloud (UE)"];

/** Libellé court d'une entité (colonnes de matrice, barres). */
export const CODE_ENTITE: Record<FilialeId, string> = { groupe: "Holding", senegal: "Sénégal", "cote-ivoire": "Côte d'Ivoire", cameroun: "Cameroun", paris: "Paris" };

/** Couleur de série d'une entité (répartition des utilisateurs). */
export const COULEUR_ENTITE: Record<FilialeId, string> = {
  groupe: "bg-primary-container",
  senegal: "bg-secondary",
  "cote-ivoire": "bg-secondary-fixed-dim",
  cameroun: "bg-info",
  paris: "bg-tertiary-fixed-dim",
};

const NOMBRE = new Intl.NumberFormat("fr-FR");
export const formatNombre = (n: number) => NOMBRE.format(n);
