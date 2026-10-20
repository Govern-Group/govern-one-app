import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { SousSectionGouvernance } from "@/types/gouvernance";

type Props = { sections: SousSectionGouvernance[]; actif: SousSectionGouvernance["id"] };

/** Lien vers une sous-section, ou élément désactivé si l'écran n'existe pas encore. */
function Entree({ section, className, children, actif }: { section: SousSectionGouvernance; className: string; children: ReactNode; actif: boolean }) {
  if (section.href) {
    return (
      <Link href={section.href} className={className} aria-current={actif ? "page" : undefined}>
        {children}
      </Link>
    );
  }
  return (
    <span className={cn(className, "cursor-default")} aria-disabled="true" title="Bientôt disponible">
      {children}
    </span>
  );
}

/** Onglets soulignés de l'écran Réunions & Séances. */
export function OngletsGouvernance({ sections, actif }: Props) {
  return (
    <nav aria-label="Sous-sections gouvernance" className="mb-space-xl flex items-center gap-space-md rounded-lg bg-surface-container-lowest px-space-md shadow-xs">
      {sections.map((s) => {
        const estActif = s.id === actif;
        return (
          <Entree
            key={s.id}
            section={s}
            actif={estActif}
            className={cn(
              "flex items-center gap-space-xs px-space-md py-3 font-label-md text-label-md transition-colors",
              estActif
                ? "relative font-semibold text-primary after:absolute after:right-0 after:bottom-0 after:left-0 after:h-0.5 after:bg-primary-container after:content-['']"
                : "text-on-surface-variant hover:text-on-surface",
            )}
          >
            <span>{s.libelle}</span>
            <span
              className={cn(
                "tabular rounded px-1.5 py-0.5 text-mini font-semibold",
                estActif ? "bg-secondary-fixed text-on-secondary-fixed-variant" : "bg-surface-container text-on-surface-variant",
              )}
            >
              {s.nombre}
            </span>
          </Entree>
        );
      })}
    </nav>
  );
}

/** Onglets en pastilles de l'écran Politiques & Chartes. */
export function PastillesGouvernance({ sections, actif }: Props) {
  return (
    <div className="mb-space-xl rounded-xl bg-surface-container-lowest p-1.5 shadow-xs">
      <nav aria-label="Sous-sections gouvernance" className="flex items-center gap-1 overflow-x-auto font-label-md text-label-md">
        {sections.map((s) => {
          const estActif = s.id === actif;
          return (
            <Entree
              key={s.id}
              section={s}
              actif={estActif}
              className={cn(
                "flex items-center gap-space-xs rounded-lg px-space-md py-2 whitespace-nowrap",
                estActif
                  ? "bg-primary-container font-semibold text-on-primary shadow-xs"
                  : "text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface",
              )}
            >
              <span className="material-symbols-outlined text-icon-md">{s.icone}</span>
              <span>{s.libelle}</span>
              <span
                className={cn(
                  "tabular rounded-full px-1.5 font-caption text-caption",
                  estActif ? "bg-primary font-semibold text-on-primary" : "bg-surface-container font-medium text-on-surface-variant",
                )}
              >
                {s.nombre}
              </span>
            </Entree>
          );
        })}
      </nav>
    </div>
  );
}
