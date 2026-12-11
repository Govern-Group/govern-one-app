import { Icon } from "@/components/ui";
import type { ProfilReel } from "@/lib/api/profil-reel";
import { cn } from "@/lib/cn";
import { CarteProfil, HeroIdentite, PastilleSombre, SousTitre, TuileInfo } from "./blocs";
import { MfaApi, SessionsApi } from "./securite-api";
import { getT } from "@/i18n/serveur";

/** Carte d’identité réelle : nom, rôle, entité, Édition et indicateurs tirés de « Mes actions ». */
export async function IdentiteProfilApi({ profil }: { profil: ProfilReel }) {
  const t = await getT();
  const { identite: i, compte } = profil;
  const actif = compte?.statut.code === "actif";
  return (
    <HeroIdentite
      initiales={i.initiales}
      nom={`${i.prenom} ${i.nom}`.trim()}
      sousTitre={
        <>
          {i.role}
          {i.entite && ` · ${i.entite}`}
        </>
      }
      pastilles={
        <>
          {compte && (
            <PastilleSombre accent={actif}>
              {actif && <span aria-hidden className="h-1.5 w-1.5 rounded-[50%] bg-secondary" />}
              {t(compte.statut.libelle)}
            </PastilleSombre>
          )}
          {i.edition && (
            <PastilleSombre>
              <Icon name="workspace_premium" size="sm" className="text-secondary-fixed" />
              {t("Édition {edition}", { edition: i.edition })}
            </PastilleSombre>
          )}
          {profil.mfa.active ? (
            <PastilleSombre>
              <Icon name="verified_user" size="sm" className="text-secondary-fixed" />
              {t("Double authentification")}
            </PastilleSombre>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-tint px-space-sm py-1 text-caption font-semibold text-warning">
              <Icon name="gpp_maybe" size="sm" />
              {t("Double authentification à activer")}
            </span>
          )}
          {compte && <span className="text-body-sm text-primary-fixed-dim">{t("Membre depuis {membreDepuis}", { membreDepuis: compte.profil.membreDepuis })}</span>}
        </>
      }
      indicateurs={profil.indicateurs.map((x) => ({ ...x, libelle: t(x.libelle), alerte: x.libelle === "Échéances imminentes" && x.valeur !== "0" }))}
    />
  );
}

/** Informations du compte (lecture seule : elles sont gérées par l’administrateur de l’organisation). */
export async function InformationsApi({ profil }: { profil: ProfilReel }) {
  const t = await getT();
  const { identite: i, compte } = profil;
  // Nom, rôle et entité figurent déjà sur la carte d’identité, en haut de la page.
  const lignes: [string, string][] = [
    ["Adresse de connexion", i.email],
    ["Organisation", i.organisation || "–"],
    ["Langue", profil.langue],
    ["Identifiant", compte?.matricule ?? "–"],
  ];
  return (
    <CarteProfil
      id="informations"
      icone="badge"
      titre={t("Informations du compte")}
      sousTitre={t("Nom, adresse et rôle sont gérés par l’administrateur de votre organisation.")}
      actions={
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-low px-space-sm py-1 text-caption font-semibold text-on-surface-variant">
          <Icon name="lock" size="sm" />
          {t("Lecture seule")}
        </span>
      }
    >
      <dl className="grid grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] gap-space-sm">
        {lignes.map(([k, v]) => (
          <TuileInfo key={k} libelle={t(k)} valeur={v} mono={k === "Identifiant"} />
        ))}
      </dl>
    </CarteProfil>
  );
}

/** Sécurité : double authentification (TOTP) et sessions ouvertes. */
export async function SecuriteApi({ profil }: { profil: ProfilReel }) {
  const t = await getT();
  return (
    <CarteProfil id="securite" icone="shield_lock" titre={t("Sécurité du compte")}>
      <div className="flex flex-col gap-space-lg">
        <MfaApi mfa={profil.mfa} />
        <div className="flex flex-col gap-space-sm">
          <SousTitre>{t("Sessions ouvertes")}</SousTitre>
          <SessionsApi sessions={profil.sessions} />
          <p className="text-body-sm text-on-surface-variant">{t("Une session se ferme après 30 minutes d’inactivité, et au plus tard 12 heures après son ouverture.")}</p>
        </div>
      </div>
    </CarteProfil>
  );
}

/** Activité récente : vos dernières opérations dans le journal d’audit chaîné, en frise. */
export async function ActiviteApi({ profil }: { profil: ProfilReel }) {
  const t = await getT();
  return (
    <CarteProfil id="activite" icone="history" titre={t("Activité récente")} sousTitre={t("Vos dernières opérations, extraites du journal d’audit chaîné.")}>
      {profil.activite === null ? (
        <p className="text-body-md text-on-surface-variant">{t("Le journal d’audit n’est pas consultable avec vos droits.")}</p>
      ) : profil.activite.length === 0 ? (
        <p className="text-body-md text-on-surface-variant">{t("Aucune opération récente.")}</p>
      ) : (
        <ol className="flex flex-col">
          {profil.activite.map((a, k) => (
            <li key={k} className="flex gap-space-md">
              <span aria-hidden className="flex flex-col items-center">
                <span className={cn("mt-1.5 h-2.5 w-2.5 shrink-0 rounded-[50%] ring-4", a.refuse ? "bg-danger ring-danger-tint" : "bg-secondary ring-forest-tint")} />
                {k < profil.activite!.length - 1 && <span className="my-1.5 w-0.5 flex-1 bg-line" />}
              </span>
              <span className="min-w-0 pb-space-md">
                <span className={cn("block text-body-md font-semibold", a.refuse ? "text-danger" : "text-on-surface")}>
                  {t(a.libelle)}
                  {a.refuse && t(" (refusé)")}
                </span>
                {a.detail && <span className="block truncate text-body-sm text-on-surface-variant">{a.detail}</span>}
                <span className="block text-body-sm text-on-surface-variant tabular">{a.date}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </CarteProfil>
  );
}

