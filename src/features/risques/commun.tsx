import Link from "next/link";
import type { ReactNode } from "react";
import { BarreOnglets, classeOnglet, IconeOnglet, PastilleOnglet } from "@/components/layout/barre-onglets";
import { cn } from "@/lib/cn";
import type { OngletRisques } from "@/types/risques";
import { Tr } from "@/i18n/client";

/** Fil d'Ariane des écrans Risques. */
export function FilAriane({ courant, iconeClassName = "text-icon-xs", liens = [] }: { courant: string; iconeClassName?: string; liens?: { libelle: string; href: string }[] }) {
  const base = [{ libelle: "GRC", href: "/accueil" }, { libelle: "Gestion des Risques", href: "/risques" }, ...liens];
  return (
    <nav aria-label="Fil d'Ariane" className="flex items-center gap-1.5 font-caption text-caption text-outline">
      {base.map((l) => (
        <span key={l.libelle} className="contents">
          <Link href={l.href} className="transition-colors hover:text-primary">
            <Tr>{l.libelle}</Tr>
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

/** Barre d'onglets du module Risques, identique sur le registre et la cartographie. */
export function OngletsRegistre({ onglets, actif }: { onglets: OngletRisques[]; actif: OngletRisques["id"] }) {
  return (
    <BarreOnglets label="Vues du module Risques">
      {onglets.map((o) => {
        const estActif = o.id === actif;
        const classes = classeOnglet(estActif);
        const contenu = (
          <>
            <IconeOnglet nom={o.icone} actif={estActif} />
            <span>
              <Tr>{o.libelle}</Tr>
            </span>
            {o.compteur !== undefined && <PastilleOnglet actif={estActif}>{o.compteur}</PastilleOnglet>}
          </>
        );
        return o.href ? (
          <Link key={o.id} href={o.href} aria-current={estActif ? "page" : undefined} className={classes}>
            {contenu}
          </Link>
        ) : (
          <OngletInactif key={o.id} className={classes}>
            {contenu}
          </OngletInactif>
        );
      })}
    </BarreOnglets>
  );
}
