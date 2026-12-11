import { Icon, ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { QuestionnaireTiers } from "@/types/externe";
import { getT } from "@/i18n/serveur";

/** Bandeau de session sécurisée en tête du questionnaire. */
export async function BandeauSessionTiers({ q }: { q: QuestionnaireTiers }) {
  const t = await getT();
  return (
    <div className="w-full rounded-lg bg-surface-container-low px-space-xl py-space-sm">
      <div className="flex flex-col justify-between gap-space-sm sm:flex-row sm:items-center">
        <div className="flex items-center gap-space-sm">
          <Icon name="verified_user" className="text-secondary" />
          <span className="text-caption font-semibold tracking-wide text-on-surface uppercase">{t(q.bandeau.titre)}</span>
        </div>
        <div className="flex items-center gap-space-md">
          <span className="inline-flex items-center gap-1 font-mono text-caption text-on-surface-variant">
            <Icon name="lock" size="xs" className="text-secondary" />
            {q.bandeau.securite}
          </span>
          <span className="hidden h-1.5 w-1.5 rounded-full bg-secondary md:inline-block" />
          <span className="hidden text-caption font-medium text-secondary md:inline">{q.bandeau.session}</span>
        </div>
      </div>
    </div>
  );
}

/** Carte d'identification du dossier d'évaluation (donneur d'ordre, prestataire, exposition). */
export async function EnTeteDossierTiers({ q }: { q: QuestionnaireTiers }) {
  const t = await getT();
  const { dossier, prestataire, referent, exposition } = q;
  return (
    <div className="relative overflow-hidden rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="absolute top-0 right-0 left-0 h-1 bg-primary" />
      <div className="mb-space-xl flex flex-col justify-between gap-space-lg md:flex-row md:items-start">
        <div>
          <div className="mb-space-xs flex items-center gap-space-sm">
            <span className="rounded bg-surface-container-high px-space-xs py-0.5 text-caption font-semibold text-on-surface-variant uppercase">{t("Dossier Réglementaire")}</span>
            <span className="font-mono text-caption text-outline">{dossier.reference}</span>
          </div>
          <h1 className="mb-space-xs text-headline-lg tracking-tight text-on-surface">{t(dossier.titre)}</h1>
          <p className="text-body-md text-on-surface-variant">
            {t("Donneur d'ordre :")} <strong className="font-semibold text-on-surface">{dossier.donneurOrdre}</strong> {dossier.direction}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-start md:items-end">
          <span className="inline-flex items-center gap-1.5 rounded bg-tertiary-fixed px-space-sm py-1 text-label-sm font-semibold text-on-tertiary-fixed">
            <Icon name="schedule" size="sm" />
            {dossier.echeance}
          </span>
          <span className="mt-1 text-caption text-on-surface-variant">{dossier.cadre}</span>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-space-md rounded bg-surface-container-low p-space-md sm:grid-cols-3">
        <div>
          <span className="block text-caption text-on-surface-variant">{t("Prestataire évalué")}</span>
          <span className="text-label-md font-semibold text-on-surface">{prestataire.nom}</span>
          <span className="block font-mono text-caption text-outline">{prestataire.identifiant}</span>
        </div>
        <div>
          <span className="block text-caption text-on-surface-variant">{t("Référent Risques Tiers")}</span>
          <span className="text-label-md font-semibold text-on-surface">{referent.nom}</span>
          <a href={`mailto:${referent.email}`} className="block text-caption text-secondary hover:underline">
            {referent.email}
          </a>
        </div>
        <div>
          <span className="block text-caption text-on-surface-variant">{t("Niveau d'exposition")}</span>
          <span className="mt-0.5 inline-flex items-center gap-1 text-label-md font-semibold text-error">
            <span className="h-2 w-2 rounded-full bg-error" />
            {exposition.niveau}
          </span>
          <span className="block text-caption text-on-surface-variant">{t(exposition.note)}</span>
        </div>
      </div>
    </div>
  );
}

/** Couleur de la barre et du pourcentage d'un domaine selon son avancement. */
function tonDomaine(pct: number) {
  if (pct >= 80) return { barre: "bg-secondary", texte: "text-secondary" };
  if (pct > 0) return { barre: "bg-outline", texte: "text-on-surface-variant" };
  return { barre: "bg-outline-variant", texte: "text-outline" };
}

/** Colonne droite : indice de conformité estimé, engagements de confidentialité et assistance. */
export async function ColonneTiers({ q }: { q: QuestionnaireTiers }) {
  const t = await getT();
  const { indice, engagements, assistance, referent } = q;
  return (
    <div className="flex flex-col gap-space-xl lg:col-span-4">
      <div className="flex flex-col gap-space-md rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-caption font-semibold text-on-surface-variant uppercase">{t("Indice de Conformité Estimé")}</span>
          <Icon name="shield_with_heart" size="lg" className="text-secondary" />
        </div>
        <div className="flex items-baseline gap-space-sm">
          <span className="tabular text-headline-xl font-bold text-primary">
            {indice.score}
            <span className="text-headline-md text-outline">/100</span>
          </span>
          <span className="text-label-sm font-semibold text-secondary">{indice.niveau}</span>
        </div>
        <div className="flex flex-col gap-space-sm rounded bg-surface-container-low p-space-md">
          {indice.domaines.map((d, i) => {
            const ton = tonDomaine(d.pourcentage);
            return (
              <div key={d.libelle} className="flex flex-col gap-space-sm">
                <div className={cn("flex items-center justify-between text-caption", i > 0 && "pt-1")}>
                  <span className="text-on-surface">{t(d.libelle)}</span>
                  <span className={cn("tabular font-semibold", ton.texte)}>{d.pourcentage}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container">
                  <div className={cn("h-full rounded-full", ton.barre)} style={{ width: `${d.pourcentage}%` }} />
                </div>
              </div>
            );
          })}
        </div>
        <div className="text-caption leading-relaxed text-on-surface-variant">{t(indice.note)}</div>
      </div>
      <div className="flex flex-col gap-space-md rounded-xl bg-surface-container-low p-space-xl">
        <div className="flex items-center gap-space-sm text-primary">
          <Icon name="gavel" size="lg" />
          <span className="text-label-md font-semibold text-on-surface">{t("Engagements & Confidentialité")}</span>
        </div>
        <p className="text-body-sm leading-relaxed text-on-surface-variant">{t(engagements.texte)}</p>
        <div className="flex items-center gap-space-sm pt-space-xs font-mono text-caption text-outline">
          <span>{engagements.empreinte}</span>
          <span>•</span>
          <span>{t("WORM Compliant")}</span>
        </div>
      </div>
      <div id="assistance-tiers" className="flex flex-col gap-space-md rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
        <div className="flex items-center gap-space-sm">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-container-high text-primary">
            <Icon name="support_agent" />
          </div>
          <div>
            <h4 className="text-label-md font-semibold text-on-surface">{t("Assistance Acheteur & DPO")}</h4>
            <span className="text-caption text-secondary">{assistance.delai}</span>
          </div>
        </div>
        <p className="text-body-sm text-on-surface-variant">{t(assistance.texte)}</p>
        <div className="flex flex-col gap-space-xs">
          <a href={`mailto:${referent.email}`} className="flex items-center justify-between rounded bg-surface-container-low p-space-sm text-on-surface transition-colors hover:bg-surface-container">
            <div className="flex items-center gap-space-sm">
              <Icon name="mail" size="sm" className="text-secondary" />
              <span className="text-label-sm font-medium">{t("Contacter {nom}", { nom: referent.nom })}</span>
            </div>
            <Icon name="chevron_right" size="sm" className="text-outline" />
          </a>
          <ToastButton
            toast={t("Invitation de co-rédacteur envoyée")}
            toastDescription={t("Votre collègue recevra un lien d'accès nominatif et sécurisé au questionnaire.")}
            className="flex items-center justify-between rounded bg-surface-container-low p-space-sm text-on-surface transition-colors hover:bg-surface-container"
          >
            <div className="flex items-center gap-space-sm">
              <Icon name="group_add" size="sm" className="text-secondary" />
              <span className="text-label-sm font-medium">{t("Inviter un co-rédacteur interne")}</span>
            </div>
            <Icon name="chevron_right" size="sm" className="text-outline" />
          </ToastButton>
        </div>
        <div className="flex flex-col gap-space-xs pt-space-sm">
          <span className="text-caption font-semibold text-outline uppercase">{t("Questions fréquentes")}</span>
          {assistance.faq.map((f) => (
            <ToastButton
              key={f}
              toast={f}
              toastTone="info"
              toastDescription={t("La fiche d'aide s'ouvrira dans le centre de support Govern One.")}
              className="flex items-center justify-between py-1 text-left text-caption text-on-surface transition-colors hover:text-secondary"
            >
              <span>{f}</span>
              <Icon name="open_in_new" size="xs" />
            </ToastButton>
          ))}
        </div>
      </div>
    </div>
  );
}
