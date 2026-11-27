import { Suspense, type ReactNode } from "react";
import { Icon, ToastProvider } from "@/components/ui";
import { getNotifications } from "@/lib/api/notifications";
import { BoutonRepli, CadreRepliable } from "./barre-repliable";
import { MenuNotifications } from "./menu-notifications";
import { getIdentiteConnectee } from "@/lib/api/session";
import { MenuUtilisateur, type EntreeMenu } from "./menu-utilisateur";
import { NavLink } from "./nav-link";
import { RechercheGlobale } from "./recherche-globale";
import { REPLI } from "./repli";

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

const LIEN = `flex items-center gap-space-md px-space-md py-1.5 rounded-lg transition-colors ${REPLI.centre}`;
const LIEN_ACTIF = "bg-secondary-container/40 text-primary-container font-semibold border-l-2 border-primary-container";
const LIEN_INACTIF = "text-body-sm text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface";

/** Entrée de navigation : lien si une route existe, sinon élément désactivé (module à venir). */
function Entree({ lien }: { lien: Lien }) {
  const contenu = (
    <>
      <Icon name={lien.icon} />
      <span className={REPLI.masque}>{lien.label}</span>
    </>
  );
  if (!lien.href) {
    return (
      <span aria-disabled="true" title={`${lien.label} — bientôt disponible`} className={`${LIEN} ${LIEN_INACTIF} cursor-default`}>
        {contenu}
      </span>
    );
  }
  return (
    <NavLink href={lien.href} match={lien.match} title={lien.label} className={LIEN} activeClassName={LIEN_ACTIF} inactiveClassName={LIEN_INACTIF}>
      {contenu}
    </NavLink>
  );
}

function BarreLaterale() {
  return (
    <aside className={`fixed top-0 left-0 z-50 flex h-screen ${REPLI.barre} flex-col justify-between border-r border-outline-variant/60 bg-surface-container-lowest select-none`}>
      <div className="flex min-h-0 flex-1 flex-col">
        <div className={`flex h-16 items-center gap-space-sm border-b border-outline-variant/50 px-space-lg ${REPLI.centre}`}>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-primary-container">
            <Icon name="verified_user" size="lg" className="text-on-primary" />
          </div>
          <div className={`flex min-w-0 flex-col justify-center ${REPLI.masque}`}>
            <span className="truncate text-label-md leading-tight font-semibold tracking-tight text-primary">Govern One</span>
            <span className="text-tiny leading-tight tracking-widest text-on-surface-variant uppercase">Prudentiel GRC</span>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-space-sm py-space-md">
          <nav aria-label="Navigation principale" className="space-y-space-md">
            {NAVIGATION.map((section, i) => (
              <div key={section.titre ?? i}>
                {section.titre && <div className={`px-space-md py-1 text-mini font-semibold tracking-wider text-on-surface-variant uppercase ${REPLI.masque}`}>{section.titre}</div>}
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
        <BoutonRepli />
        <div className={`px-space-md py-space-xs text-tiny leading-normal text-on-surface-variant ${REPLI.masque}`}>
          <span className="block font-medium text-on-surface">Govern One v2.4.1</span>
          <span className="text-micro opacity-75">ISO 27001 • SOC 2 Type II</span>
        </div>
      </div>
    </aside>
  );
}

async function BarreDuHaut() {
  // Identité d'abord : sa lecture du cookie rend le rendu dynamique avant la lecture en cache des notifications
  // (en parallèle, le cache horodatait pendant le prérendu : erreur « Date.now() while prerendering »).
  const moi = await getIdentiteConnectee();
  const notifications = await getNotifications("organisation");
  return (
    <header className={`fixed top-0 right-0 ${REPLI.barreDuHaut} z-40 flex h-16 items-center justify-between border-b border-outline-variant/60 bg-surface-container-lowest px-space-xl`}>
      <div className="flex items-center gap-space-lg">
        {moi.perimetre && (
          // Périmètre de l’utilisateur connecté (lecture seule : l’API ne propose pas de bascule d’entité).
          <div title="Votre périmètre" className="flex items-center gap-space-sm rounded-lg border border-outline-variant/70 bg-surface-container-low px-space-md py-1.5">
            <Icon name="account_balance" className="text-primary-container" />
            <span className="max-w-65 truncate text-label-sm font-medium text-on-surface">{moi.perimetre}</span>
            {moi.zone && <span className="ml-1 rounded bg-secondary-fixed px-1.5 py-0.5 text-tiny font-semibold text-on-secondary-fixed-variant">{moi.zone}</span>}
          </div>
        )}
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
          entrees={menuCompte(
            moi.reelle,
            moi.permissions.some((p) => p.startsWith("users.") || p.startsWith("settings.")),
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
  return <header className={`fixed top-0 right-0 ${REPLI.barreDuHaut} z-40 h-16 border-b border-outline-variant/60 bg-surface-container-lowest`} />;
}

/** Cadre de l'espace organisation : barre latérale repliable (240 px / 72 px) et barre du haut fixes. */
export function OrganisationShell({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <CadreRepliable className="bg-background text-on-surface antialiased">
        <BarreLaterale />
        <div className={REPLI.contenu}>
          <Suspense fallback={<BarreDuHautAttente />}>
            <BarreDuHaut />
          </Suspense>
          {children}
        </div>
      </CadreRepliable>
    </ToastProvider>
  );
}
