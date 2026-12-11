import { ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { CleApi, Connecteur } from "@/types/administration-export";
import { BOUTON, BOUTON_ICONE, EnTeteSection, ETIQUETTE, SECTION, SURTITRE, TITRE_CARTE } from "./commun";
import { getT } from "@/i18n/serveur";

const STATUT_CLE: Record<CleApi["statut"], { libelle: string; classes: string }> = {
  active: { libelle: "Active", classes: "bg-secondary-fixed text-on-secondary-fixed-variant" },
  "expire-bientot": { libelle: "Expire bientôt", classes: "bg-warning-tint text-warning" },
  revoquee: { libelle: "Révoquée", classes: "bg-surface-container-high text-on-surface-variant" },
};

const STATUT_CONNECTEUR: Record<Connecteur["statut"], { libelle: string; classes: string }> = {
  connecte: { libelle: "Connecté", classes: "text-secondary" },
  "a-configurer": { libelle: "À configurer", classes: "text-warning" },
  erreur: { libelle: "Erreur", classes: "text-error" },
};

/** Clés d'API (masquées) et connecteurs d'export du tenant. */
export async function ApiConnecteurs({ cles, connecteurs }: { cles: CleApi[]; connecteurs: Connecteur[] }) {
  const t = await getT();
  return (
    <section className={SECTION}>
      <EnTeteSection
        icone="api"
        titre={t("API & connecteurs")}
        description={t("Accès programmatique en lecture (REST, OAuth 2.0 client credentials + mTLS) pour alimenter vos outils sans ressaisie.")}
      >
        <ToastButton
          toast={t("Documentation de l'API")}
          toastDescription={t("Référence OpenAPI 3.1 de l'API Govern One v2 : ouverture dans le portail développeur.")}
          toastTone="info"
          className={cn(BOUTON, "shrink-0")}
        >
          <span className="material-symbols-outlined text-icon-md text-primary-container">menu_book</span>
          {t("Documentation API")}
        </ToastButton>
      </EnTeteSection>

      <div className="flex flex-col gap-space-sm">
        <span className={SURTITRE}>{t("Clés d'API")}</span>
        <ul className="flex flex-col divide-y divide-outline-variant/40 rounded-lg border border-outline-variant/60">
          {cles.map((c) => {
            const statut = STATUT_CLE[c.statut];
            const revoquee = c.statut === "revoquee";
            return (
              <li key={c.id} className={cn("flex items-start justify-between gap-space-sm p-space-md", revoquee && "bg-surface-container-low/50")}>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <div className="flex flex-wrap items-center gap-x-space-sm gap-y-0.5">
                    <span className={cn(TITRE_CARTE, revoquee && "text-on-surface-variant")}>{t(c.libelle)}</span>
                    <span className={cn(ETIQUETTE, statut.classes)}>{t(statut.libelle)}</span>
                  </div>
                  <code className={cn("font-mono text-caption", revoquee ? "text-on-surface-variant line-through" : "text-on-surface")}>{c.cleMasquee}</code>
                  <span className="font-caption text-caption text-on-surface-variant">
                    {t("{portee} · créée le", { portee: c.portee })} <span className="tabular">{c.creation}</span> par {c.creePar}
                  </span>
                  <span className="font-caption text-caption text-on-surface-variant">
                    {t("Dernier appel :")} <span className="tabular">{c.derniereUtilisation}</span>
                    {!revoquee && (
                      <>
                        {" "}
                        {t("· expire le")} <span className={cn("tabular", c.statut === "expire-bientot" && "font-semibold text-warning")}>{c.expiration}</span>
                      </>
                    )}
                  </span>
                </div>
                {!revoquee && (
                  <ToastButton
                    toast={t("Clé « {libelle} » régénérée", { libelle: c.libelle })}
                    toastDescription={t("La nouvelle clé n'est affichée qu'une fois au demandeur ; l'ancienne reste valide 24 h.")}
                    aria-label={t("Régénérer la clé {libelle}", { libelle: c.libelle })}
                    title={t("Régénérer la clé")}
                    className={BOUTON_ICONE}
                  >
                    <span className="material-symbols-outlined text-icon-md">autorenew</span>
                  </ToastButton>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="flex flex-col gap-space-sm">
        <span className={SURTITRE}>{t("Connecteurs")}</span>
        <ul className="grid grid-cols-1 gap-space-sm sm:grid-cols-2">
          {connecteurs.map((c) => {
            const statut = STATUT_CONNECTEUR[c.statut];
            return (
              <li key={c.id} className="flex items-start gap-space-sm rounded-lg border border-outline-variant/50 bg-surface-container-low/40 p-space-sm">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-surface-container-high text-on-surface-variant">
                  <span className="material-symbols-outlined text-icon-md">{c.icone}</span>
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className={TITRE_CARTE}>{t(c.libelle)}</span>
                  <span className="font-caption text-caption text-on-surface-variant">{c.type}</span>
                  <span className="font-caption text-caption text-on-surface-variant">{c.detail}</span>
                  <span className={cn("mt-0.5 flex items-center gap-1 font-caption text-caption font-semibold", statut.classes)}>
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    {t(statut.libelle)}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <ToastButton
        toast={t("Nouvelle clé d'API")}
        toastDescription={t("Création soumise à double validation (CISO et RCCI) ; portée en lecture seule par défaut.")}
        toastTone="info"
        className={cn(BOUTON, "self-start")}
      >
        <span className="material-symbols-outlined text-icon-md text-primary-container">add</span>
        {t("Créer une clé d'API")}
      </ToastButton>
    </section>
  );
}
