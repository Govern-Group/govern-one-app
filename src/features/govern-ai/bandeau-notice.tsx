import { Icon } from "@/components/ui";
import type { EspaceGovernAI } from "@/types/govern-ai";
import { getT } from "@/i18n/serveur";

const GARANTIE = "inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1.5 text-caption text-on-surface-variant";

/** En-tête Govern AI : identité, garanties d’hébergement et de confidentialité, consommation du quota. */
export async function BandeauNotice({ notice, usage }: Pick<EspaceGovernAI, "notice" | "usage">) {
  const t = await getT();
  const pct = Math.min(100, (usage.utilisees / usage.quota) * 100);
  return (
    <header className="flex w-full flex-wrap items-center gap-x-space-xl gap-y-space-md rounded-xl border border-line bg-surface-container-lowest px-space-xl py-space-md shadow-hairline">
      <div className="flex min-w-0 flex-1 basis-80 items-center gap-space-sm">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-darker text-secondary-fixed">
          <Icon name="auto_awesome" size="lg" />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-headline-sm font-bold text-on-surface">{t("Govern AI")}</h1>
            <span className="rounded-full bg-forest-tint px-2 py-0.5 text-caption font-semibold text-primary-container">{t("Assistant réglementaire")}</span>
          </div>
          <p className="mt-0.5 text-caption text-on-surface-variant">{t("Réponses sourcées sur le corpus {zone} · toujours relues par une personne", { zone: notice.zone })}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className={GARANTIE}>
          <Icon name="location_on" size="sm" className="text-primary-container" />
          {t("Hébergé en {hebergement}", { hebergement: usage.hebergement })}
        </span>
        <span className={GARANTIE}>
          <Icon name="block" size="sm" className="text-primary-container" />
          {t("Aucun entraînement sur vos données")}
        </span>
        <span className={GARANTIE}>
          <Icon name="lock" size="sm" className="text-primary-container" />
          {usage.chiffrement}
        </span>
        <div className="ml-1 flex items-center gap-space-sm border-l border-line pl-space-sm">
          <div className="w-32">
            <div className="flex justify-between text-caption text-on-surface-variant">
              <span>{t("Requêtes du mois")}</span>
              <span className="font-semibold text-on-surface tabular">
                {usage.utilisees} / {usage.quota}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={t("Requêtes du mois")}
              aria-valuenow={usage.utilisees}
              aria-valuemin={0}
              aria-valuemax={usage.quota}
              className="mt-1 h-1.5 overflow-hidden rounded-full bg-forest-tint"
            >
              <div className="h-full rounded-full bg-primary-container" style={{ width: `${pct}%` }} />
            </div>
          </div>
          <span
            title={`${t(notice.titre)} · ${t(notice.texte)}`}
            aria-label={`${t(notice.titre)} · ${t(notice.texte)}`}
            role="img"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-on-surface-variant"
          >
            <Icon name="info" size="md" />
          </span>
        </div>
      </div>
    </header>
  );
}
