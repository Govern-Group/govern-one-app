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

type Lien = { href?: string; label: string; icon: string };
type Section = { titre: string; liens: Lien[] };

const NAVIGATION: Section[] = [
  {
    titre: "Espace Partenaire",
    liens: [
      { label: "Tableau de bord", icon: "grid_view" },
      { href: "/partenaire/cohortes", label: "Cohortes", icon: "folder_shared" },
      { label: "Startups", icon: "rocket_launch" },
      { label: "Opportunités", icon: "handshake" },
    ],
  },
  {
    titre: "Gestion & Revenus",
    liens: [
      { href: "/partenaire/commissions", label: "Commissions", icon: "receipt_long" },
      { label: "Ressources", icon: "menu_book" },
      { label: "Support", icon: "support_agent" },
    ],
  },
];

/** Entrées du menu utilisateur de l'espace partenaire. */
const MENU_COMPTE: EntreeMenu[][] = [
  [
    { href: "/partenaire/cohortes", label: "Cohortes", icon: "folder_shared", description: "Pilotage de la Cohorte 2027" },
    { href: "/partenaire/commissions", label: "Commissions", icon: "receipt_long", description: "Relevés et paliers de rétribution" },
  ],
  [{ href: "/accueil", label: "Basculer vers Vue Client", icon: "swap_horiz" }],
];

const LIEN = `flex items-center gap-space-md px-space-sm py-space-xs rounded-lg transition-colors text-label-md ${REPLI.centre}`;
const LIEN_ACTIF = "bg-primary-container text-on-primary font-semibold";
const LIEN_INACTIF = "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface";

async function Entree({ lien }: { lien: Lien }) {
  const t = await getT();
  const contenu = (
    <>
      <Icon name={lien.icon} size="lg" />
      <span className={REPLI.masque}>{t(lien.label)}</span>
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
    <NavLink href={lien.href} title={t(lien.label)} className={LIEN} activeClassName={LIEN_ACTIF} inactiveClassName={LIEN_INACTIF}>
      {contenu}
    </NavLink>
  );
}

/** Cadre de l'espace partenaire (incubateurs, Business Unit) : barre latérale repliable (288 px / 72 px). */
export async function PartenaireShell({ children }: { children: ReactNode }) {
  const t = await getT();
  const [session, notifications] = await Promise.all([getSessionEspace("partenaire"), getNotifications("partenaire")]);
  return (
    <ToastProvider>
      <CadreRepliable largeur="large" className="bg-surface text-body-md text-on-surface antialiased">
        <aside className={`fixed top-0 left-0 z-50 flex h-full ${REPLI.barre} flex-col justify-between border-r border-outline-variant/50 bg-surface-container-lowest`}>
          <div className="flex flex-col">
            <div className={`flex h-16 items-center justify-between border-b border-outline-variant/40 px-space-lg ${REPLI.centre}`}>
              <div className="flex items-center gap-space-sm">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-container">
                  <Icon name="shield_with_house" size="lg" className="text-on-primary" />
                </div>
                <div className={REPLI.masque}>
                  <span className="block text-headline-sm leading-tight tracking-tight text-primary">{t("Govern One")}</span>
                  <span className="block text-caption font-semibold tracking-wider text-secondary uppercase">{t("Espace Partenaire")}</span>
                </div>
              </div>
              <span className={`rounded bg-secondary-fixed px-space-xs py-0.5 text-tiny font-semibold tracking-wider text-on-secondary-fixed-variant uppercase ${REPLI.masque}`}>
                {t("Partner Plus")}
              </span>
            </div>
            <button
              type="button"
              title={t("Orange Fab Sénégal · Hub Afrique de l'Ouest")}
              className={`flex items-center justify-between border-b border-outline-variant/30 bg-surface-container-low/60 px-space-lg py-space-md text-left ${REPLI.centre}`}
            >
              <span className="flex items-center gap-space-sm">
                <span className="flex h-7 w-7 items-center justify-center rounded bg-surface-container-high text-caption font-bold text-primary">OF</span>
                <span className={`overflow-hidden ${REPLI.masque}`}>
                  <span className="block truncate text-label-sm leading-tight font-semibold text-on-surface">{t("Orange Fab Sénégal")}</span>
                  <span className="block truncate text-caption text-on-surface-variant">{t("Hub Afrique de l'Ouest")}</span>
                </span>
              </span>
              <Icon name="unfold_more" className={`text-outline ${REPLI.masque}`} />
            </button>
            {NAVIGATION.map((section) => (
              <div key={section.titre} className="px-space-md py-space-sm">
                <p className={`px-space-sm py-space-xs text-caption font-semibold tracking-wider text-outline uppercase ${REPLI.masque}`}>{t(section.titre)}</p>
                <nav aria-label={t(section.titre)} className="space-y-0.5">
                  {section.liens.map((lien) => (
                    <Entree key={lien.label} lien={lien} />
                  ))}
                </nav>
              </div>
            ))}
          </div>
          <div className="space-y-space-sm border-t border-outline-variant/40 p-space-md">
            <BoutonRepli />
            <div className={`rounded-lg border border-outline-variant/40 bg-surface-container-low p-space-sm ${REPLI.masque}`}>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-caption font-semibold text-on-surface-variant uppercase">{t("Account Executive")}</span>
                <span className="h-2 w-2 rounded-full bg-secondary" />
              </div>
              <p className="truncate text-label-sm font-semibold text-on-surface">{t("Aïssatou Ba")}</p>
              <p className="mb-2 truncate text-caption text-outline">aissatou.ba@govern-one.com</p>
              <button
                type="button"
                className="flex w-full items-center justify-center gap-1.5 rounded border border-outline-variant bg-surface-container-lowest px-2 py-1 text-label-sm text-on-surface transition-colors hover:bg-surface-container"
              >
                <Icon name="chat" size="sm" />
                <span>{t("Contacter l'équipe")}</span>
              </button>
            </div>
            <div className="space-y-0.5 pt-1">
              <span
                aria-disabled="true"
                title={t("Passeport Investisseur API · bientôt disponible")}
                className={`flex items-center justify-between rounded px-space-sm py-1 text-caption text-on-surface-variant ${REPLI.centre}`}
              >
                <span className={REPLI.masque}>{t("Passeport Investisseur API")}</span>
                <Icon name="open_in_new" size="xs" />
              </span>
              <NavLink
                href="/accueil"
                title={t("Basculer vers Vue Client")}
                className={`flex items-center justify-between rounded px-space-sm py-1 text-caption transition-colors ${REPLI.centre}`}
                activeClassName=""
                inactiveClassName="text-on-surface-variant hover:text-on-surface"
              >
                <span className={REPLI.masque}>{t("Basculer vers Vue Client")}</span>
                <Icon name="swap_horiz" size="xs" />
              </NavLink>
            </div>
          </div>
        </aside>
        <div className={REPLI.contenu}>
          <header
            className={`fixed top-0 right-0 ${REPLI.barreDuHaut} z-40 flex h-16 items-center justify-between gap-space-lg border-b border-outline-variant/40 bg-surface/90 px-space-xl backdrop-blur-md`}
          >
            <div className="flex max-w-xl flex-1 items-center gap-space-md">
              <div className="relative w-full">
                <Icon name="search" className="absolute top-1/2 left-3 -translate-y-1/2 text-outline" />
                <input
                  type="search"
                  aria-label={t("Recherche")}
                  placeholder={t("Rechercher une startup, une cohorte, un deal, une commission...")}
                  className="h-9 w-full rounded-lg border border-outline-variant/50 bg-surface-container-lowest pr-14 pl-9 text-body-sm text-on-surface placeholder:text-outline focus:border-primary-container focus:ring-1 focus:ring-primary-container focus:outline-hidden"
                />
                <kbd className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded border border-outline-variant bg-surface-container-high px-1.5 py-0.5 text-tiny font-semibold text-on-surface-variant">
                  Ctrl+K
                </kbd>
              </div>
              <button type="button" className="hidden items-center gap-1.5 rounded-lg border border-outline-variant/50 bg-surface-container-low px-space-sm py-1 xl:flex">
                <Icon name="flag" size="sm" className="text-secondary" />
                <span className="max-w-37.5 truncate text-label-sm font-semibold text-on-surface">{t("Cohorte 2027")}</span>
                <Icon name="arrow_drop_down" size="sm" className="text-outline" />
              </button>
            </div>
            <div className="flex items-center gap-space-sm">
              <button
                type="button"
                className="flex h-9 items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container-lowest px-space-md text-label-sm text-on-surface transition-colors hover:bg-surface-container-low"
              >
                <Icon name="add" />
                <span className="hidden lg:inline">{t("Enregistrer une opportunité")}</span>
              </button>
              <button type="button" className="flex h-9 items-center gap-1.5 rounded-lg bg-primary-container px-space-md text-label-sm text-on-primary transition-colors hover:bg-primary">
                <Icon name="person_add" />
                <span className="hidden md:inline">{t("Inviter une startup")}</span>
              </button>
              <div className="mx-1 h-5 w-px bg-outline-variant/60" />
              <SelecteurLangue />
              <MenuNotifications notifications={notifications} variante="partenaire" />
              <MenuUtilisateur {...session} entrees={MENU_COMPTE} nomVisible="2xl" />
            </div>
          </header>
          {children}
        </div>
      </CadreRepliable>
    </ToastProvider>
  );
}
