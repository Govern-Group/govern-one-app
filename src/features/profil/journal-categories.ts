import type { CategorieJournal } from "@/lib/api/profil-reel";

/** Libellé, pictogramme et teintes de chaque catégorie d’opération (jetons du design system). */
export const CATEGORIES: Record<CategorieJournal, { libelle: string; filtre: string; icone: string; tuile: string; barre: string }> = {
  consultation: { libelle: "Consultation", filtre: "Consultations", icone: "visibility", tuile: "bg-surface-container-low text-on-surface-variant", barre: "bg-outline" },
  modification: { libelle: "Modification", filtre: "Modifications", icone: "edit_note", tuile: "bg-forest-tint text-secondary", barre: "bg-secondary" },
  securite: { libelle: "Sécurité", filtre: "Sécurité", icone: "shield_lock", tuile: "bg-primary-fixed text-primary", barre: "bg-primary" },
  administration: { libelle: "Administration", filtre: "Administration", icone: "manage_accounts", tuile: "bg-warning-tint text-warning", barre: "bg-warning" },
  refus: { libelle: "Refus", filtre: "Refus", icone: "block", tuile: "bg-danger-tint text-danger", barre: "bg-danger" },
};
export const ORDRE: CategorieJournal[] = ["consultation", "modification", "securite", "administration", "refus"];

