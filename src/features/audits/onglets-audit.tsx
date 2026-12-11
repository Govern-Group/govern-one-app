import Link from "next/link";
import { ToastButton } from "@/components/ui";
import { BarreOnglets, classeOnglet, IconeOnglet, PastilleOnglet } from "@/components/layout/barre-onglets";
import type { OngletAudit } from "@/types/audits";
import { getT } from "@/i18n/serveur";

type Props = {
  onglets: OngletAudit[];
  actif: OngletAudit["id"];
};

/** Barre d'onglets du module Conformité & audits : les vues disponibles sont de vrais liens. */
export async function OngletsAudit({ onglets, actif }: Props) {
  const t = await getT();
  return (
    <BarreOnglets label={t("Vues du module Audits")}>
      {onglets.map((o) => {
        const estActif = o.id === actif;
        const classes = classeOnglet(estActif);
        const contenu = (
          <>
            <IconeOnglet nom={o.icone} actif={estActif} />
            <span>{t(o.libelle)}</span>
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
            toast={t("{libelle} : vue bientôt disponible", { libelle: o.libelle })}
            toastDescription={t("Cette vue du module Audits sera livrée dans une prochaine version.")}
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
