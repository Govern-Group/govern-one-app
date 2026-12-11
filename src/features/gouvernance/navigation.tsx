import Link from "next/link";
import type { ReactNode } from "react";
import { BarreOnglets, classeOnglet, IconeOnglet, PastilleOnglet } from "@/components/layout/barre-onglets";
import type { SousSectionGouvernance } from "@/types/gouvernance";
import { getT } from "@/i18n/serveur";

type Props = { sections: SousSectionGouvernance[]; actif: SousSectionGouvernance["id"] };

/** Lien vers une sous-section, ou élément désactivé si l'écran n'existe pas encore. */
async function Entree({ section, className, children, actif }: { section: SousSectionGouvernance; className: string; children: ReactNode; actif: boolean }) {
  const t = await getT();
  if (section.href) {
    return (
      <Link href={section.href} className={className} aria-current={actif ? "page" : undefined}>
        {children}
      </Link>
    );
  }
  return (
    <span className={className} aria-disabled="true" title={t("Bientôt disponible")}>
      {children}
    </span>
  );
}

/** Onglets soulignés du module Gouvernance, communs aux écrans du module. */
export async function OngletsGouvernance({ sections, actif }: Props) {
  const t = await getT();
  return (
    <BarreOnglets label={t("Sous-sections gouvernance")}>
      {sections.map((s) => {
        const estActif = s.id === actif;
        return (
          <Entree key={s.id} section={s} actif={estActif} className={classeOnglet(estActif, !s.href)}>
            <IconeOnglet nom={s.icone} actif={estActif} />
            <span>{t(s.libelle)}</span>
            <PastilleOnglet actif={estActif}>{s.nombre}</PastilleOnglet>
          </Entree>
        );
      })}
    </BarreOnglets>
  );
}
