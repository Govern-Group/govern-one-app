import type { BadgeTone } from "@/components/ui";
import type { StatutPlan, StrategieTraitement } from "@/types/risques-plans";

export const STATUT_PLAN: Record<StatutPlan, { libelle: string; ton: BadgeTone; icone: string; barre: string; point: string }> = {
  urgence: { libelle: "Plan d'urgence", ton: "danger", icone: "emergency", barre: "bg-error", point: "bg-error" },
  "a-definir": { libelle: "À définir", ton: "outline", icone: "edit_note", barre: "bg-outline", point: "bg-outline" },
  retard: { libelle: "En retard", ton: "warning", icone: "schedule", barre: "bg-warning", point: "bg-warning" },
  "en-cours": { libelle: "En cours", ton: "success", icone: "autorenew", barre: "bg-secondary", point: "bg-secondary" },
};

export const STRATEGIE: Record<StrategieTraitement, { libelle: string; icone: string; description: string }> = {
  reduire: { libelle: "Réduire", icone: "shield", description: "Renforcement des contrôles et des dispositifs de maîtrise" },
  transferer: { libelle: "Transférer", icone: "swap_horiz", description: "Assurance, syndication ou cession d'encours" },
  eviter: { libelle: "Éviter", icone: "block", description: "Arrêt ou refonte de l'activité exposée" },
};

export const PRIORITE_ACTION: Record<string, BadgeTone> = { Urgente: "danger", Haute: "warning", Normale: "muted" };
