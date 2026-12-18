import { Button, Icon } from "@/components/ui";
import type { ProfilReel } from "@/lib/api/profil-reel";
import { cn } from "@/lib/cn";
import { CarteProfil, HeroIdentite, PastilleSombre } from "./blocs";
import { MfaApi, SessionsApi } from "./securite-api";
import { JournalActivite } from "./journal";
import { getLangue, getT } from "@/i18n/serveur";

/** Libellés courts des indicateurs dans le bandeau (le libellé complet reste en infobulle). */
const COURTS: Record<string, string> = {
  "Actions à ma charge": "À ma charge",
  "Clôtures à viser": "À viser",
  "Échéances imminentes": "Échéances proches",
  "Taux de complétion": "Complétées",
};

/** Carte d’identité réelle : nom, rôle, entité, Édition et indicateurs tirés de « Mes actions ». */
export async function IdentiteProfilApi({ profil }: { profil: ProfilReel }) {
  const t = await getT();
  const { identite: i, compte } = profil;
  const actif = compte?.statut.code === "actif";
  const langue = await getLangue();
  const cree = new Date(profil.creeLe || compte?.profil.creeLe || "");
  const membreDepuis = Number.isNaN(cree.getTime())
    ? compte?.profil.membreDepuis
    : cree.toLocaleDateString(langue === "en" ? "en-GB" : "fr-FR", { month: "long", year: "numeric" });
  return (
    <HeroIdentite
      initiales={i.initiales}
      nom={`${i.prenom} ${i.nom}`.trim()}
      sousTitre={
        <>
          {i.role}
          {i.entite && ` · ${i.entite}`}
          {membreDepuis && ` · ${t("Membre depuis {membreDepuis}", { membreDepuis })}`}
        </>
      }
      pastilles={
        <>
          {compte && (
            <PastilleSombre accent={actif}>
              {actif && <span aria-hidden className="h-1.5 w-1.5 rounded-cercle bg-secondary" />}
              {t(compte.statut.libelle)}
            </PastilleSombre>
          )}
          {i.edition && (
            <PastilleSombre titre={t("Édition {edition}", { edition: i.edition })}>
              <Icon name="workspace_premium" size="sm" />
              {i.edition}
            </PastilleSombre>
          )}
          {profil.mfa.active ? (
            <PastilleSombre titre={t("Double authentification active")}>
              <Icon name="verified_user" size="sm" />
              {t("MFA active")}
            </PastilleSombre>
          ) : (
            <span title={t("Double authentification à activer")} className="inline-flex items-center gap-1 rounded-full bg-warning-tint px-space-sm py-0.5 text-caption font-bold text-warning">
              <Icon name="gpp_maybe" size="sm" />
              {t("MFA à activer")}
            </span>
          )}
        </>
      }
      action={
        <Button href="/actions" icon="task_alt">
          {t("Mes actions")}
        </Button>
      }
      indicateurs={profil.indicateurs.map((x) => ({ ...x, libelle: t(x.libelle), court: COURTS[x.libelle] && t(COURTS[x.libelle]), alerte: x.libelle === "Échéances imminentes" && x.valeur !== "0" }))}
    />
  );
}

/** Sécurité : double authentification (TOTP) et sessions ouvertes, côte à côte. */
export async function SecuriteApi({ profil }: { profil: ProfilReel }) {
  const t = await getT();
  return (
    <div className="grid grid-cols-1 items-start gap-space-xl lg:grid-cols-2">
      <CarteProfil icone="verified_user" titre={t("Double authentification")} sousTitre={t("Un code à usage unique s’ajoute à votre mot de passe.")}>
        <MfaApi mfa={profil.mfa} />
      </CarteProfil>
      <CarteProfil icone="devices" titre={t("Sessions ouvertes")} sousTitre={t("Une session se ferme après 30 minutes d’inactivité, et au plus tard 12 heures après son ouverture.")}>
        <SessionsApi sessions={profil.sessions} />
      </CarteProfil>
    </div>
  );
}

/** Vue d’ensemble : complétude du compte, résumé de sécurité, dernières opérations et périmètre. */
export async function ApercuApi({ profil }: { profil: ProfilReel }) {
  const t = await getT();
  const { identite: i, compte, mfa, sessions } = profil;
  const modules = compte?.profil.perimetre.modules ?? [];
  const etapes = [
    { fait: Boolean(i.email && (i.prenom || i.nom)), titre: "Identité", detail: "Nom, adresse et rôle renseignés" },
    { fait: mfa.active, titre: "Double authentification", detail: mfa.active ? "Application TOTP activée" : "À activer dans l’onglet Sécurité" },
    { fait: modules.some((m) => m.droits.lecture), titre: "Habilitations", detail: "Rôle et périmètre attribués" },
    { fait: sessions.length > 0 && sessions.every((s) => s.mfa), titre: "Sessions protégées", detail: "Toutes vos sessions utilisent le second facteur" },
  ];
  const faites = etapes.filter((e) => e.fait).length;
  return (
    <div className="grid grid-cols-1 items-start gap-space-xl lg:grid-cols-3">
      <CarteProfil
        className="lg:col-span-2"
        icone="task_alt"
        titre={t("Complétude du compte")}
        actions={<span className="text-body-sm font-bold text-secondary tabular">{`${faites} / ${etapes.length}`}</span>}
      >
        <div className="flex flex-col gap-space-lg">
          <span aria-hidden className="block h-2 overflow-hidden rounded-full bg-surface-container">
            <span className="block h-full rounded-full bg-secondary" style={{ width: `${(faites / etapes.length) * 100}%` }} />
          </span>
          <ul className="grid grid-cols-1 gap-space-sm sm:grid-cols-2">
            {etapes.map((e) => (
              <li key={e.titre} className={cn("flex items-start gap-space-md rounded-xl p-space-md", e.fait ? "bg-canvas" : "bg-warning-tint")}>
                <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-cercle text-on-primary", e.fait ? "bg-secondary" : "bg-warning")}>
                  <Icon name={e.fait ? "check" : "priority_high"} size="sm" />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="text-body-sm font-semibold text-on-surface">{t(e.titre)}</span>
                  <span className="text-body-sm text-on-surface-variant">{t(e.detail)}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </CarteProfil>

      <CarteProfil icone="shield_lock" titre={t("Sécurité")}>
        <div className="flex flex-col gap-space-md">
          <div className={cn("flex items-center gap-space-md rounded-xl p-space-md", mfa.active ? "bg-success-tint" : "bg-warning-tint")}>
            <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-on-primary", mfa.active ? "bg-success" : "bg-warning")}>
              <Icon name={mfa.active ? "verified_user" : "gpp_maybe"} />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="text-body-sm font-semibold text-on-surface">{mfa.active ? t("Double authentification active") : t("Double authentification à activer")}</span>
              {mfa.active && <span className="text-body-sm text-on-surface-variant">{t("{n} codes de secours restants", { n: mfa.codesRestants })}</span>}
            </span>
          </div>
          <div className="flex items-center justify-between text-body-sm">
            <span className="text-on-surface-variant">{t("Sessions ouvertes")}</span>
            <span className="font-bold text-on-surface tabular">{sessions.length}</span>
          </div>
          <a
            href="#securite"
            className="flex h-11 items-center justify-center rounded-xl border border-outline-variant text-body-sm font-semibold text-primary transition-colors hover:bg-surface-container-low"
          >
            {t("Gérer la sécurité")}
          </a>
        </div>
      </CarteProfil>

    </div>
  );
}

/** Activité : journal personnel en frise par jour, filtres et résumé (extrait du journal d’audit chaîné). */
export async function ActiviteApi({ profil }: { profil: ProfilReel }) {
  const t = await getT();
  if (profil.journal === null)
    return (
      <CarteProfil id="activite" icone="history" titre={t("Activité récente")}>
        <p className="text-body-sm text-on-surface-variant">{t("Le journal d’audit n’est pas consultable avec vos droits.")}</p>
      </CarteProfil>
    );
  return <JournalActivite journal={profil.journal} />;
}
