import type { BadgeTone } from "@/components/ui";
import type { GraviteIncident, StatutIncident } from "@/types/risques-incidents";

export const GRAVITE: Record<GraviteIncident, { libelle: string; ton: BadgeTone; point: string }> = {
  majeur: { libelle: "Majeur", ton: "danger", point: "bg-error" },
  significatif: { libelle: "Significatif", ton: "warning", point: "bg-warning" },
  modere: { libelle: "Modéré", ton: "info", point: "bg-info" },
  mineur: { libelle: "Mineur", ton: "muted", point: "bg-outline" },
};

export const STATUT_INCIDENT: Record<StatutIncident, { libelle: string; ton: BadgeTone; icone: string }> = {
  declare: { libelle: "Déclaré", ton: "info", icone: "flag" },
  analyse: { libelle: "En analyse", ton: "warning", icone: "manage_search" },
  remediation: { libelle: "En remédiation", ton: "secondary", icone: "build" },
  clos: { libelle: "Clos", ton: "success", icone: "check_circle" },
};
