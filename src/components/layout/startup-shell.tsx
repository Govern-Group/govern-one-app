import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, ToastProvider } from "@/components/ui";
import { getNotifications } from "@/lib/api/notifications";
import { BoutonRepli, CadreRepliable } from "./barre-repliable";
import { MenuNotifications } from "./menu-notifications";
import { SelecteurLangue } from "./selecteur-langue";
import { getSessionEspace } from "@/lib/api/profil";
import { MenuUtilisateur, type EntreeMenu } from "./menu-utilisateur";
import { NavLink } from "./nav-link";
import { REPLI } from "./repli";
import { getT } from "@/i18n/serveur";
import { Tr } from "@/i18n/client";

type Lien = { href?: string; label: string; icon: string; badge?: ReactNode; match?: string[] };

const NAVIGATION: Lien[] = [
  { href: "/startup", label: "Accueil", icon: "grid_view" },
  {
    href: "/startup#parcours",
    label: "Mon parcours",
    icon: "route",
    match: [],
    badge: (
      <span className="rounded bg-surface-container px-space-xs py-0.5 text-caption font-medium text-on-surface-variant">
        <Tr>{"Étape 2/6"}</Tr>
      </span>
    ),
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

const LIEN = `flex items-center justify-between px-space-md py-space-sm rounded-lg transition-colors ${REPLI.centre}`;
const LIEN_ACTIF = "bg-primary-container text-on-primary font-semibold";
const LIEN_INACTIF = "text-on-surface-variant hover:bg-surface-container hover:text-on-surface";

async function Entree({ lien }: { lien: Lien }) {
  const t = await getT();
  const contenu = (
    <>
      <span className="flex items-center gap-space-md">
        <Icon name={lien.icon} size="lg" />
        <span className={`text-label-md ${REPLI.masque}`}>{t(lien.label)}</span>
      </span>
      {lien.badge && <span className={REPLI.masque}>{lien.badge}</span>}
    </>
  );
  if (!lien.href) {
    return (
      <span aria-disabled="true" title={t("{label} · bientôt disponible", { label: lien.label })} className={`${LIEN} ${LIEN_INACTIF} cursor-default`}>
        {contenu}
      </span>
    );
  }
  return (
    <NavLink href={lien.href} match={lien.match} exact={lien.href === "/startup"} title={t(lien.label)} className={LIEN} activeClassName={LIEN_ACTIF} inactiveClassName={LIEN_INACTIF}>
      {contenu}
    </NavLink>
  );
}

/** Cadre de la Startup Edition : barre latérale repliable (288 px / 72 px) et barre du haut. */
export async function StartupShell({ children }: { children: ReactNode }) {
  const t = await getT();
  const [session, notifications] = await Promise.all([getSessionEspace("startup"), getNotifications("startup")]);
  return (
    <ToastProvider>
      <CadreRepliable largeur="large" className="bg-surface text-body-md text-on-surface antialiased">
        <aside className={`fixed top-0 left-0 z-50 flex h-full ${REPLI.barre} flex-col justify-between bg-surface-container-lowest shadow-hairline`}>
          <div className="flex flex-col">
            <div className="p-space-lg">
              <div className={`flex items-center gap-space-sm ${REPLI.centre}`}>
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-container">
                  <Icon name="verified_user" className="text-on-primary" />
                </div>
                <div className={REPLI.masque}>
                  <span className="text-headline-sm tracking-tight text-primary">{t("Govern One")}</span>
                  <span className="block text-caption font-semibold tracking-wider text-secondary uppercase">{t("Startup Edition")}</span>
                </div>
              </div>
              <div className={`mt-space-md flex items-center justify-between rounded-lg bg-surface-container-low p-space-sm ${REPLI.masque}`}>
                <span className="inline-flex items-center gap-space-xs rounded bg-secondary-container px-space-xs py-0.5 text-caption font-semibold text-on-secondary-container">
                  <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
                  {t("Plan Essential")}
                </span>
                <Link href="/startup/passeport" className="text-caption font-medium text-secondary transition-colors hover:text-primary">
                  {t("Passer à Growth →")}
                </Link>
              </div>
              <div className={`mt-space-sm flex items-center gap-space-xs rounded bg-surface-container px-space-sm py-space-xs ${REPLI.masque}`}>
                <Icon name="corporate_fare" size="sm" className="text-outline" />
                <span className="truncate text-caption text-on-surface-variant">{t("Incubateur X · Cohorte 2027")}</span>
              </div>
            </div>
            <nav aria-label={t("Navigation Startup Edition")} className="mt-space-xs space-y-1 px-space-md">
              {NAVIGATION.map((lien) => (
                <Entree key={lien.label} lien={lien} />
              ))}
            </nav>
          </div>
          <div className="p-space-md">
            <BoutonRepli />
          </div>
        </aside>
        <div className={REPLI.contenu}>
          <header className={`fixed top-0 right-0 ${REPLI.barreDuHaut} z-40 flex h-16 items-center justify-between bg-surface/90 px-space-xl shadow-hairline backdrop-blur-xl`}>
            <div className="flex items-center gap-space-lg">
              <div className="flex flex-col">
                <div className="flex items-center gap-space-xs text-caption text-on-surface-variant">
                  <span className="font-medium text-secondary">{t("Startup Edition")}</span>
                  <span>›</span>
                  <span>{t("Tableau de bord & Parcours Guidé")}</span>
                </div>
                <button type="button" className="group flex items-center gap-space-xs text-left">
                  <span className="text-label-md font-semibold text-primary transition-colors group-hover:text-secondary">{t("PayWave Africa SAS (Sénégal) • Seed Stage")}</span>
                  <Icon name="unfold_more" size="sm" className="text-outline transition-colors group-hover:text-primary" />
                </button>
              </div>
            </div>
            <div className="mx-space-xl max-w-lg flex-1">
              <div className="relative flex w-full items-center">
                <Icon name="search" className="absolute left-3 text-outline" />
                <input
                  type="search"
                  aria-label={t("Recherche")}
                  placeholder={t("Rechercher une politique, un risque, un modèle...")}
                  className="h-input w-full rounded-lg bg-surface-container-lowest pr-space-md pl-9 text-body-sm text-on-surface shadow-hairline-soft transition-all placeholder:text-outline focus:ring-2 focus:ring-primary focus:outline-hidden"
                />
              </div>
            </div>
            <div className="flex items-center gap-space-md">
              <button
                type="button"
                className="inline-flex h-control-sm items-center gap-space-xs rounded-full bg-primary-container px-space-md text-on-primary shadow-xs transition-colors hover:bg-primary"
              >
                <Icon name="auto_awesome" size="sm" />
                <span className="text-label-sm font-semibold">{t("Govern AI")}</span>
              </button>
              <SelecteurLangue />
              <MenuNotifications notifications={notifications} variante="startup" />
              <div className="pl-space-sm">
                <MenuUtilisateur {...session} entrees={MENU_COMPTE} />
              </div>
            </div>
          </header>
          {children}
        </div>
      </CadreRepliable>
    </ToastProvider>
  );
}
