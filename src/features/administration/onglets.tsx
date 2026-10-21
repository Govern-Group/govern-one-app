import Link from "next/link";
import { BarreOnglets, classeOnglet, IconeOnglet, PastilleOnglet } from "@/components/layout/barre-onglets";

type IdOnglet = "utilisateurs" | "roles" | "entites" | "securite" | "offre" | "export";
type Onglet = { id: IdOnglet; libelle: string; href?: string; icone: string };

/** Sous-navigation de l'administration ; les entrées sans écran sont désactivées (« Bientôt disponible »). */
const ONGLETS: Onglet[] = [
  { id: "utilisateurs", libelle: "Utilisateurs", href: "/administration/utilisateurs", icone: "group" },
  { id: "roles", libelle: "Rôles & permissions", href: "/administration/roles", icone: "admin_panel_settings" },
  { id: "entites", libelle: "Entités & filiales", href: "/administration/entites", icone: "account_balance" },
  { id: "securite", libelle: "Sécurité & protocoles", href: "/administration/securite", icone: "security" },
  { id: "offre", libelle: "Offre & factures", href: "/administration/offre", icone: "receipt_long" },
  { id: "export", libelle: "Export & réversibilité", href: "/administration/export", icone: "cloud_sync" },
];

type Props = {
  actif: IdOnglet;
  /** Pastille affichée à côté de l'onglet actif (ex. « 148 membres », « Conforme ISO/BCEAO »). */
  pastille?: string;
};

/** Onglets de l'administration, soulignés sur le fond de page, identiques sur tous les écrans du module. */
export function OngletsAdministration({ actif, pastille }: Props) {
  return (
    <BarreOnglets label="Administration">
      {ONGLETS.map((o) => {
        const estActif = o.id === actif;
        const classes = classeOnglet(estActif, !o.href);
        const contenu = (
          <>
            <IconeOnglet nom={o.icone} actif={estActif} />
            <span>{o.libelle}</span>
            {estActif && pastille && <PastilleOnglet actif>{pastille}</PastilleOnglet>}
          </>
        );
        return o.href ? (
          <Link key={o.id} href={o.href} aria-current={estActif ? "page" : undefined} className={classes}>
            {contenu}
          </Link>
        ) : (
          <span key={o.id} aria-disabled="true" title="Bientôt disponible" className={classes}>
            {contenu}
          </span>
        );
      })}
    </BarreOnglets>
  );
}
