"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";
import { Tr } from "@/i18n/client";

type Props = Omit<ComponentProps<"input">, "type" | "title"> & { title: ReactNode; description?: ReactNode; icon?: string };

/** Carte de choix (bouton radio natif) : décisions, droits d’usage, sources… Grouper plusieurs cartes sous un même `name`. */
export function ChoiceCard({ title, description, icon, className, ...rest }: Props) {
  return (
    <label
      className={cn(
        "flex cursor-pointer gap-space-sm rounded-xl border-(length:--bordure-appuyee) border-line p-space-md transition-colors hover:bg-canvas has-checked:border-primary-container has-checked:bg-forest-tint/40 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest",
        className,
      )}
    >
      <input type="radio" {...rest} className="mt-0.5 h-4 w-4 shrink-0 accent-primary-container" />
      {icon && <Icon name={icon} size="md" className="mt-px shrink-0 text-primary-container" />}
      <span className="min-w-0">
        <span className="block text-compact font-semibold text-ink">
          <Tr>{title}</Tr>
        </span>
        {description && (
          <span className="mt-0.5 block text-body-sm text-ink-muted">
            <Tr>{description}</Tr>
          </span>
        )}
      </span>
    </label>
  );
}
