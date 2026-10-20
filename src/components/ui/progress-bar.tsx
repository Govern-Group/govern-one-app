import { cn } from "@/lib/cn";

type Props = {
  /** Valeur en pourcentage (0–100). */
  value: number;
  /** Classe de fond de la barre (ex. « bg-secondary »). */
  barClassName?: string;
  /** Classe de fond de la piste. */
  trackClassName?: string;
  size?: "xs" | "sm" | "md" | "lg";
  rounded?: boolean;
  className?: string;
  label?: string;
};

const HAUTEURS = { xs: "h-1", sm: "h-1.5", md: "h-2", lg: "h-2.5" } as const;

/** Barre de progression horizontale. */
export function ProgressBar({
  value,
  barClassName = "bg-primary-container",
  trackClassName = "bg-surface-container-high",
  size = "md",
  rounded = true,
  className,
  label,
}: Props) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={v}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn("w-full overflow-hidden", HAUTEURS[size], rounded ? "rounded-full" : "rounded-xs", trackClassName, className)}
    >
      <div className={cn("h-full transition-all duration-500", rounded ? "rounded-full" : "rounded-xs", barClassName)} style={{ width: `${v}%` }} />
    </div>
  );
}
