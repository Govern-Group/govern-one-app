import Link from "next/link";
import { Badge, CardHeader, Icon, ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { CompteUtilisateur, DroitsModule } from "@/types/administration";
import type { ProfilUtilisateur } from "@/types/profil";
import { SessionsActives } from "./sessions";

const CARTE = "rounded-xl bg-surface-container-lowest p-space-xl shadow-xs";

/** Carte d'identité : avatar, fonction, statuts et indicateurs personnels. */
export function IdentiteProfil({ profil }: { profil: ProfilUtilisateur }) {
  const { utilisateur: u, compte, complement, filiale } = profil;
  const indicateurs = [
    { libelle: "Actions ouvertes", valeur: complement.indicateurs.actionsOuvertes, href: "/actions" },
    { libelle: "Validations en attente", valeur: complement.indicateurs.validationsEnAttente, href: "/actions" },
    { libelle: "Preuves déposées", valeur: complement.indicateurs.preuvesDeposees, href: "/preuves" },
    { libelle: "Taux de clôture", valeur: `${complement.indicateurs.tauxCloture} %`, href: "/actions" },
  ];
  return (
    <section className={cn(CARTE, "flex flex-col gap-space-xl 2xl:flex-row 2xl:items-center 2xl:justify-between")}>
      <div className="flex items-center gap-space-lg">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary text-headline-sm text-on-primary">{u.initiales}</span>
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-space-sm">
            <h2 className="text-headline-md text-primary">
              {u.prenom} {u.nom}
            </h2>
            {compte.eidas && <Icon name="verified" className="text-primary" title="Accréditation eIDAS active" />}
          </div>
          <p className="text-body-md text-on-surface-variant">
            {compte.rolePrincipal} • {filiale?.nom ?? ""}
          </p>
          <div className="flex flex-wrap items-center gap-space-xs">
            <Badge tone="primary" size="xs">
              {compte.profil.badge}
            </Badge>
            <Badge tone="success" size="xs" dot="bg-success">
              {compte.statut.libelle}
            </Badge>
            <Badge tone="secondary" size="xs" icon="workspace_premium">
              {compte.profil.conformite}
            </Badge>
            <Badge tone="muted" size="xs" mono>
              {compte.matricule}
            </Badge>
            <span className="text-mini text-on-surface-variant">Membre depuis {compte.profil.membreDepuis}</span>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-space-md md:grid-cols-4">
        {indicateurs.map((i) => (
          <Link key={i.libelle} href={i.href} className="min-w-35 rounded-lg bg-surface-container-low px-space-md py-space-sm transition-colors hover:bg-surface-container">
            <span className="block font-mono text-headline-sm text-primary tabular">{i.valeur}</span>
            <span className="block text-mini text-on-surface-variant">{i.libelle}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

const DROITS: { cle: keyof DroitsModule; libelle: string }[] = [
  { cle: "lecture", libelle: "Lecture" },
  { cle: "contribution", libelle: "Contribution" },
  { cle: "validation", libelle: "Validation" },
  { cle: "admin", libelle: "Administration" },
];

/** Rôles, matrice RBAC et mandats territoriaux (lecture seule : gérés par l'administration). */
export function Habilitations({ compte }: { compte: CompteUtilisateur }) {
  const { perimetre, mandats, dateSod } = compte.profil;
  return (
    <section className={CARTE}>
      <CardHeader
        icon="admin_panel_settings"
        title="Rôles & habilitations"
        subtitle={`${perimetre.entite} — ${perimetre.portee} • Revue de séparation des tâches du ${dateSod}`}
        actions={
          <Link href="/administration/utilisateurs" className="flex items-center gap-1 text-body-sm font-semibold text-secondary hover:text-primary">
            Gérer dans l&apos;administration
            <Icon name="chevron_right" size="sm" />
          </Link>
        }
      />
      <div className="overflow-hidden rounded-lg border border-line">
        <table className="w-full text-left text-body-sm">
          <thead>
            <tr className="bg-surface-container-low text-caption font-semibold tracking-wider text-on-surface-variant uppercase">
              <th scope="col" className="px-space-md py-space-sm">
                Module
              </th>
              {DROITS.map((d) => (
                <th key={d.cle} scope="col" className="px-space-md py-space-sm text-center">
                  {d.libelle}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {perimetre.modules.map((m) => (
              <tr key={m.module} className="border-t border-line">
                <td className="px-space-md py-space-sm font-medium text-on-surface">{m.module}</td>
                {DROITS.map((d) => (
                  <td key={d.cle} className="px-space-md py-space-sm text-center">
                    {m.droits[d.cle] ? (
                      <Icon name="check_circle" size="sm" className="text-success" title="Accordé" />
                    ) : (
                      <Icon name="remove" size="sm" className="text-outline" title="Non accordé" />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {mandats.length > 0 && (
        <div className="mt-space-lg flex flex-col gap-space-sm">
          <p className="text-caption font-semibold tracking-wider text-on-surface-variant uppercase">Mandats territoriaux</p>
          {mandats.map((m) => (
            <div key={m.entite} className="flex flex-wrap items-center justify-between gap-space-sm rounded-lg bg-surface-container-low px-space-md py-space-sm">
              <span className="text-body-sm font-semibold text-on-surface">
                {m.entite} <span className="font-normal text-on-surface-variant">— {m.portee}</span>
              </span>
              <span className="flex flex-wrap gap-space-xs">
                {m.droits.map((d) => (
                  <Badge key={d.libelle} tone={d.accorde ? "secondary" : "muted"} size="xs">
                    {d.libelle}
                  </Badge>
                ))}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/** Sécurité du compte : MFA, certificat de signature et sessions. */
export function SecuriteCompte({ profil }: { profil: ProfilUtilisateur }) {
  const { compte, complement } = profil;
  const c = complement.certificat;
  return (
    <section id="securite" className={cn(CARTE, "scroll-mt-20")}>
      <CardHeader icon="shield_lock" title="Sécurité du compte" />
      <div className="flex flex-col gap-space-lg">
        <div className="flex items-start justify-between gap-space-md rounded-lg bg-surface-container-low p-space-md">
          <div className="flex items-start gap-space-sm">
            <Icon name="key" className="mt-0.5 text-primary-container" />
            <div>
              <p className="text-body-sm font-semibold text-on-surface">Authentification multifacteur</p>
              <p className="text-mini text-on-surface-variant">{compte.mfa.libelle}</p>
              <p className="text-mini text-on-surface-variant">
                Dernière connexion : {compte.derniereConnexion.libelle} {compte.derniereConnexion.precision}
              </p>
            </div>
          </div>
          <ToastButton
            toast="Nouvelle clé de sécurité"
            toastDescription="Insérez votre clé FIDO2 pour l'enregistrer."
            toastTone="info"
            className="shrink-0 text-body-sm font-semibold text-secondary hover:text-primary"
          >
            Ajouter une clé
          </ToastButton>
        </div>
        <div className="rounded-lg border border-line p-space-md">
          <div className="mb-space-sm flex items-center justify-between gap-space-sm">
            <p className="flex items-center gap-space-xs text-body-sm font-semibold text-on-surface">
              <Icon name="workspace_premium" className="text-secondary" />
              Certificat de signature eIDAS
            </p>
            <Badge tone="success" size="xs">
              Actif
            </Badge>
          </div>
          <dl className="grid grid-cols-1 gap-y-1 text-mini">
            {[
              ["Émetteur", c.emetteur],
              ["Niveau", c.niveau],
              ["N° de série", c.numeroSerie],
              ["Validité", c.validite],
              ["Usage", c.usage],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-space-sm">
                <dt className="w-24 shrink-0 text-on-surface-variant">{k}</dt>
                <dd className={cn("text-on-surface", k === "N° de série" && "font-mono")}>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <p className="mb-space-sm text-caption font-semibold tracking-wider text-on-surface-variant uppercase">Sessions actives</p>
          <SessionsActives sessions={compte.profil.sessions} />
        </div>
        <Link href="/administration/securite" className="flex items-center gap-1 text-body-sm font-semibold text-secondary hover:text-primary">
          Politique de sécurité du groupe
          <Icon name="chevron_right" size="sm" />
        </Link>
      </div>
    </section>
  );
}

const STATUTS_DELEGATION = {
  active: { libelle: "Active", tone: "success" },
  planifiee: { libelle: "Planifiée", tone: "info" },
  expiree: { libelle: "Expirée", tone: "muted" },
} as const;

/** Délégations de signature et de validation. */
export function Delegations({ profil }: { profil: ProfilUtilisateur }) {
  return (
    <section className={CARTE}>
      <CardHeader
        icon="swap_horiz"
        title="Délégations"
        actions={
          <ToastButton
            toast="Nouvelle délégation"
            toastDescription="La délégation sera soumise à la Direction Générale pour visa."
            toastTone="info"
            className="text-body-sm font-semibold text-secondary hover:text-primary"
          >
            + Déléguer
          </ToastButton>
        }
      />
      <ul className="flex flex-col gap-space-sm">
        {profil.complement.delegations.map((d) => (
          <li key={d.id} className="rounded-lg bg-surface-container-low p-space-md">
            <div className="mb-1 flex items-center justify-between gap-space-sm">
              <span className="font-mono text-mini text-on-surface-variant">{d.id}</span>
              <Badge tone={STATUTS_DELEGATION[d.statut].tone} size="xs">
                {STATUTS_DELEGATION[d.statut].libelle}
              </Badge>
            </div>
            <p className="text-body-sm font-semibold text-on-surface">{d.perimetre}</p>
            <p className="text-mini text-on-surface-variant">
              {d.beneficiaire} • {d.periode}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Journal d'activité personnel (extrait du journal d'audit). */
export function ActiviteRecente({ profil }: { profil: ProfilUtilisateur }) {
  return (
    <section className={CARTE}>
      <CardHeader icon="history" title="Activité récente" subtitle="Extrait du journal d'audit horodaté (WORM)." />
      <ol className="flex flex-col gap-space-md">
        {profil.complement.activite.map((a) => {
          const contenu = (
            <>
              <Icon name={a.icone} size="sm" className="mt-0.5 text-on-surface-variant" />
              <span className="min-w-0">
                <span className={cn("block text-body-sm text-on-surface", a.href && "group-hover:underline")}>{a.libelle}</span>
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
    </section>
  );
}
