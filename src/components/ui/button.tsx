import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconSize } from "./icon";

export type ButtonVariant = "primary" | "secondary" | "tonal" | "ghost" | "danger" | "outline" | "link";
export type ButtonSize = "xs" | "sm" | "md" | "lg";

const VARIANTES: Record<ButtonVariant, string> = {
  primary: "bg-primary-container text-on-primary hover:bg-primary shadow-xs",
  secondary:
    "bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low",
  tonal: "bg-surface-container-high text-on-surface hover:bg-surface-dim",
  ghost: "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface",
  danger: "bg-error text-on-error hover:bg-on-error-container",
  outline: "border border-primary-container text-primary-container hover:bg-primary-container/5",
  link: "text-secondary hover:text-primary hover:underline",
};

const TAILLES: Record<ButtonSize, string> = {
  xs: "h-7 px-space-sm gap-1 text-label-sm",
  sm: "h-8 px-space-md gap-1.5 text-body-sm",
  md: "h-9 px-space-md gap-space-xs text-body-sm",
  lg: "h-input px-space-lg gap-space-sm text-label-md",
};

const ICONES: Record<ButtonSize, IconSize> = { xs: "xs", sm: "sm", md: "md", lg: "md" };

type BaseProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: string;
  iconRight?: string;
  children?: ReactNode;
  className?: string;
};

type AsButton = BaseProps & Omit<ComponentProps<"button">, keyof BaseProps> & { href?: undefined };
type AsLink = BaseProps & Omit<ComponentProps<typeof Link>, keyof BaseProps> & { href: string };

export type ButtonProps = AsButton | AsLink;

/** Classes d'un bouton, utilisables sur un élément sur mesure. */
export function buttonClasses(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string) {
  return cn(
    "inline-flex shrink-0 items-center justify-center rounded-lg font-semibold whitespace-nowrap transition-colors disabled:opacity-50 disabled:pointer-events-none",
    variant !== "link" && TAILLES[size],
    variant === "link" && "gap-1 text-body-sm",
    VARIANTES[variant],
    className,
  );
}

/** Bouton (ou lien si `href` est fourni) aux variantes du design system. */
export function Button(props: ButtonProps) {
  const { variant = "primary", size = "md", icon, iconRight, children, className, ...rest } = props;
  const contenu = (
    <>
      {icon && <Icon name={icon} size={ICONES[size]} />}
      {children}
      {iconRight && <Icon name={iconRight} size={ICONES[size]} />}
    </>
  );
  const classes = buttonClasses(variant, size, className);
  if (typeof rest.href === "string") {
    return (
      <Link {...(rest as Omit<AsLink, keyof BaseProps>)} className={classes}>
        {contenu}
      </Link>
    );
  }
  const { type = "button", ...btn } = rest as Omit<AsButton, keyof BaseProps>;
  return (
    <button type={type} {...btn} className={classes}>
      {contenu}
    </button>
  );
}

type IconButtonProps = Omit<ComponentProps<"button">, "children"> & {
  icon: string;
  label: string;
  size?: "sm" | "md" | "lg";
  variant?: "ghost" | "secondary" | "tonal" | "primary";
  badge?: number | string;
};

const IB_TAILLES = { sm: "w-7 h-7", md: "w-9 h-9", lg: "w-10 h-10" } as const;
const IB_ICONES = { sm: "sm", md: "lg", lg: "lg" } as const;
const IB_VARIANTES = {
  ghost: "text-on-surface-variant hover:bg-surface-container-high",
  secondary: "border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low",
  tonal: "bg-surface-container-high text-on-surface hover:bg-surface-dim",
  primary: "bg-primary-container text-on-primary hover:bg-primary",
} as const;

/** Bouton icône carré, avec pastille de compteur optionnelle. */
export function IconButton({ icon, label, size = "md", variant = "ghost", badge, className, type = "button", ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      {...rest}
      className={cn("relative inline-flex shrink-0 items-center justify-center rounded-lg transition-colors", IB_TAILLES[size], IB_VARIANTES[variant], className)}
    >
      <Icon name={icon} size={IB_ICONES[size]} />
      {badge !== undefined && (
        <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-error text-tiny font-bold text-on-error ring-2 ring-surface-container-lowest">
          {badge}
        </span>
      )}
    </button>
  );
}
