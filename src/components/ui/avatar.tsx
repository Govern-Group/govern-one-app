import { cn } from "@/lib/cn";
import { Icon } from "./icon";

const TAILLES = {
  xs: "w-6 h-6 text-tiny",
  sm: "w-7 h-7 text-mini",
  md: "w-8 h-8 text-label-sm",
  lg: "w-10 h-10 text-label-md",
} as const;

const TONS = {
  neutral: "bg-surface-container-high text-on-surface",
  primary: "bg-primary text-on-primary",
  "primary-container": "bg-primary-container text-on-primary",
  secondary: "bg-secondary-fixed text-on-secondary-fixed",
  tertiary: "bg-tertiary-fixed text-on-tertiary-fixed",
  danger: "bg-error-container text-on-error-container",
} as const;

type Props = {
  /** Initiales affichées ; sans initiales, une icône « person » est utilisée. */
  initiales?: string;
  icon?: string;
  size?: keyof typeof TAILLES;
  tone?: keyof typeof TONS;
  shape?: "circle" | "square";
  className?: string;
  title?: string;
};

/** Avatar à initiales ou à icône. */
export function Avatar({ initiales, icon = "person", size = "md", tone = "neutral", shape = "circle", className, title }: Props) {
  return (
    <span
      title={title}
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-semibold",
        shape === "circle" ? "rounded-full" : "rounded-lg",
        TAILLES[size],
        TONS[tone],
        className,
      )}
    >
      {initiales ?? <Icon name={icon} size={size === "lg" ? "lg" : "md"} />}
    </span>
  );
}
