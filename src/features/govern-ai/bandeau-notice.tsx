import { Icon } from "@/components/ui";
import type { EspaceGovernAI } from "@/types/govern-ai";
import { getT } from "@/i18n/serveur";

const GARANTIE = "inline-flex items-center gap-1 whitespace-nowrap";

/** En-tête compact de Govern AI : identité, puis garanties de confidentialité et quota regroupés dans un encart. */
export async function BandeauNotice({ notice, usage }: Pick<EspaceGovernAI, "notice" | "usage">) {
  const t = await getT();
  const pct = Math.min(100, (usage.utilisees / usage.quota) * 100);
  const info = `${t(notice.titre)} · ${t(notice.texte)}`;
  return (
    <header className="flex w-full flex-wrap items-center gap-x-space-lg gap-y-space-sm">
      <div className="flex min-w-0 flex-1 basis-80 items-center gap-space-sm">
        <div aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-container text-on-primary">
          <Icon name="auto_awesome" size="lg" />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-headline-sm font-bold text-forest-darker">{t("Govern AI")}</h1>
            <span className="rounded-full bg-forest-tint px-2 py-0.5 text-caption font-semibold text-primary-container">{t("Assistant réglementaire")}</span>
            <span
              title={t("Les réponses sont simulées : Govern AI n’est pas encore relié au moteur d’analyse.")}
              className="inline-flex items-center gap-1 rounded-full bg-warning-tint px-2 py-0.5 text-caption font-semibold text-warning"
            >
              <Icon name="science" size="xs" />
              {t("Démo")}
            </span>
          </div>
          <p className="mt-0.5 truncate text-caption text-on-surface-variant">{t("Réponses sourcées sur le corpus {zone} · toujours relues par une personne", { zone: t(notice.zone) })}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-space-md gap-y-1 rounded-xl border border-line bg-surface-container-lowest px-space-md py-1.5 text-caption text-on-surface-variant">
        <span className={GARANTIE} title={t("Hébergé en {hebergement}", { hebergement: t(usage.hebergement) })}>
          <Icon name="location_on" size="sm" className="text-primary-container" />
          {t("Zone UEMOA")}
        </span>
        <span className={GARANTIE} title={t("Aucun entraînement sur vos données")}>
          <Icon name="block" size="sm" className="text-primary-container" />
          {t("Sans entraînement")}
        </span>
        <span className={GARANTIE}>
          <Icon name="lock" size="sm" className="text-primary-container" />
          {usage.chiffrement}
        </span>
        <span aria-hidden="true" className="h-6 w-px bg-line" />
        <div className="min-w-40">
          <div className="flex justify-between gap-2 whitespace-nowrap">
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
            className="mt-1 h-1 overflow-hidden rounded-full bg-forest-tint"
          >
            <div className="h-full rounded-full bg-primary-container" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <span title={info} aria-label={info} role="img" className="text-on-surface-variant">
          <Icon name="info" size="sm" />
        </span>
      </div>
    </header>
  );
}
