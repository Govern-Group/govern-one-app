import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

type CardProps = ComponentProps<"section"> & {
  /** « shadow » : ombre légère des maquettes ; « border » : bordure 1 px ; « flat » : aucun relief. */
  variant?: "shadow" | "border" | "flat" | "muted";
  padding?: "none" | "sm" | "md" | "lg";
};

const VARIANTES = {
  shadow: "bg-surface-container-lowest shadow-xs",
  border: "bg-surface-container-lowest border border-outline-variant/60",
  flat: "bg-surface-container-lowest",
  muted: "bg-surface-container-low",
} as const;
const PADDINGS = { none: "", sm: "p-space-md", md: "p-space-lg", lg: "p-space-xl" } as const;

/** Carte : conteneur blanc à rayon 8 px. */
export function Card({ variant = "shadow", padding = "lg", className, ...rest }: CardProps) {
  return <section {...rest} className={cn("rounded-xl", VARIANTES[variant], PADDINGS[padding], className)} />;
}

type CardHeaderProps = {
  title: ReactNode;
  icon?: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  className?: string;
  /** Niveau de titre (h2 par défaut). */
  as?: "h2" | "h3";
};

/** En-tête de carte : icône, titre, sous-titre et actions alignées à droite. */
export function CardHeader({ title, icon, subtitle, actions, className, as: Titre = "h2" }: CardHeaderProps) {
  return (
    <div className={cn("flex items-center justify-between gap-space-md pb-space-md mb-space-md", className)}>
      <div className="min-w-0">
        <div className="flex items-center gap-space-sm">
          {icon && <Icon name={icon} size="xl" className="text-primary-container" />}
          <Titre className="text-headline-sm text-primary">{title}</Titre>
        </div>
        {subtitle && <p className="mt-0.5 text-caption text-on-surface-variant">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-space-sm">{actions}</div>}
    </div>
  );
}

type KpiCardProps = {
  label: ReactNode;
  icon?: string;
  iconClassName?: string;
  value: ReactNode;
  valueClassName?: string;
  /** Texte à droite de la valeur (unité, variation…). */
  suffix?: ReactNode;
  children?: ReactNode;
  className?: string;
};

/** Carte d'indicateur clé : libellé, icône, valeur et contenu libre (barre, pied). */
export function KpiCard({ label, icon, iconClassName = "text-secondary", value, valueClassName = "text-primary", suffix, children, className }: KpiCardProps) {
  return (
    <div className={cn("flex flex-col justify-between rounded-xl bg-surface-container-lowest p-space-xl shadow-xs", className)}>
      <div className="mb-space-sm flex items-center justify-between gap-space-sm">
        <span className="text-caption font-semibold tracking-wider text-on-surface-variant uppercase">{label}</span>
        {icon && <Icon name={icon} size="lg" className={iconClassName} />}
      </div>
      <div className="mb-space-xs flex items-baseline gap-space-sm">
        <span className={cn("font-mono text-headline-xl font-bold tabular", valueClassName)}>{value}</span>
        {suffix}
      </div>
      {children}
    </div>
  );
}
