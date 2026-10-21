import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, ToastProvider } from "@/components/ui";
import { getSessionEspace } from "@/lib/api/profil";
import { MenuUtilisateur, type EntreeMenu } from "./menu-utilisateur";
import { NavLink } from "./nav-link";

type Lien = { href?: string; label: string; icon: string; badge?: ReactNode; match?: string[] };

const NAVIGATION: Lien[] = [
  { href: "/startup", label: "Accueil", icon: "grid_view" },
  {
    href: "/startup#parcours",
    label: "Mon parcours",
    icon: "route",
    match: [],
    badge: <span className="rounded bg-surface-container px-space-xs py-0.5 text-caption font-medium text-on-surface-variant">Étape 2/6</span>,
  },
  { href: "/startup#risques", label: "Mes risques", icon: "warning", match: [] },
  { label: "Mes preuves", icon: "folder_supervised" },
  { href: "/startup/passeport", label: "Passeport", icon: "approval", badge: <Icon name="verified" className="text-secondary" /> },
  { label: "Reporting investisseur", icon: "finance" },
  { label: "Mon équipe", icon: "group" },
  { label: "Aide & Support", icon: "help_center" },
];

/** Entrées du menu utilisateur de la Startup Edition. */
const MENU_COMPTE: EntreeMenu[][] = [
  [
    { href: "/startup", label: "Tableau de bord", icon: "grid_view", description: "Cockpit et parcours guidé" },
    { href: "/startup#parcours", label: "Mon parcours", icon: "route", description: "Étape 2/6 en cours" },
    { href: "/startup#risques", label: "Mes risques", icon: "warning", description: "Registre simplifié" },
  ],
  [{ href: "/startup/passeport", label: "Passeport de maturité", icon: "approval", description: "Partage sécurisé investisseurs" }],
];

const LIEN = "flex items-center justify-between px-space-md py-space-sm rounded-lg transition-colors";
const LIEN_ACTIF = "bg-primary-container text-on-primary font-semibold";
const LIEN_INACTIF = "text-on-surface-variant hover:bg-surface-container hover:text-on-surface";

function Entree({ lien }: { lien: Lien }) {
  const contenu = (
    <>
      <span className="flex items-center gap-space-md">
        <Icon name={lien.icon} size="lg" />
        <span className="text-label-md">{lien.label}</span>
      </span>
      {lien.badge}
    </>
  );
  if (!lien.href) {
    return (
      <span aria-disabled="true" title="Bientôt disponible" className={`${LIEN} ${LIEN_INACTIF} cursor-default`}>
        {contenu}
      </span>
    );
  }
  return (
    <NavLink
      href={lien.href}
      match={lien.match}
      exact={lien.href === "/startup"}
      className={LIEN}
      activeClassName={LIEN_ACTIF}
      inactiveClassName={LIEN_INACTIF}
    >
      {contenu}
    </NavLink>
  );
}

/** Cadre de la Startup Edition : barre latérale 288 px et barre du haut. */
export async function StartupShell({ children }: { children: ReactNode }) {
  const session = await getSessionEspace("startup");
  return (
    <ToastProvider>
      <div className="min-h-screen bg-surface text-body-md text-on-surface antialiased">
        <aside className="fixed top-0 left-0 z-50 flex h-full w-72 flex-col justify-between bg-surface-container-lowest shadow-hairline">
          <div className="flex flex-col">
            <div className="p-space-lg">
              <div className="flex items-center gap-space-sm">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-container">
                  <Icon name="verified_user" className="text-on-primary" />
                </div>
                <div>
                  <span className="text-headline-sm tracking-tight text-primary">Govern One</span>
                  <span className="block text-caption font-semibold tracking-wider text-secondary uppercase">Startup Edition</span>
                </div>
              </div>
              <div className="mt-space-md flex items-center justify-between rounded-lg bg-surface-container-low p-space-sm">
                <span className="inline-flex items-center gap-space-xs rounded bg-secondary-container px-space-xs py-0.5 text-caption font-semibold text-on-secondary-container">
                  <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
                  Plan Essential
                </span>
                <Link href="/startup/passeport" className="text-caption font-medium text-secondary transition-colors hover:text-primary">
                  Passer à Growth →
                </Link>
              </div>
              <div className="mt-space-sm flex items-center gap-space-xs rounded bg-surface-container px-space-sm py-space-xs">
                <Icon name="corporate_fare" size="sm" className="text-outline" />
                <span className="truncate text-caption text-on-surface-variant">Incubateur X — Cohorte 2027</span>
              </div>
            </div>
            <nav aria-label="Navigation Startup Edition" className="mt-space-xs space-y-1 px-space-md">
              {NAVIGATION.map((lien) => (
                <Entree key={lien.label} lien={lien} />
              ))}
            </nav>
          </div>
          <div className="bg-surface-container-low p-space-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-sm">
                <div className="relative">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary">
                    <Icon name="person" className="text-on-primary" />
                  </div>
                  <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-secondary ring-2 ring-surface-container-lowest" />
                </div>
                <div className="overflow-hidden">
                  <p className="truncate text-label-sm font-semibold text-on-surface">Sarah Diallo</p>
                  <p className="truncate text-caption text-on-surface-variant">Co-fondatrice &amp; CEO</p>
                </div>
              </div>
              <button type="button" aria-label="Paramètres du compte" className="p-space-xs text-on-surface-variant transition-colors hover:text-primary">
                <Icon name="tune" size="lg" />
              </button>
            </div>
          </div>
        </aside>
        <div className="pl-72">
          <header className="fixed top-0 right-0 left-72 z-40 flex h-16 items-center justify-between bg-surface/90 px-space-xl shadow-hairline backdrop-blur-xl">
            <div className="flex items-center gap-space-lg">
              <div className="flex flex-col">
                <div className="flex items-center gap-space-xs text-caption text-on-surface-variant">
                  <span className="font-medium text-secondary">Startup Edition</span>
                  <span>›</span>
                  <span>Tableau de bord &amp; Parcours Guidé</span>
                </div>
                <button type="button" className="group flex items-center gap-space-xs text-left">
                  <span className="text-label-md font-semibold text-primary transition-colors group-hover:text-secondary">PayWave Africa SAS (Sénégal) • Seed Stage</span>
                  <Icon name="unfold_more" size="sm" className="text-outline transition-colors group-hover:text-primary" />
                </button>
              </div>
            </div>
            <div className="mx-space-xl max-w-lg flex-1">
              <div className="relative flex w-full items-center">
                <Icon name="search" className="absolute left-3 text-outline" />
                <input
                  type="search"
                  aria-label="Recherche"
                  placeholder="Rechercher une politique, un risque, un modèle..."
                  className="h-input w-full rounded-lg bg-surface-container-lowest pr-space-md pl-9 text-body-sm text-on-surface shadow-hairline-soft transition-all placeholder:text-outline focus:ring-2 focus:ring-primary focus:outline-hidden"
                />
              </div>
            </div>
            <div className="flex items-center gap-space-md">
              <button type="button" className="inline-flex h-control-sm items-center gap-space-xs rounded-full bg-primary-container px-space-md text-on-primary shadow-xs transition-colors hover:bg-primary">
                <Icon name="auto_awesome" size="sm" />
                <span className="text-label-sm font-semibold">Govern AI</span>
              </button>
              <button type="button" aria-label="Notifications" className="relative rounded-lg p-space-xs text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface">
                <Icon name="notifications" size="xl" />
                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-error text-tiny font-bold text-on-error">2</span>
              </button>
              <div className="pl-space-sm">
                <MenuUtilisateur {...session} entrees={MENU_COMPTE} nomVisible="jamais" />
              </div>
            </div>
          </header>
          {children}
        </div>
      </div>
    </ToastProvider>
  );
}
