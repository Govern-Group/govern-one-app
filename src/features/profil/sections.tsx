import Link from "next/link";
import { Badge, Icon, ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { CompteUtilisateur, DroitsModule } from "@/types/administration";
import type { ProfilUtilisateur } from "@/types/profil";
import { CarteProfil, HeroIdentite, PastilleSombre, SousTitre } from "./blocs";
import { SessionsActives } from "./sessions";
import { getT } from "@/i18n/serveur";

/** Carte d'identité : avatar, fonction, statuts et indicateurs personnels. */
export async function IdentiteProfil({ profil }: { profil: ProfilUtilisateur }) {
  const t = await getT();
  const { utilisateur: u, compte, complement, filiale } = profil;
  const indicateurs = [
    { libelle: t("Actions ouvertes"), valeur: complement.indicateurs.actionsOuvertes, href: "/actions" },
    { libelle: t("Validations en attente"), valeur: complement.indicateurs.validationsEnAttente, href: "/actions" },
    { libelle: t("Preuves déposées"), valeur: complement.indicateurs.preuvesDeposees, href: "/preuves" },
    { libelle: t("Taux de clôture"), valeur: `${complement.indicateurs.tauxCloture} %`, href: "/actions" },
  ];
  return (
    <HeroIdentite
      initiales={u.initiales}
      nom={`${u.prenom} ${u.nom}`}
      certifie={compte.eidas}
      libelleCertifie={t("Accréditation eIDAS active")}
      sousTitre={
        <>
          {compte.rolePrincipal}
          {filiale?.nom && ` · ${filiale.nom}`}
        </>
      }
      pastilles={
        <>
          <PastilleSombre accent>
            <span aria-hidden className="h-1.5 w-1.5 rounded-cercle bg-secondary" />
            {t(compte.statut.libelle)}
          </PastilleSombre>
          <PastilleSombre>{compte.profil.badge}</PastilleSombre>
          <PastilleSombre>
            <Icon name="workspace_premium" size="sm" />
            {compte.profil.conformite}
          </PastilleSombre>
          <PastilleSombre>
            <span className="font-mono">{compte.matricule}</span>
          </PastilleSombre>
          <span className="text-body-sm text-primary-fixed-dim">{t("Membre depuis {membreDepuis}", { membreDepuis: compte.profil.membreDepuis })}</span>
        </>
      }
      indicateurs={indicateurs.map((i) => ({ ...i, valeur: String(i.valeur) }))}
    />
  );
}

const DROITS: { cle: keyof DroitsModule; libelle: string }[] = [
  { cle: "lecture", libelle: "Lecture" },
  { cle: "contribution", libelle: "Contribution" },
  { cle: "validation", libelle: "Validation" },
  { cle: "admin", libelle: "Administration" },
];

/** Regroupement des modules de la matrice des droits (les modules inconnus vont dans « Autres modules »). */
const GROUPES_MODULES: [string, string[]][] = [
  ["Pilotage GRC", ["Risques", "Contrôle interne", "Conformité", "Réglementaire", "Gouvernance", "Politiques", "Audit interne", "Consolidation", "Tiers", "Éthique et alertes"]],
  ["Suivi", ["Actions", "Preuves", "Rapports"]],
  ["Administration", ["Utilisateurs", "Rôles", "Entités", "Paramètres", "Stockage", "Accès du support", "Journal d’audit"]],
];
function groupesModules<M extends { module: string }>(modules: M[]): [string, M[]][] {
  const connus = new Set(GROUPES_MODULES.flatMap(([, noms]) => noms));
  const groupes: [string, M[]][] = GROUPES_MODULES.map(([g, noms]) => [g, noms.flatMap((n) => modules.filter((m) => m.module === n))]);
  groupes.push(["Autres modules", modules.filter((m) => !connus.has(m.module))]);
  return groupes.filter(([, ms]) => ms.length > 0);
}

/** Rôles, matrice RBAC et mandats territoriaux (lecture seule : gérés par l'administration). */
export async function Habilitations({ compte }: { compte: CompteUtilisateur }) {
  const trad = await getT();
  const t = await getT();
  const { perimetre, mandats, dateSod } = compte.profil;
  return (
    <CarteProfil
      id="habilitations"
      icone="admin_panel_settings"
      titre={t("Rôles & habilitations")}
      sousTitre={t("Ce que votre rôle vous permet de faire, module par module.")}
      actions={
        <Link href="/administration/utilisateurs" className="flex items-center gap-1 text-body-sm font-semibold text-secondary hover:text-primary">
          {trad("Gérer dans l'administration")}
          <Icon name="chevron_right" size="sm" />
        </Link>
      }
    >
      <div className="mb-space-lg flex flex-wrap gap-space-xs">
        {[...new Set([perimetre.entite, perimetre.portee])].filter(Boolean).map((x) => (
          <span key={x} className="rounded-full bg-forest-tint px-space-sm py-1 text-body-sm font-semibold text-secondary">
            {t(x)}
          </span>
        ))}
        {dateSod && (
          <span className="rounded-full border border-line px-space-sm py-1 text-body-sm font-semibold text-on-surface-variant">{t("Revue de séparation des tâches : {dateSod}", { dateSod })}</span>
        )}
      </div>
      <div className="mb-space-xl grid grid-cols-2 gap-space-sm lg:grid-cols-4">
        {DROITS.map((d) => {
          const n = perimetre.modules.filter((m) => m.droits[d.cle]).length;
          return (
            <div key={d.cle} className="flex flex-col gap-space-sm rounded-xl bg-canvas p-space-md">
              <span className="text-caption font-bold tracking-wider text-on-surface-variant uppercase">{t(d.libelle)}</span>
              <span className="text-headline-sm font-bold text-primary tabular">
                {n}
                <span className="text-body-sm font-semibold text-outline">{` / ${perimetre.modules.length}`}</span>
              </span>
              <span aria-hidden className="block h-1.5 overflow-hidden rounded-full bg-surface-container-high">
                <span className="block h-full rounded-full bg-secondary" style={{ width: `${perimetre.modules.length ? (n / perimetre.modules.length) * 100 : 0}%` }} />
              </span>
            </div>
          );
        })}
      </div>
      <div className="mb-space-sm flex flex-wrap items-center justify-end gap-space-lg text-body-sm text-on-surface-variant">
        <span className="flex items-center gap-space-xs">
          <span aria-hidden className="h-4 w-4 rounded-cercle bg-forest-tint" />
          {t("Accordé")}
        </span>
        <span className="flex items-center gap-space-xs">
          <span aria-hidden className="h-0.5 w-3 rounded-full bg-outline-variant" />
          {t("Non accordé")}
        </span>
      </div>
      <div className="flex flex-col gap-space-lg overflow-x-auto">
        {groupesModules(perimetre.modules).map(([groupe, modules]) => (
          <div key={groupe} className="flex flex-col gap-space-sm">
            <p className="text-caption font-bold tracking-wider text-on-surface-variant uppercase">
              {t(groupe)} <span className="text-outline">{t("· {n} modules", { n: modules.length })}</span>
            </p>
            <table className="w-full min-w-xl border-separate border-spacing-0 overflow-clip rounded-xl border border-line text-left text-body-sm">
              <thead>
                <tr className="bg-canvas text-caption font-bold tracking-wider text-on-surface-variant uppercase">
                  <th scope="col" className="w-[36%] border-b border-line px-space-md py-space-sm">
                    {t("Module")}
                  </th>
                  {DROITS.map((d) => (
                    <th key={d.cle} scope="col" className="w-[16%] border-b border-line px-space-md py-space-sm text-center">
                      {t(d.libelle)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {modules.map((m) => (
                  <tr key={m.module} className="group">
                    <th scope="row" className="border-line px-space-md py-space-sm font-semibold text-on-surface group-hover:bg-canvas group-not-last:border-b">
                      {t(m.module)}
                    </th>
                    {DROITS.map((d) => (
                      <td key={d.cle} className="border-line px-space-md py-space-xs text-center group-hover:bg-canvas group-not-last:border-b">
                        {m.droits[d.cle] ? (
                          <span role="img" aria-label={t("Accordé")} className="inline-flex h-7 w-7 items-center justify-center rounded-cercle bg-forest-tint text-secondary">
                            <Icon name="check" size="sm" />
                          </span>
                        ) : (
                          <span role="img" aria-label={t("Non accordé")} className="inline-block h-0.5 w-3 rounded-full bg-outline-variant align-middle" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
      {mandats.length > 0 && (
        <div className="mt-space-lg flex flex-col gap-space-sm">
          <SousTitre>{t("Mandats territoriaux")}</SousTitre>
          {mandats.map((m) => (
            <div key={m.entite} className="flex flex-wrap items-center justify-between gap-space-sm rounded-xl border border-line px-space-md py-space-md">
              <span className="flex flex-col">
                <span className="text-body-sm font-semibold text-primary">{t(m.entite)}</span>
                <span className="text-body-sm text-on-surface-variant">{m.portee}</span>
              </span>
              <span className="flex flex-wrap gap-space-xs">
                {m.droits.map((d) => (
                  <Badge key={d.libelle} tone={d.accorde ? "secondary" : "muted"} size="xs">
                    {t(d.libelle)}
                  </Badge>
                ))}
              </span>
            </div>
          ))}
        </div>
      )}
    </CarteProfil>
  );
}

/** Sécurité du compte : MFA, certificat de signature et sessions. */
export async function SecuriteCompte({ profil }: { profil: ProfilUtilisateur }) {
  const t = await getT();
  const { compte, complement } = profil;
  const c = complement.certificat;
  return (
    <CarteProfil id="securite" icone="shield_lock" titre={t("Sécurité du compte")}>
      <div className="flex flex-col gap-space-lg">
        <div className="flex items-start justify-between gap-space-md rounded-xl bg-forest-tint p-space-md">
          <div className="flex items-start gap-space-sm">
            <Icon name="key" className="mt-0.5 text-primary-container" />
            <div>
              <p className="text-body-sm font-semibold text-on-surface">{t("Authentification multifacteur")}</p>
              <p className="text-mini text-on-surface-variant">{t(compte.mfa.libelle)}</p>
              <p className="text-mini text-on-surface-variant">
                {t("Dernière connexion : {libelle} {precision}", { libelle: compte.derniereConnexion.libelle, precision: compte.derniereConnexion.precision })}
              </p>
            </div>
          </div>
          <ToastButton
            toast={t("Nouvelle clé de sécurité")}
            toastDescription={t("Insérez votre clé FIDO2 pour l'enregistrer.")}
            toastTone="info"
            className="shrink-0 text-body-sm font-semibold text-secondary hover:text-primary"
          >
            {t("Ajouter une clé")}
          </ToastButton>
        </div>
        <div className="rounded-xl border border-line p-space-md">
          <div className="mb-space-sm flex items-center justify-between gap-space-sm">
            <p className="flex items-center gap-space-xs text-body-sm font-semibold text-on-surface">
              <Icon name="workspace_premium" className="text-secondary" />
              {t("Certificat de signature eIDAS")}
            </p>
            <Badge tone="success" size="xs">
              {t("Actif")}
            </Badge>
          </div>
          <dl className="grid grid-cols-1 gap-y-1 text-mini">
            {[
              [t("Émetteur"), c.emetteur],
              [t("Niveau"), c.niveau],
              [t("N° de série"), c.numeroSerie],
              [t("Validité"), c.validite],
              [t("Usage"), c.usage],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-space-sm">
                <dt className="w-24 shrink-0 text-on-surface-variant">{k}</dt>
                <dd className={cn("text-on-surface", k === "N° de série" && "font-mono")}>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <div className="mb-space-sm">
            <SousTitre>{t("Sessions actives")}</SousTitre>
          </div>
          <SessionsActives sessions={compte.profil.sessions} />
        </div>
        <Link href="/administration/securite" className="flex items-center gap-1 text-body-sm font-semibold text-secondary hover:text-primary">
          {t("Politique de sécurité du groupe")}
          <Icon name="chevron_right" size="sm" />
        </Link>
      </div>
    </CarteProfil>
  );
}

const STATUTS_DELEGATION = { active: { libelle: "Active", tone: "success" }, planifiee: { libelle: "Planifiée", tone: "info" }, expiree: { libelle: "Expirée", tone: "muted" } } as const;

/** Délégations de signature et de validation. */
export async function Delegations({ profil }: { profil: ProfilUtilisateur }) {
  const trad = await getT();
  const t = await getT();
  return (
    <CarteProfil
      icone="swap_horiz"
      titre={t("Délégations")}
      actions={
        <ToastButton
          toast={trad("Nouvelle délégation")}
          toastDescription={trad("La délégation sera soumise à la Direction Générale pour visa.")}
          toastTone="info"
          className="text-body-sm font-semibold text-secondary hover:text-primary"
        >
          {trad("+ Déléguer")}
        </ToastButton>
      }
    >
      <ul className="flex flex-col gap-space-sm">
        {profil.complement.delegations.map((d) => (
          <li key={d.id} className="rounded-xl border border-line p-space-md">
            <div className="mb-1 flex items-center justify-between gap-space-sm">
              <span className="font-mono text-mini text-on-surface-variant">{d.id}</span>
              <Badge tone={STATUTS_DELEGATION[d.statut].tone} size="xs">
                {t(STATUTS_DELEGATION[d.statut].libelle)}
              </Badge>
            </div>
            <p className="text-body-sm font-semibold text-on-surface">{d.perimetre}</p>
            <p className="text-mini text-on-surface-variant">
              {d.beneficiaire} • {d.periode}
            </p>
          </li>
        ))}
      </ul>
    </CarteProfil>
  );
}

/** Journal d'activité personnel (extrait du journal d'audit). */
export async function ActiviteRecente({ profil }: { profil: ProfilUtilisateur }) {
  const t = await getT();
  return (
    <CarteProfil id="activite" icone="history" titre={t("Activité récente")} sousTitre={t("Extrait du journal d'audit horodaté (WORM).")}>
      <ol className="flex flex-col gap-space-md">
        {profil.complement.activite.map((a) => {
          const contenu = (
            <>
              <Icon name={a.icone} size="sm" className="mt-0.5 text-on-surface-variant" />
              <span className="min-w-0">
                <span className={cn("block text-body-sm text-on-surface", a.href && "group-hover:underline")}>{t(a.libelle)}</span>
                <span className="block text-mini text-on-surface-variant">{a.date}</span>
              </span>
            </>
          );
          return (
            <li key={a.id}>
              {a.href ? (
                <Link href={a.href} className="group flex items-start gap-space-sm">
                  {contenu}
                </Link>
              ) : (
                <span className="flex items-start gap-space-sm">{contenu}</span>
              )}
            </li>
          );
        })}
      </ol>
    </CarteProfil>
  );
}
