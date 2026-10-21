import Link from "next/link";
import type { ReactNode } from "react";
import { PageBand } from "@/components/layout/page";
import { cn } from "@/lib/cn";
import type { OngletRisques } from "@/types/risques";

/** Fil d'Ariane des écrans Risques. */
export function FilAriane({ courant, iconeClassName = "text-icon-xs", liens = [] }: { courant: string; iconeClassName?: string; liens?: { libelle: string; href: string }[] }) {
  const base = [{ libelle: "GRC", href: "/accueil" }, { libelle: "Gestion des Risques", href: "/risques" }, ...liens];
  return (
    <nav aria-label="Fil d'Ariane" className="flex items-center gap-1.5 font-caption text-caption text-outline">
      {base.map((l) => (
        <span key={l.libelle} className="contents">
          <Link href={l.href} className="transition-colors hover:text-primary">
            {l.libelle}
          </Link>
          <span className={cn("material-symbols-outlined", iconeClassName)}>chevron_right</span>
        </span>
      ))}
      <span className="font-semibold text-primary">{courant}</span>
    </nav>
  );
}

/** Onglet sans route : rendu à l'identique mais désactivé (décision projet n° 3). */
export function OngletInactif({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span aria-disabled="true" title="Bientôt disponible" className={cn(className, "cursor-not-allowed")}>
      {children}
    </span>
  );
}

/** Barre d'onglets du registre (style souligné). */
export function OngletsRegistre({ onglets, actif }: { onglets: OngletRisques[]; actif: OngletRisques["id"] }) {
  const base = "flex items-center gap-2 py-3 px-1 border-b-2 font-label-md text-label-md transition-colors whitespace-nowrap";
  return (
    <PageBand className="border-b border-outline-variant/40 bg-surface-container-lowest">
      <div className="flex items-center gap-space-xl overflow-x-auto">
        {onglets.map((o) => {
          const estActif = o.id === actif;
          const classe = cn(
            base,
            estActif ? "border-primary-container font-semibold text-primary-container" : "border-transparent font-medium text-on-surface-variant hover:border-outline-variant hover:text-on-surface",
          );
          const contenu = (
            <>
              {o.id === "campagnes" && <span className="h-2 w-2 rounded-full bg-secondary" />}
              <span>{o.libelle}</span>
              {o.compteur !== undefined && o.id !== "cartographie" && (
                <span
                  className={cn(
                    "rounded px-1.5 py-0.5 text-mini leading-none tabular",
                    estActif ? "bg-primary-container font-bold text-on-primary" : "bg-surface-container-high font-semibold text-on-surface-variant",
                  )}
                >
                  {o.compteur}
                </span>
              )}
            </>
          );
          return o.href ? (
            <Link key={o.id} href={o.href} aria-current={estActif ? "page" : undefined} className={classe}>
              {contenu}
            </Link>
          ) : (
            <OngletInactif key={o.id} className={classe}>
              {contenu}
            </OngletInactif>
          );
        })}
      </div>
    </PageBand>
  );
}
