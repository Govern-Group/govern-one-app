import Link from "next/link";
import { cn } from "@/lib/cn";

type Onglet = { id: string; libelle: string; href?: string; icones: { utilisateurs: string; securite: string } };

/** Sous-navigation de l'administration ; les entrées sans écran sont désactivées (« Bientôt disponible »). */
const ONGLETS: Onglet[] = [
  { id: "utilisateurs", libelle: "Utilisateurs", href: "/administration/utilisateurs", icones: { utilisateurs: "group", securite: "group" } },
  { id: "roles", libelle: "Rôles & permissions", icones: { utilisateurs: "shield_person", securite: "admin_panel_settings" } },
  { id: "entites", libelle: "Entités & filiales", icones: { utilisateurs: "domain", securite: "account_balance" } },
  { id: "securite", libelle: "Sécurité & protocoles", href: "/administration/securite", icones: { utilisateurs: "vpn_key", securite: "security" } },
  { id: "govern-ai", libelle: "Gouvernance Govern AI", href: "/govern-ai", icones: { utilisateurs: "neurology", securite: "psychology" } },
  { id: "offre", libelle: "Offre & factures", icones: { utilisateurs: "receipt_long", securite: "receipt_long" } },
  { id: "export", libelle: "Export & réversibilité", icones: { utilisateurs: "sync_alt", securite: "cloud_sync" } },
];

function Entree({ onglet, className, children }: { onglet: Onglet; className: string; children: React.ReactNode }) {
  if (!onglet.href) {
    return (
      <span aria-disabled="true" title="Bientôt disponible" className={cn(className, "cursor-default")}>
        {children}
      </span>
    );
  }
  return (
    <Link href={onglet.href} className={className}>
      {children}
    </Link>
  );
}

/** Variante « carte » de l'écran utilisateurs. */
export function OngletsUtilisateurs({ totalMembres }: { totalMembres: number }) {
  return (
    <div className="mb-space-lg w-full rounded-t-lg bg-surface-container-lowest shadow-xs">
      <nav aria-label="Administration" className="flex items-center gap-space-lg overflow-x-auto px-space-lg">
        {ONGLETS.map((o) => {
          const actif = o.id === "utilisateurs";
          return (
            <Entree
              key={o.id}
              onglet={o}
              className={cn(
                "flex shrink-0 items-center gap-2 px-1 py-3.5 font-label-md text-label-md",
                actif ? "border-b-2 border-primary-container font-semibold text-primary-container" : "text-on-surface-variant transition-colors hover:text-on-surface",
              )}
            >
              <span className="material-symbols-outlined text-icon-md">{o.icones.utilisateurs}</span>
              <span>{o.libelle}</span>
              {actif && (
                <span className="rounded bg-secondary-container px-2 py-0.5 text-mini font-semibold text-on-secondary-container tabular">
                  {totalMembres} membres
                </span>
              )}
            </Entree>
          );
        })}
      </nav>
    </div>
  );
}

/** Variante « soulignée » de l'écran sécurité. */
export function OngletsSecurite() {
  return (
    <div className="-mb-2 overflow-x-auto border-b border-outline-variant/70">
      <nav aria-label="Administration" className="flex min-w-max items-center gap-space-md font-label-md text-body-sm">
        {ONGLETS.map((o) => {
          const actif = o.id === "securite";
          return (
            <Entree
              key={o.id}
              onglet={o}
              className={cn(
                "flex items-center border-b-2 px-space-sm py-2.5",
                actif ? "gap-2 border-primary-container font-semibold text-primary" : "gap-1.5 border-transparent text-on-surface-variant transition-colors hover:text-on-surface",
              )}
            >
              <span className={cn("material-symbols-outlined text-icon-md", actif && "text-primary-container")}>{o.icones.securite}</span>
              <span>{o.libelle}</span>
              {actif && (
                <span className="rounded bg-secondary-fixed px-1.5 py-0.5 text-tiny leading-none font-semibold text-on-secondary-fixed-variant">Conforme ISO/BCEAO</span>
              )}
            </Entree>
          );
        })}
      </nav>
    </div>
  );
}
