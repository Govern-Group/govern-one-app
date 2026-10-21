import { Icon } from "@/components/ui";
import type { EspaceGovernAI } from "@/types/govern-ai";

const PASTILLE = "flex items-center gap-1.5 rounded-lg bg-surface-container-lowest px-space-sm py-1.5 text-caption text-on-surface-variant shadow-xs";

/** Bandeau de notice juridique, consommation du quota et garanties d'hébergement. */
export function BandeauNotice({ notice, usage }: Pick<EspaceGovernAI, "notice" | "usage">) {
  const pct = (usage.utilisees / usage.quota) * 100;
  return (
    <section className="w-full rounded-xl bg-surface-container-low px-space-xl py-space-md shadow-xs">
      <div className="flex flex-col justify-between gap-space-md lg:flex-row lg:items-center">
        <div className="flex min-w-0 items-center gap-space-sm">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-container text-secondary">
            <Icon name="gavel" size="lg" />
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="flex items-center gap-1.5 text-label-sm font-semibold whitespace-nowrap text-on-surface">
              {notice.titre}
              <span className="rounded bg-surface-container px-1.5 py-0.5 text-caption font-bold tracking-wider text-secondary uppercase">{notice.zone}</span>
            </span>
            <p className="truncate text-body-sm text-on-surface-variant">{notice.texte}</p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-space-sm">
          <div className="flex items-center gap-space-sm rounded-lg bg-surface-container-lowest px-space-md py-1.5 shadow-xs">
            <Icon name="bar_chart" size="sm" className="text-secondary" />
            <div className="flex flex-col">
              <span className="text-caption leading-none font-semibold text-on-surface tabular">
                {usage.utilisees} / {usage.quota} requêtes
              </span>
              <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-surface-container">
                <div className="h-full rounded-full bg-secondary" style={{ width: `${pct}%` }} />
              </div>
            </div>
          </div>
          <div className={PASTILLE}>
            <Icon name="verified" size="sm" className="text-primary" />
            <span className="font-semibold text-primary">{usage.modele}</span>
            <span className="text-outline">·</span>
            <span>{usage.securite}</span>
          </div>
          <div className={PASTILLE}>
            <Icon name="lock" size="sm" className="text-secondary" />
            <span>{usage.hebergement}</span>
            <span className="text-outline">·</span>
            <span className="font-semibold">{usage.chiffrement}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
