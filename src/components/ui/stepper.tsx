import { cn } from "@/lib/cn";
import { Icon } from "./icon";
import { Tr } from "@/i18n/client";

export type StepStatus = "done" | "current" | "todo" | "locked";
export type Step = { label: string; description?: string; status: StepStatus };

const PASTILLES: Record<StepStatus, string> = {
  done: "bg-primary-container text-on-primary",
  current: "bg-surface-container-lowest text-primary-container ring-2 ring-primary-container",
  todo: "bg-surface-container-high text-on-surface-variant",
  locked: "bg-surface-container text-outline",
};

/** Étapes d'un parcours (horizontal ou vertical). */
export function Stepper({ steps, orientation = "horizontal", className }: { steps: Step[]; orientation?: "horizontal" | "vertical"; className?: string }) {
  const vertical = orientation === "vertical";
  return (
    <ol className={cn(vertical ? "flex flex-col gap-space-md" : "flex items-start gap-space-sm", className)}>
      {steps.map((step, i) => (
        <li key={step.label} aria-current={step.status === "current" ? "step" : undefined} className={cn("flex gap-space-sm", vertical ? "items-start" : "flex-1 flex-col items-center text-center")}>
          <div className={cn("flex items-center", !vertical && "w-full")}>
            {!vertical && <span className={cn("h-px flex-1", i === 0 ? "bg-transparent" : "bg-outline-variant")} />}
            <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-label-sm font-bold tabular", PASTILLES[step.status])}>
              {step.status === "done" ? <Icon name="check" size="sm" /> : step.status === "locked" ? <Icon name="lock" size="xs" /> : i + 1}
            </span>
            {!vertical && <span className={cn("h-px flex-1", i === steps.length - 1 ? "bg-transparent" : "bg-outline-variant")} />}
          </div>
          <div className="min-w-0">
            <p className={cn("text-label-sm", step.status === "current" ? "text-primary" : "text-on-surface")}>
              <Tr>{step.label}</Tr>
            </p>
            {step.description && (
              <p className="text-body-sm text-on-surface-variant">
                <Tr>{step.description}</Tr>
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
