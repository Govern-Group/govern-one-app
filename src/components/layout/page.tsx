import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/*
 * Gabarit d'espacement commun à toutes les pages.
 * - Gouttière horizontale identique à celle de la barre du haut (px-space-xl dans les espaces
 *   organisation, Startup et partenaire ; px-gutter-desktop centré sur 1600 px pour les pages externes),
 *   pour que le contenu s'aligne sur l'en-tête.
 * - Marge verticale : space-xl sous la barre du haut et en bas de page.
 * - Espacement vertical entre blocs de premier niveau : space-xl (les blocs n'ont pas de marge propre).
 */

type Variante = "app" | "externe";

const CORPS: Record<Variante, string> = {
  app: "px-space-xl py-space-xl",
  externe: "mx-auto max-w-content px-gutter-desktop py-space-2xl",
};

/** Zone principale sous la barre du haut fixe. */
export function PageMain({ children, variant = "app", className }: { children: ReactNode; variant?: Variante; className?: string }) {
  return (
    <main className={cn("min-h-screen w-full grow bg-background", variant === "externe" ? "pt-20" : "pt-16", className)}>
      {children}
    </main>
  );
}

/** Contenu d'une page : gouttières et espacement vertical standard entre blocs. */
export function PageBody({ children, variant = "app", className }: { children: ReactNode; variant?: Variante; className?: string }) {
  return <div className={cn("flex w-full flex-col gap-space-xl", CORPS[variant], className)}>{children}</div>;
}

/** Bandeau pleine largeur (en-tête de module, onglets) aligné sur la même gouttière que le contenu. */
export function PageBand({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("w-full px-space-xl", className)}>{children}</div>;
}
