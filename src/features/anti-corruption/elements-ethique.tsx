"use client";

import { cn } from "@/lib/cn";
import type { Option } from "@/features/commun/operation-champs";
import { useT } from "@/i18n/client";

export const NATURES_CADEAU: Option[] = [
  { value: "gift", label: "Cadeau" },
  { value: "invitation", label: "Invitation" },
  { value: "hospitality", label: "Hospitalité" },
  { value: "travel", label: "Voyage" },
  { value: "donation", label: "Don" },
];
export const TYPES_TIERS: Option[] = [
  { value: "client", label: "Client" },
  { value: "supplier", label: "Fournisseur" },
  { value: "partner", label: "Partenaire" },
  { value: "public-official", label: "Agent public" },
  { value: "other", label: "Autre" },
];
export const NATURES_CONFLIT: Option[] = [
  { value: "financial", label: "Intérêt financier", icone: "account_balance_wallet" },
  { value: "family", label: "Lien familial", icone: "family_restroom" },
  { value: "function", label: "Fonction extérieure", icone: "work" },
  { value: "association", label: "Association", icone: "groups" },
  { value: "other", label: "Autre", icone: "more_horiz" },
];
export const CATEGORIES_SIGNALEMENT: Option[] = [
  { value: "corruption", label: "Corruption" },
  { value: "fraud", label: "Fraude" },
  { value: "harassment", label: "Harcèlement" },
  { value: "discrimination", label: "Discrimination" },
  { value: "safety", label: "Santé et sécurité" },
  { value: "conflict-of-interest", label: "Conflit d’intérêts" },
  { value: "other", label: "Autre" },
];
export const libelleDe = (o: Option[], v: string) => o.find((x) => x.value === v)?.label ?? v;

/** Déclaration de cadeau en attente de décision. */
export const cadeauEnAttente = (s: string) => ["pending", "pending-approval", "to-approve", "submitted"].includes(s);

type Ton = "success" | "warning" | "danger" | "info" | "muted";
const TONS: Record<Ton, string> = {
  success: "bg-success-tint text-success",
  warning: "bg-warning-tint text-warning",
  danger: "bg-danger-tint text-danger",
  info: "bg-info-tint text-info",
  muted: "bg-surface-container-high text-on-surface-variant",
};
export const STATUTS_CADEAU: Record<string, [string, Ton]> = {
  recorded: ["Enregistré", "muted"],
  declared: ["Enregistré", "muted"],
  pending: ["À approuver", "warning"],
  "pending-approval": ["À approuver", "warning"],
  "to-approve": ["À approuver", "warning"],
  submitted: ["À approuver", "warning"],
  approved: ["Approuvé", "success"],
  refused: ["Refusé", "danger"],
  rejected: ["Refusé", "danger"],
  withdrawn: ["Retiré", "muted"],
};
export const NIVEAUX_CONFLIT: Record<string, [string, Ton]> = {
  actual: ["Avéré", "danger"],
  potential: ["Potentiel", "warning"],
  none: ["Aucun conflit", "success"],
};
export const STATUTS_SIGNALEMENT: Record<string, [string, Ton]> = {
  received: ["Reçu", "warning"],
  new: ["Reçu", "warning"],
  acknowledged: ["Accusé", "info"],
  admissible: ["Recevable", "info"],
  qualified: ["Qualifié", "info"],
  investigating: ["En enquête", "info"],
  investigation: ["En enquête", "info"],
  concluded: ["Conclu", "info"],
  closed: ["Clos", "success"],
  inadmissible: ["Irrecevable", "muted"],
  destroyed: ["Détruit", "muted"],
};

/** Pastille de statut d’après une table [libellé, ton] ; le code brut si le statut est inconnu. */
export function Pastille({ table, v, className }: { table: Record<string, [string, Ton]>; v: string; className?: string }) {
  const t = useT();
  const [libelle, ton] = table[v] ?? [v || "–", "muted" as Ton];
  return <span className={cn("inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-label-sm font-semibold", TONS[ton], className)}>{t(libelle)}</span>;
}

/** Étapes du traitement d’un signalement et rang atteint (1 à 6). */
export const ETAPES_SIGNALEMENT = ["Reçu", "Accusé", "Qualifié", "Enquête", "Conclu", "Clos"];
export const etapeSignalement = (statut: string, accuse: boolean) =>
  ({ received: 1, new: 1, acknowledged: 2, admissible: 3, qualified: 3, inadmissible: 3, investigating: 4, investigation: 4, concluded: 5, closed: 6, destroyed: 6 })[statut] ?? (accuse ? 2 : 1);

/** Montant en nombre entier, espace fine insécable des milliers. */
export const montantFr = (n: number | null, devise = "") => (n === null ? "–" : `${n.toLocaleString("fr-FR", { maximumFractionDigits: 0 })}${devise ? ` ${devise === "XOF" ? "FCFA" : devise}` : ""}`);

export const jourFr = (iso: string) => (iso ? new Date(iso).toLocaleDateString("fr-FR") : "–");
export const joursDepuis = (iso: string, aujourdhui: string) => Math.floor((new Date(aujourdhui).getTime() - new Date(iso).getTime()) / 86_400_000);
