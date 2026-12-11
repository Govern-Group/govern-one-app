import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";
import { Tr } from "@/i18n/client";

type Props = { icon?: string; title: string; description?: ReactNode; action?: ReactNode; className?: string };

/** État vide : aucun résultat, aucune donnée. */
export function EmptyState({ icon = "inbox", title, description, action, className }: Props) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-space-sm px-space-xl py-space-3xl text-center", className)}>
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface-container text-on-surface-variant">
        <Icon name={icon} size="2xl" />
      </span>
      <p className="text-label-md text-on-surface">
        <Tr>{title}</Tr>
      </p>
      {description && (
        <p className="max-w-sm text-body-sm text-on-surface-variant">
          <Tr>{description}</Tr>
        </p>
      )}
      {action}
    </div>
  );
}
