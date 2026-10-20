import type { ReactNode } from "react";
import { Icon, ToastProvider } from "@/components/ui";
import { NavLink } from "./nav-link";

type Lien = { href?: string; label: string; icon: string; match?: string[] };
type Section = { titre?: string; liens: Lien[] };

const NAVIGATION: Section[] = [
  { liens: [{ href: "/accueil", label: "Accueil", icon: "space_dashboard" }] },
  {
    titre: "Réglementation",
    liens: [
      { href: "/packs", label: "Packs réglementaires", icon: "menu_book" },
      { href: "/plan-conformite", label: "Plan de conformité", icon: "checklist" },
    ],
  },
  {
    titre: "GRC",
    liens: [
      { href: "/gouvernance/reunions", label: "Gouvernance", icon: "corporate_fare", match: ["/gouvernance"] },
      { href: "/risques", label: "Risques", icon: "crisis_alert" },
      { href: "/controle-interne/tests", label: "Contrôle interne", icon: "fact_check", match: ["/controle-interne"] },
      { href: "/audits/missions", label: "Conformité & audits", icon: "policy", match: ["/audits"] },
      { href: "/anti-corruption/declarations", label: "Anti-corruption", icon: "shield_with_heart", match: ["/anti-corruption"] },
    ],
  },
  {
    titre: "Suivi",
    liens: [
      { href: "/actions", label: "Mes actions", icon: "task_alt" },
      { href: "/preuves", label: "Preuves & documents", icon: "folder_supervised" },
      { href: "/rapports", label: "Rapports", icon: "summarize" },
    ],
  },
  {
    titre: "Extensions",
    liens: [
      { href: "/tiers", label: "Tiers", icon: "supervised_user_circle" },
      { label: "Cyber & continuité", icon: "shield" },
      { href: "/vie-privee", label: "Vie privée", icon: "lock_person" },
    ],
  },
];

const LIEN = "flex items-center gap-space-md px-space-md py-1.5 rounded-lg transition-colors";
const LIEN_ACTIF = "bg-secondary-container/40 text-primary-container font-semibold border-l-2 border-primary-container";
const LIEN_INACTIF = "text-body-sm text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface";

/** Entrée de navigation : lien si une route existe, sinon élément désactivé (module à venir). */
function Entree({ lien }: { lien: Lien }) {
  const contenu = (
    <>
      <Icon name={lien.icon} />
      <span>{lien.label}</span>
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
    <NavLink href={lien.href} match={lien.match} className={LIEN} activeClassName={LIEN_ACTIF} inactiveClassName={LIEN_INACTIF}>
      {contenu}
    </NavLink>
  );
}

function BarreLaterale() {
  return (
    <aside className="fixed top-0 left-0 z-50 flex h-screen w-sidebar flex-col justify-between border-r border-outline-variant/60 bg-surface-container-lowest select-none">
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex h-16 items-center gap-space-sm border-b border-outline-variant/50 px-space-lg">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-primary-container">
            <Icon name="verified_user" size="lg" className="text-on-primary" />
          </div>
          <div className="flex min-w-0 flex-col justify-center">
            <span className="truncate text-label-md leading-tight font-semibold tracking-tight text-primary">Govern One</span>
            <span className="text-tiny leading-tight tracking-widest text-on-surface-variant uppercase">Prudentiel GRC</span>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-space-sm py-space-md">
          <nav aria-label="Navigation principale" className="space-y-space-md">
            {NAVIGATION.map((section, i) => (
              <div key={section.titre ?? i}>
                {section.titre && <div className="px-space-md py-1 text-mini font-semibold tracking-wider text-on-surface-variant uppercase">{section.titre}</div>}
                <div className="space-y-0.5">
                  {section.liens.map((lien) => (
                    <Entree key={lien.label} lien={lien} />
                  ))}
                </div>
              </div>
            ))}
          </nav>
        </div>
      </div>
      <div className="border-t border-outline-variant/60 bg-surface-container-lowest p-space-sm">
        <nav aria-label="Outils" className="mb-space-sm space-y-0.5">
          <NavLink
            href="/govern-ai"
            className="flex items-center justify-between rounded-lg px-space-md py-1.5 text-body-sm transition-colors"
            activeClassName={LIEN_ACTIF}
            inactiveClassName={LIEN_INACTIF}
          >
            <span className="flex items-center gap-space-md">
              <Icon name="auto_awesome" className="text-primary-container" />
              <span>Govern AI</span>
            </span>
            <span className="rounded bg-secondary-fixed px-1.5 py-0.5 text-tiny font-semibold text-on-secondary-fixed-variant">IA</span>
          </NavLink>
          <Entree lien={{ href: "/administration/utilisateurs", label: "Administration", icon: "settings", match: ["/administration"] }} />
          <Entree lien={{ label: "Support réglementaire", icon: "help_outline" }} />
        </nav>
        <div className="border-t border-outline-variant/40 px-space-md py-space-xs pt-space-xs text-tiny leading-normal text-on-surface-variant">
          <span className="block font-medium text-on-surface">Govern One v2.4.1</span>
          <span className="text-micro opacity-75">ISO 27001 • SOC 2 Type II</span>
        </div>
      </div>
    </aside>
  );
}

function BarreDuHaut() {
  return (
    <header className="fixed top-0 right-0 left-sidebar z-40 flex h-16 items-center justify-between border-b border-outline-variant/60 bg-surface-container-lowest px-space-xl">
      <div className="flex items-center gap-space-lg">
        <button
          type="button"
          className="flex items-center gap-space-sm rounded-lg border border-outline-variant/70 bg-surface-container-low px-space-md py-1.5 transition-colors hover:bg-surface-container"
        >
          <Icon name="account_balance" className="text-primary-container" />
          <span className="max-w-65 truncate text-label-sm font-medium text-on-surface">Groupe Atlantique › Filiale Sénégal</span>
          <Icon name="expand_more" size="sm" className="text-on-surface-variant" />
          <span className="ml-1 rounded bg-secondary-fixed px-1.5 py-0.5 text-tiny font-semibold text-on-secondary-fixed-variant">UEMOA</span>
        </button>
        <div className="relative flex items-center">
          <Icon name="search" className="absolute left-space-md text-on-surface-variant" />
          <input
            type="search"
            aria-label="Recherche globale"
            placeholder="Rechercher obligation, risque, preuve..."
            className="h-input w-80 rounded-lg border border-outline-variant/70 bg-surface-container-lowest pr-14 pl-9 text-body-sm text-on-surface transition-all placeholder:text-on-surface-variant focus:border-primary-container focus:ring-1 focus:ring-primary-container focus:outline-hidden"
          />
          <kbd className="absolute right-space-md rounded border border-outline-variant/50 bg-surface-container px-1.5 py-0.5 text-mini text-on-surface-variant">Ctrl+K</kbd>
        </div>
      </div>
      <div className="flex items-center gap-space-md">
        <NavLink
          href="/govern-ai"
          className="flex h-9 items-center gap-space-xs rounded-lg border border-outline-variant/60 px-space-md text-label-sm font-semibold text-primary-container transition-colors"
          activeClassName="bg-secondary-container/40"
          inactiveClassName="bg-surface-container-low hover:bg-secondary-container/30"
        >
          <Icon name="auto_awesome" size="sm" />
          <span>Govern AI</span>
        </NavLink>
        <div className="relative">
          <button type="button" aria-label="Notifications" className="flex h-9 w-9 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-high">
            <Icon name="notifications" size="lg" />
          </button>
          <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-error text-tiny font-bold text-on-error ring-2 ring-surface-container-lowest">3</span>
        </div>
        <div className="mx-1 h-6 w-px bg-outline-variant/60" />
        <div className="flex cursor-pointer items-center gap-space-sm pl-1">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-on-primary shadow-xs">
            <Icon name="person" className="text-on-primary" />
          </div>
          <div className="hidden flex-col text-left leading-tight lg:flex">
            <div className="flex items-center gap-1">
              <span className="text-label-sm font-semibold text-on-surface">Adesuwa Okonkwo</span>
              <Icon name="verified" size="xs" className="text-primary" title="Accréditation eIDAS active" />
            </div>
            <span className="max-w-42.5 truncate text-mini text-on-surface-variant">Dir. Conformité &amp; Risques</span>
          </div>
          <Icon name="expand_more" size="sm" className="text-on-surface-variant" />
        </div>
      </div>
    </header>
  );
}

/** Cadre de l'espace organisation : barre latérale 240 px et barre du haut fixes. */
export function OrganisationShell({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <div className="min-h-screen bg-background text-on-surface antialiased">
        <BarreLaterale />
        <div className="pl-sidebar">
          <BarreDuHaut />
          {children}
        </div>
      </div>
    </ToastProvider>
  );
}
