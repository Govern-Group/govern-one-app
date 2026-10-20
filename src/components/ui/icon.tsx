import { cn } from "@/lib/cn";

export type IconSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl";

const TAILLES: Record<IconSize, string> = {
  "2xs": "text-icon-2xs",
  xs: "text-icon-xs",
  sm: "text-icon-sm",
  md: "text-icon-md",
  lg: "text-icon-lg",
  xl: "text-icon-xl",
  "2xl": "text-icon-2xl",
  "3xl": "text-icon-3xl",
  "4xl": "text-icon-4xl",
};

type Props = {
  /** Nom de l'icône Material Symbols (ex. « search »). */
  name: string;
  size?: IconSize;
  filled?: boolean;
  className?: string;
  title?: string;
};

/** Icône Material Symbols Outlined. */
export function Icon({ name, size = "md", filled, className, title }: Props) {
  return (
    <span
      aria-hidden={title ? undefined : true}
      title={title}
      className={cn("material-symbols-outlined", TAILLES[size], filled && "icon-filled", className)}
    >
      {name}
    </span>
  );
}
