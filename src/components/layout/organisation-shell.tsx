import { Suspense, type ReactNode } from "react";
import { Icon, ToastProvider } from "@/components/ui";
import { getNotifications } from "@/lib/api/notifications";
import { BoutonRepli, CadreRepliable } from "./barre-repliable";
import { BulleNavigation } from "./bulle-navigation";
import { getActionsDeLaSemaine, getCotationsEnAttente, getTestsEnRevue } from "@/lib/api/compteurs-navigation";
import { MenuNotifications } from "./menu-notifications";
import { SelecteurLangue } from "./selecteur-langue";
import { getIdentiteConnectee } from "@/lib/api/session";
import { MenuUtilisateur, type EntreeMenu } from "./menu-utilisateur";
import { NavLink } from "./nav-link";
import { RechercheGlobale } from "./recherche-globale";
import { REPLI } from "./repli";
import { CADRE } from "@/i18n/en/cadre";
import type { Traducteur } from "@/i18n/langues";
import { getT } from "@/i18n/serveur";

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
      { href: "/consolidation", label: "Consolidation de groupe", icon: "account_tree" },
      { href: "/relations", label: "Carte des relations", icon: "hub" },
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

/** Entrées du menu utilisateur de l'espace organisation. */
const MENU_COMPTE: EntreeMenu[][] = [
  [
    { href: "/profil", label: "Mon profil", icon: "account_circle", description: "Identité, rôles et habilitations" },
    { href: "/profil#securite", label: "Sécurité du compte", icon: "shield_lock", description: "MFA, sessions, certificat eIDAS" },
    { href: "/profil#preferences", label: "Préférences", icon: "tune", description: "Langue, notifications, affichage" },
  ],
  [
    { href: "/actions", label: "Mes actions", icon: "task_alt" },
    { href: "/administration/utilisateurs", label: "Administration", icon: "settings" },
  ],
];

/** Entrées du menu traduites. */
const traduireMenu = (t: Traducteur, menu: EntreeMenu[][]) => menu.map((g) => g.map((e) => ({ ...e, label: t(e.label), description: e.description && t(e.description) })));

/** Mode API : pas de préférences modifiables ni de certificat eIDAS ; l’administration suppose la permission d’y accéder. */
function menuCompte(reelle: boolean, administrateur: boolean): EntreeMenu[][] {
  if (!reelle) return MENU_COMPTE;
  return [
    [
      { href: "/profil", label: "Mon profil", icon: "account_circle", description: "Identité, rôles et habilitations" },
      { href: "/profil#securite", label: "Sécurité du compte", icon: "shield_lock", description: "Double authentification, sessions" },
    ],
    [{ href: "/actions", label: "Mes actions", icon: "task_alt" }, ...(administrateur ? [{ href: "/administration/utilisateurs", label: "Administration", icon: "settings" }] : [])],
  ];
}

/** Compteur d’une entrée : pastille chiffrée (dépliée) ou point de couleur (repliée). */
type Compteur = "cotations" | "tests" | "actions";
const COMPTEURS: Record<Compteur, { lire: () => Promise<number>; texte: string; ton: "danger" | "warning" | "succes"; pastille: string; point: string }> = {
  cotations: { lire: getCotationsEnAttente, texte: "{n} à valider", ton: "danger", pastille: "bg-danger-tint text-danger", point: "bg-danger" },
  tests: { lire: getTestsEnRevue, texte: "{n} à revoir", ton: "warning", pastille: "bg-warning-tint text-warning", point: "bg-warning" },
  actions: { lire: getActionsDeLaSemaine, texte: "{n} cette semaine", ton: "succes", pastille: "bg-forest-tint text-primary-container", point: "bg-forest-secondary" },
};
const COMPTEUR_DU_LIEN: Record<string, Compteur> = { "/risques": "cotations", "/controle-interne/tests": "tests", "/actions": "actions" };

async function CompteurEntree({ type, t }: { type: Compteur; t: Traducteur }) {
  const c = COMPTEURS[type];
  const n = await c.lire();
  if (!n) return null;
  return (
    <span data-compteur={t(c.texte, { n })} data-ton={c.ton} className="contents">
      <span className={`ml-auto rounded-full px-1.5 text-mini font-bold tabular ${c.pastille} ${REPLI.masque}`}>{n}</span>
      <span aria-hidden className={`absolute top-1.5 right-2 h-1.5 w-1.5 rounded-full ring-2 ring-surface-container-lowest ${c.point} ${REPLI.visibleSiReplie}`} />
    </span>
  );
}

const LIEN = `relative flex h-9 items-center gap-space-sm rounded-lg px-2.5 text-compact transition-colors ${REPLI.centre}`;
/** Entrée active : fond vert plein, icône (pleine) et libellé en blanc. */
const LIEN_ACTIF = "bg-primary-container font-semibold text-on-primary shadow-xs [&_.material-symbols-outlined]:text-on-primary [&_.material-symbols-outlined]:[font-variation-settings:'FILL'_1]";
const LIEN_INACTIF = "font-medium text-on-surface-variant hover:bg-surface-container-low hover:text-ink [&_.material-symbols-outlined]:text-ink-muted";

/** Entrée de navigation : lien si une route existe, sinon élément désactivé (module à venir). */
function Entree({ lien, t }: { lien: Lien; t: Traducteur }) {
  const label = t(lien.label);
  const compteur = lien.href ? COMPTEUR_DU_LIEN[lien.href] : undefined;
  const contenu = (
    <>
      <Icon name={lien.icon} size="lg" />
      <span className={`min-w-0 flex-1 truncate ${REPLI.masque}`}>{label}</span>
      {compteur && (
        <Suspense fallback={null}>
          <CompteurEntree type={compteur} t={t} />
        </Suspense>
      )}
    </>
  );
  if (!lien.href) {
    return (
      <span aria-disabled="true" data-bulle={t("{label} · bientôt disponible", { label })} className={`${LIEN} cursor-default text-outline [&_.material-symbols-outlined]:text-outline-variant`}>
        {contenu}
        <span className={`rounded-full border border-dashed border-outline-variant px-1.5 text-tiny font-semibold text-outline ${REPLI.masque}`}>{t("Bientôt")}</span>
      </span>
    );
  }
  return (
    <NavLink href={lien.href} match={lien.match} bulle={label} className={LIEN} activeClassName={LIEN_ACTIF} inactiveClassName={LIEN_INACTIF}>
      {contenu}
    </NavLink>
  );
}

/** Barre latérale flottante : carte détachée du bord, repliable (240 px / 72 px). */
async function BarreLaterale() {
  const [t, moi] = await Promise.all([getT(CADRE), getIdentiteConnectee()]);
  const perimetre = [moi.perimetre.split(" › ").at(-1), moi.zone].filter(Boolean).join(" · ");
  return (
    <aside
      className={`fixed top-space-md bottom-space-md left-space-md z-50 flex ${REPLI.barre} flex-col overflow-hidden rounded-full border border-line/70 bg-surface-container-lowest shadow-xs select-none`}
    >
      <BulleNavigation />
      {/* En-tête : marque, périmètre et bouton de repli */}
      <div className={`flex items-center gap-space-sm px-space-md pt-space-md pb-space-sm ${REPLI.centre}`}>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-forest-secondary to-forest-darker">
          <Icon name="verified_user" size="md" className="text-primary-fixed" filled />
        </div>
        <div className={`min-w-0 flex-1 ${REPLI.masque}`}>
          <p className="truncate text-regular leading-tight font-bold tracking-tight text-primary">Govern One</p>
          <p className="truncate text-mini text-ink-muted" title={moi.perimetre || undefined}>
            {perimetre || t("Prudentiel GRC")}
          </p>
        </div>
        <div className={REPLI.masque}>
          <BoutonRepli variante="icone" />
        </div>
      </div>

      <nav aria-label={t("Navigation principale")} className="flex min-h-0 flex-1 flex-col gap-space-md overflow-x-hidden overflow-y-auto px-2.5 py-space-xs [scrollbar-width:thin]">
        {NAVIGATION.map((section, i) => (
          <div key={section.titre ?? i} className="flex flex-col gap-0.5">
            {i > 0 && <span aria-hidden className={`mx-auto mb-1.5 h-px w-6 bg-line ${REPLI.visibleSiReplie}`} />}
            {section.titre && <p className={`px-2.5 pb-1 text-mini font-semibold text-outline ${REPLI.masque}`}>{t(section.titre)}</p>}
            {section.liens.map((lien) => (
              <Entree key={lien.label} lien={lien} t={t} />
            ))}
          </div>
        ))}
      </nav>

      {/* Pied : édition et conformité (déplié) ; édition et bouton de dépli (replié) */}
      <div className={`m-space-sm flex items-center gap-space-sm rounded-lg bg-canvas px-space-md py-space-sm ${REPLI.masque}`}>
        <Icon name="workspace_premium" size="md" className="text-forest-secondary" filled />
        <div className="min-w-0 leading-tight">
          <p className="truncate text-body-sm font-semibold text-ink">{moi.edition ? t("Édition {edition}", { edition: moi.edition }) : "Govern One"}</p>
          <p className="truncate text-tiny text-outline">v2.4.1 · ISO 27001 · SOC 2</p>
        </div>
      </div>
      <div className={`flex-col items-center gap-space-sm pt-space-sm pb-space-md ${REPLI.visibleSiReplie}`}>
        <span data-bulle={moi.edition ? t("Édition {edition}", { edition: moi.edition }) : "Govern One v2.4.1"} className="flex h-8 w-8 items-center justify-center">
          <Icon name="workspace_premium" size="md" className="text-forest-secondary" filled />
        </span>
        <BoutonRepli variante="icone" />
      </div>
    </aside>
  );
}

async function BarreDuHaut() {
  // Identité d'abord : sa lecture du cookie rend le rendu dynamique avant la lecture en cache des notifications
  // (en parallèle, le cache horodatait pendant le prérendu : erreur « Date.now() while prerendering »).
  const moi = await getIdentiteConnectee();
  const [notifications, t] = await Promise.all([getNotifications("organisation"), getT(CADRE)]);
  return (
    <header
      className={`fixed top-space-md right-space-md ${REPLI.barreDuHautFlottante} z-40 flex h-16 items-center justify-between rounded-full border border-line/70 bg-surface-container-lowest/90 px-space-lg shadow-xs backdrop-blur-md`}
    >
      <div className="flex items-center gap-space-lg">
        <RechercheGlobale />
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
        <SelecteurLangue />
        <MenuNotifications notifications={notifications} variante="organisation" parametresHref={moi.reelle ? undefined : "/profil#preferences"} />
        <div className="mx-1 h-6 w-px bg-outline-variant/60" />
        <MenuUtilisateur
          prenom={moi.prenom}
          nom={moi.nom}
          initiales={moi.initiales}
          fonction={moi.fonction}
          email={moi.email}
          role={moi.role}
          entite={moi.entite}
          entrees={traduireMenu(
            t,
            menuCompte(
              moi.reelle,
              moi.permissions.some((p) => p.startsWith("users.") || p.startsWith("settings.")),
            ),
          )}
          verifie={moi.verifie}
          deconnexionReelle={moi.reelle}
        />
      </div>
    </header>
  );
}

/** Barre du haut vide le temps de lire la session (même hauteur, pas de saut de mise en page). */
function BarreDuHautAttente() {
  return <header className={`fixed top-space-md right-space-md ${REPLI.barreDuHautFlottante} z-40 h-16 rounded-full border border-line/70 bg-surface-container-lowest shadow-xs`} />;
}

/** Cadre de l'espace organisation : barre latérale flottante repliable (240 px / 72 px) et barre du haut fixe, sans fond. */
export function OrganisationShell({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <CadreRepliable className="bg-background text-on-surface antialiased">
        <Suspense
          fallback={<aside aria-hidden className={`fixed top-space-md bottom-space-md left-space-md z-50 ${REPLI.barre} rounded-full border border-line/70 bg-surface-container-lowest shadow-xs`} />}
        >
          <BarreLaterale />
        </Suspense>
        {/* La capsule du haut est décalée de space-md : le contenu descend d’autant. */}
        <div className={`${REPLI.contenuFlottant} pt-space-md`}>
          <Suspense fallback={<BarreDuHautAttente />}>
            <BarreDuHaut />
          </Suspense>
          {children}
        </div>
      </CadreRepliable>
    </ToastProvider>
  );
}
