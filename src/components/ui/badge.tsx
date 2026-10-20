import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

export type BadgeTone =
  | "neutral"
  | "muted"
  | "primary"
  | "primary-soft"
  | "secondary"
  | "success"
  | "warning"
  | "danger"
  | "danger-soft"
  | "info"
  | "tertiary"
  | "outline"
  | "faible"
  | "modere"
  | "eleve"
  | "critique";

export const BADGE_TONS: Record<BadgeTone, string> = {
  neutral: "bg-surface-container-high text-on-surface",
  muted: "bg-surface-container text-on-surface-variant",
  primary: "bg-primary-container text-on-primary",
  "primary-soft": "bg-primary-fixed text-on-primary-fixed-variant",
  secondary: "bg-secondary-fixed text-on-secondary-fixed-variant",
  success: "bg-success-tint text-success",
  warning: "bg-warning-tint text-warning",
  danger: "bg-error-container text-on-error-container",
  "danger-soft": "bg-danger-tint text-danger",
  info: "bg-info-tint text-info",
  tertiary: "bg-tertiary-fixed text-on-tertiary-fixed-variant",
  outline: "border border-outline-variant text-on-surface-variant",
  faible: "bg-risk-faible text-risk-faible-fg",
  modere: "bg-risk-modere text-risk-modere-fg",
  eleve: "bg-risk-eleve text-risk-eleve-fg",
  critique: "bg-risk-critique text-risk-critique-fg",
};

const TAILLES = {
  xs: "px-1.5 py-0.5 text-tiny",
  sm: "px-2 py-0.5 text-mini",
  md: "px-2 py-0.5 text-label-sm",
} as const;

export type BadgeProps = {
  tone?: BadgeTone;
  size?: keyof typeof TAILLES;
  icon?: string;
  /** Pastille colorée à gauche (classe de fond, ex. « bg-secondary »). */
  dot?: string;
  uppercase?: boolean;
  mono?: boolean;
  className?: string;
  children: ReactNode;
};

/** Pastille de statut ou d'étiquette (rayon 2 px, jamais en forme de pilule). */
export function Badge({ tone = "neutral", size = "sm", icon, dot, uppercase, mono, className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded font-semibold whitespace-nowrap",
        TAILLES[size],
        BADGE_TONS[tone],
        uppercase && "uppercase tracking-wider",
        mono && "font-mono",
        className,
      )}
    >
      {dot && <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", dot)} />}
      {icon && <Icon name={icon} size="2xs" />}
      {children}
    </span>
  );
}

/** Statuts métier usuels et leur ton. */
const STATUTS: Record<string, BadgeTone> = {
  "à faire": "muted",
  "à lancer": "muted",
  planifié: "muted",
  planifiée: "muted",
  brouillon: "muted",
  "en cours": "info",
  "en revue": "info",
  "en attente": "warning",
  "à valider": "warning",
  "à renouveler": "warning",
  urgent: "danger",
  "en retard": "danger",
  expiré: "danger",
  bloqué: "danger",
  "non conforme": "danger",
  conforme: "success",
  terminé: "success",
  terminée: "success",
  validé: "success",
  validée: "success",
  clôturé: "success",
  clôturée: "success",
  actif: "success",
  active: "success",
  efficace: "success",
  "partiellement efficace": "warning",
  inefficace: "danger",
};

/** Badge dont le ton est déduit du libellé de statut. */
export function StatusBadge({ status, tone, ...rest }: Omit<BadgeProps, "children" | "tone"> & { status: string; tone?: BadgeTone }) {
  const ton = tone ?? STATUTS[status.toLowerCase()] ?? "neutral";
  return (
    <Badge tone={ton} {...rest}>
      {status}
    </Badge>
  );
}

/** Étiquette « IA » des contenus générés par Govern AI. */
export function AiTag({ label = "IA", className }: { label?: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded bg-secondary-fixed px-1.5 py-0.5 text-tiny font-semibold text-on-secondary-fixed-variant", className)}>
      <Icon name="auto_awesome" size="2xs" />
      {label}
    </span>
  );
}
