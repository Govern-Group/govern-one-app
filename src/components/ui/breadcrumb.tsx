import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";
import { Tr } from "@/i18n/client";

export type BreadcrumbItem = { label: string; href?: string };

/** Fil d'Ariane ; le dernier élément est la page courante. */
export function Breadcrumb({ items, className }: { items: BreadcrumbItem[]; className?: string }) {
  return (
    <nav aria-label="Fil d'Ariane" className={cn("flex items-center gap-1 text-body-sm text-on-surface-variant", className)}>
      {items.map((item, i) => {
        const dernier = i === items.length - 1;
        return (
          <span key={item.label} className="flex items-center gap-1">
            {item.href && !dernier ? (
              <Link href={item.href} className="hover:text-primary hover:underline">
                <Tr>{item.label}</Tr>
              </Link>
            ) : (
              <span aria-current={dernier ? "page" : undefined} className={cn(dernier && "font-semibold text-on-surface")}>
                <Tr>{item.label}</Tr>
              </span>
            )}
            {!dernier && <Icon name="chevron_right" size="sm" />}
          </span>
        );
      })}
    </nav>
  );
}

type PageHeaderProps = {
  breadcrumb?: BreadcrumbItem[];
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  /** Contenu au-dessus du titre (badges…). */
  eyebrow?: ReactNode;
  className?: string;
};

/** En-tête de page : fil d'Ariane, titre, description et actions. */
export function PageHeader({ breadcrumb, title, description, actions, eyebrow, className }: PageHeaderProps) {
  return (
    <header className={cn("flex flex-col justify-between gap-space-lg xl:flex-row xl:items-end", className)}>
      <div className="min-w-0 space-y-space-xs">
        {breadcrumb && <Breadcrumb items={breadcrumb} />}
        {eyebrow}
        <h1 className="text-headline-lg text-primary">{title}</h1>
        {description && <p className="max-w-3xl text-body-md text-on-surface-variant">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-space-sm">{actions}</div>}
    </header>
  );
}
