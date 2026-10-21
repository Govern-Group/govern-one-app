import Link from "next/link";
import { ToastButton } from "@/components/ui";
import { BarreOnglets, classeOnglet, IconeOnglet, PastilleOnglet } from "@/components/layout/barre-onglets";
import type { OngletAudit } from "@/types/audits";

type Props = {
  onglets: OngletAudit[];
  actif: OngletAudit["id"];
};

/** Barre d'onglets du module Conformité & audits : les vues disponibles sont de vrais liens. */
export function OngletsAudit({ onglets, actif }: Props) {
  return (
    <BarreOnglets label="Vues du module Audits">
      {onglets.map((o) => {
        const estActif = o.id === actif;
        const classes = classeOnglet(estActif);
        const contenu = (
          <>
            <IconeOnglet nom={o.icone} actif={estActif} />
            <span>{o.libelle}</span>
            <PastilleOnglet actif={estActif}>{o.compteur}</PastilleOnglet>
          </>
        );
        if (o.href) {
          return (
            <Link key={o.id} href={o.href} aria-current={estActif ? "page" : undefined} className={classes}>
              {contenu}
            </Link>
          );
        }
        return (
          <ToastButton
            key={o.id}
            toast={`${o.libelle} : vue bientôt disponible`}
            toastDescription="Cette vue du module Audits sera livrée dans une prochaine version."
            toastTone="info"
            className={classes}
          >
            {contenu}
          </ToastButton>
        );
      })}
    </BarreOnglets>
  );
}
