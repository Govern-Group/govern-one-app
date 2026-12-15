import type { NatureObjet, PrioriteFile, TonEcheance } from "@/types/actions";

export const PRIORITES: Record<PrioriteFile, { libelle: string; classes: string }> = {
  urgente: { libelle: "Urgente", classes: "bg-tertiary-container text-on-tertiary font-semibold" },
  critique: { libelle: "Critique", classes: "bg-tertiary-container text-on-tertiary font-semibold" },
  haute: { libelle: "Haute", classes: "bg-error-container text-on-error-container font-semibold" },
  moyenne: { libelle: "Moyenne", classes: "bg-surface-container-high text-on-surface-variant font-medium" },
  basse: { libelle: "Basse", classes: "bg-surface-container text-on-surface-variant" },
};

/** Priorité affichée sur une ligne critique (fond rouge). */
export const PRIORITE_CRITIQUE = "bg-error text-on-error font-semibold";

export const OBJETS: Record<NatureObjet, { libelle: string; classes: string }> = {
  risque: { libelle: "Risques", classes: "bg-surface-container-highest text-on-surface" },
  injonction: { libelle: "Injonctions", classes: "bg-surface-container-highest text-on-surface" },
  obligation: { libelle: "Obligations", classes: "bg-primary-container/10 text-primary-container" },
  recommandation: { libelle: "Recommandations", classes: "bg-surface-container-high text-on-surface" },
  deficience: { libelle: "Contrôles & déficiences", classes: "bg-surface-container-high text-on-surface" },
  politique: { libelle: "Politiques", classes: "bg-surface-container-high text-on-surface" },
};

export const ECHEANCES: Record<TonEcheance, { icone: string; classes: string }> = {
  imminente: { icone: "timer", classes: "px-2.5 py-1 bg-error-container text-on-error-container font-semibold" },
  alerte: { icone: "alarm", classes: "px-2 py-0.5 bg-error-container/50 text-error font-semibold" },
  normale: { icone: "event", classes: "px-2 py-0.5 bg-surface-container text-on-surface-variant" },
  retard: { icone: "error", classes: "px-2.5 py-1 bg-error text-on-error font-bold tracking-tight" },
};

/** Point de couleur de la priorité (liste et détail). */
export const POINT_PRIORITE: Record<PrioriteFile, string> = { critique: "bg-danger", urgente: "bg-danger", haute: "bg-tertiary-container", moyenne: "bg-warning", basse: "bg-outline" };
