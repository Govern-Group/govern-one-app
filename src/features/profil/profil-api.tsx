import Link from "next/link";
import { Badge, CardHeader, Icon } from "@/components/ui";
import type { ProfilReel } from "@/lib/api/profil-reel";
import { cn } from "@/lib/cn";
import { MfaApi, SessionsApi } from "./securite-api";

const CARTE = "rounded-xl bg-surface-container-lowest p-space-xl shadow-xs";

/** Carte d’identité réelle : nom, rôle, entité, Édition et indicateurs tirés de « Mes actions ». */
export function IdentiteProfilApi({ profil }: { profil: ProfilReel }) {
  const { identite: i, compte } = profil;
  return (
    <section className={cn(CARTE, "flex flex-col gap-space-xl 2xl:flex-row 2xl:items-center 2xl:justify-between")}>
      <div className="flex items-center gap-space-lg">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary text-headline-sm text-on-primary">{i.initiales}</span>
        <div className="min-w-0 space-y-1">
          <h2 className="text-headline-md text-primary">
            {i.prenom} {i.nom}
          </h2>
          <p className="text-body-md text-on-surface-variant">
            {i.role}
            {i.entite && ` • ${i.entite}`}
          </p>
          <div className="flex flex-wrap items-center gap-space-xs">
            {compte && (
              <Badge tone={compte.statut.code === "actif" ? "success" : "muted"} size="xs" dot={compte.statut.code === "actif" ? "bg-success" : undefined}>
                {compte.statut.libelle}
              </Badge>
            )}
            {i.edition && (
              <Badge tone="secondary" size="xs" icon="workspace_premium">
                Édition {i.edition}
              </Badge>
            )}
            {profil.mfa.active ? (
              <Badge tone="success" size="xs" icon="verified_user">
                Double authentification
              </Badge>
            ) : (
              <Badge tone="warning" size="xs" icon="gpp_maybe">
                Double authentification à activer
              </Badge>
            )}
            {compte && <span className="text-mini text-on-surface-variant">Membre depuis {compte.profil.membreDepuis}</span>}
          </div>
        </div>
      </div>
      {profil.indicateurs.length > 0 && (
        <div className="grid grid-cols-2 gap-space-md md:grid-cols-4">
          {profil.indicateurs.map((x) => (
            <Link key={x.libelle} href={x.href} className="min-w-35 rounded-lg bg-surface-container-low px-space-md py-space-sm transition-colors hover:bg-surface-container">
              <span className="block font-mono text-headline-sm text-primary tabular">{x.valeur}</span>
              <span className="block text-mini text-on-surface-variant">{x.libelle}</span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

/** Informations du compte (lecture seule : elles sont gérées par l’administrateur de l’organisation). */
export function InformationsApi({ profil }: { profil: ProfilReel }) {
  const { identite: i, compte } = profil;
  const lignes = [
    ["Nom complet", `${i.prenom} ${i.nom}`.trim()],
    ["Adresse de connexion", i.email],
    ["Rôle principal", i.role],
    ["Entité de rattachement", i.entite || "—"],
    ["Organisation", i.organisation || "—"],
    ["Langue", profil.langue],
    ["Identifiant", compte?.matricule ?? "—"],
  ];
  return (
    <section className={CARTE}>
      <CardHeader icon="badge" title="Informations du compte" subtitle="Nom, adresse et rôle sont gérés par l’administrateur de votre organisation." />
      <dl className="grid grid-cols-1 gap-x-space-xl sm:grid-cols-2">
        {lignes.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-space-md border-b border-line py-space-sm">
            <dt className="shrink-0 text-body-sm text-on-surface-variant">{k}</dt>
            <dd className={cn("min-w-0 truncate text-right text-body-sm font-medium text-on-surface", k === "Identifiant" && "font-mono")}>{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Sécurité : double authentification (TOTP) et sessions ouvertes. */
export function SecuriteApi({ profil }: { profil: ProfilReel }) {
  return (
    <section id="securite" className={cn(CARTE, "scroll-mt-20")}>
      <CardHeader icon="shield_lock" title="Sécurité du compte" />
      <div className="flex flex-col gap-space-lg">
        <MfaApi mfa={profil.mfa} />
        <div>
          <p className="mb-space-sm text-caption font-semibold tracking-wider text-on-surface-variant uppercase">Sessions ouvertes</p>
          <SessionsApi sessions={profil.sessions} />
          <p className="mt-space-sm text-mini text-on-surface-variant">Une session se ferme après 30 minutes d’inactivité, et au plus tard 12 heures après son ouverture.</p>
        </div>
      </div>
    </section>
  );
}

/** Activité récente : vos dernières opérations dans le journal d’audit chaîné. */
export function ActiviteApi({ profil }: { profil: ProfilReel }) {
  return (
    <section className={CARTE}>
      <CardHeader icon="history" title="Activité récente" subtitle="Vos dernières opérations, extraites du journal d’audit chaîné." />
      {profil.activite === null ? (
        <p className="text-body-sm text-on-surface-variant">Le journal d’audit n’est pas consultable avec vos droits.</p>
      ) : profil.activite.length === 0 ? (
        <p className="text-body-sm text-on-surface-variant">Aucune opération récente.</p>
      ) : (
        <ol className="flex flex-col gap-space-md">
          {profil.activite.map((a, k) => (
            <li key={k} className="flex items-start gap-space-sm">
              <Icon name={a.refuse ? "block" : "history"} size="sm" className={cn("mt-0.5", a.refuse ? "text-error" : "text-on-surface-variant")} />
              <span className="min-w-0">
                <span className="block text-body-sm text-on-surface">
                  {a.libelle}
                  {a.refuse && " (refusé)"}
                </span>
                {a.detail && <span className="block truncate text-mini text-on-surface-variant">{a.detail}</span>}
                <span className="block text-mini text-on-surface-variant">{a.date}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
