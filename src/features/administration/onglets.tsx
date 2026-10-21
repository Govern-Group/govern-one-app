import Link from "next/link";
import { cn } from "@/lib/cn";

type IdOnglet = "utilisateurs" | "roles" | "entites" | "securite" | "offre" | "export";
type Onglet = { id: IdOnglet; libelle: string; href?: string; icone: string };

/** Sous-navigation de l'administration ; les entrées sans écran sont désactivées (« Bientôt disponible »). */
const ONGLETS: Onglet[] = [
  { id: "utilisateurs", libelle: "Utilisateurs", href: "/administration/utilisateurs", icone: "group" },
  { id: "roles", libelle: "Rôles & permissions", icone: "admin_panel_settings" },
  { id: "entites", libelle: "Entités & filiales", icone: "account_balance" },
  { id: "securite", libelle: "Sécurité & protocoles", href: "/administration/securite", icone: "security" },
  { id: "offre", libelle: "Offre & factures", icone: "receipt_long" },
  { id: "export", libelle: "Export & réversibilité", icone: "cloud_sync" },
];

type Props = {
  actif: IdOnglet;
  /** Pastille affichée à côté de l'onglet actif (ex. « 148 membres », « Conforme ISO/BCEAO »). */
  pastille?: string;
};

/** Onglets de l'administration, soulignés sur le fond de page, identiques sur tous les écrans du module. */
export function OngletsAdministration({ actif, pastille }: Props) {
  return (
    <div className="overflow-x-auto border-b border-outline-variant/70">
      <nav aria-label="Administration" className="flex min-w-max items-center gap-space-md font-label-md text-body-sm">
        {ONGLETS.map((o) => {
          const estActif = o.id === actif;
          const classes = cn(
            "flex items-center border-b-2 px-space-sm py-2.5",
            estActif ? "gap-2 border-primary-container font-semibold text-primary" : "gap-1.5 border-transparent text-on-surface-variant transition-colors hover:text-on-surface",
            !o.href && "cursor-default",
          );
          const contenu = (
            <>
              <span className={cn("material-symbols-outlined text-icon-md", estActif && "text-primary-container")}>{o.icone}</span>
              <span>{o.libelle}</span>
              {estActif && pastille && (
                <span className="rounded bg-secondary-fixed px-1.5 py-0.5 text-tiny leading-none font-semibold text-on-secondary-fixed-variant tabular">{pastille}</span>
              )}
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
      </nav>
    </div>
  );
}
