import { Icon } from "@/components/ui";
import type { CanalSignalement } from "@/types/externe";
import { getT } from "@/i18n/serveur";

/** Bandeau d'engagement : protection juridique et garanties techniques (ancre « Garanties Légales »). */
export async function GarantiesSignalement({ canal }: { canal: CanalSignalement }) {
  const t = await getT();
  const { hero, garanties } = canal;
  return (
    <section id="garanties" className="w-full scroll-mt-24">
      <div className="relative overflow-hidden rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
        <div className="absolute top-0 left-0 h-full w-2 bg-primary" />
        <div className="grid grid-cols-1 items-center gap-space-xl lg:grid-cols-12">
          <div className="flex flex-col gap-space-sm pl-space-sm lg:col-span-8">
            <div className="flex flex-wrap items-center gap-space-sm">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-fixed px-space-sm py-0.5 text-label-sm font-semibold text-on-secondary-fixed">
                <span className="h-2 w-2 rounded-full bg-secondary" />
                {hero.protection}
              </span>
              <span className="text-caption text-on-surface-variant">{hero.references}</span>
            </div>
            <h1 className="text-headline-lg tracking-tight text-primary">{t(hero.titre)}</h1>
            <p className="text-body-md leading-relaxed text-on-surface-variant">{t(hero.texte)}</p>
          </div>
          <div className="grid grid-cols-2 gap-space-md lg:col-span-4">
            {garanties.map((g) => (
              <div key={g.titre} className="flex flex-col gap-1 rounded-lg bg-surface-container-low p-space-md">
                <div className="flex items-center gap-1 text-secondary">
                  <Icon name={g.icone} size="lg" />
                  <span className="text-label-sm font-semibold uppercase">{t(g.titre)}</span>
                </div>
                <p className="text-caption text-on-surface-variant">{t(g.texte)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Colonne gauche du dépôt : statut de session chiffrée et contact du référent externe. */
export async function SessionSignalement({ canal }: { canal: CanalSignalement }) {
  const t = await getT();
  const { session, conseil } = canal;
  return (
    <aside className="flex flex-col gap-space-xl lg:col-span-4">
      <div className="flex flex-col gap-space-md rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
        <div className="flex items-center justify-between border-b border-surface-container pb-space-sm">
          <span className="text-caption font-semibold tracking-wider text-on-surface-variant uppercase">{t("Statut de la session")}</span>
          <span className="inline-flex items-center gap-1 text-label-sm font-medium text-secondary">
            <span className="h-1.5 w-1.5 animate-ping rounded-full bg-secondary" />
            {session.statut}
          </span>
        </div>
        <div className="flex w-full flex-col gap-space-xs rounded-lg bg-surface-container-low p-space-md">
          <div className="flex items-center justify-between text-caption text-on-surface-variant">
            <span>{t("Client Sécurisé")}</span>
            <span>{t("Séquestre Déontologique")}</span>
          </div>
          <svg className="h-8 w-full text-secondary" fill="none" stroke="currentColor" viewBox="0 0 280 40" aria-hidden="true">
            <circle className="fill-primary text-primary" cx="20" cy="20" r="8" />
            <path className="text-secondary" d="M 28 20 L 130 20" strokeDasharray="4 4" strokeWidth="2" />
            <rect className="fill-primary-container" height="20" rx="3" width="20" x="130" y="10" />
            <path className="text-secondary" d="M 150 20 L 252 20" strokeDasharray="4 4" strokeWidth="2" />
            <circle className="fill-primary text-primary" cx="260" cy="20" r="8" />
          </svg>
          <div className="flex justify-between text-caption text-on-surface-variant">
            <span>{t("Dépôt local")}</span>
            <span className="font-medium text-secondary">{t("Clef Asymétrique")}</span>
            <span>{t("Magistrat / DPO")}</span>
          </div>
        </div>
        <ul className="flex flex-col gap-space-sm text-body-sm text-on-surface-variant">
          {session.engagements.map((e) => (
            <li key={e} className="flex items-start gap-space-sm">
              <Icon name="verified" className="mt-0.5 text-secondary" />
              <span>{e}</span>
            </li>
          ))}
        </ul>
        <div className="mt-space-sm flex items-center justify-between border-t border-surface-container pt-space-md">
          <div className="flex flex-col">
            <span className="text-caption text-on-surface-variant">{t("Organisme de tutelle")}</span>
            <span className="text-label-sm font-semibold text-on-surface">{session.tutelle}</span>
          </div>
          <Icon name="gavel" size="3xl" className="text-on-surface-variant" />
        </div>
      </div>
      <div className="relative flex flex-col gap-space-md overflow-hidden rounded-xl bg-primary p-space-xl text-on-primary shadow-xs">
        <div className="pointer-events-none absolute -right-4 -bottom-4 h-28 w-28 rounded-full bg-primary-container/30 blur-xl" />
        <div className="flex items-center gap-space-sm">
          <Icon name="support_agent" size="2xl" className="text-secondary-fixed" />
          <h3 className="text-headline-sm text-on-primary">{t(conseil.titre)}</h3>
        </div>
        <p className="text-body-sm text-primary-fixed-dim">{t(conseil.texte)}</p>
        <a href={`tel:${conseil.ligneNumero.replace(/\s/g, "")}`} className="flex items-center justify-between rounded-lg bg-primary-container p-space-md">
          <div className="flex flex-col">
            <span className="text-caption text-primary-fixed-dim">{conseil.ligneLibelle}</span>
            <span className="font-mono text-label-md text-on-primary">{conseil.ligneNumero}</span>
          </div>
          <Icon name="call" size="lg" className="text-secondary-fixed" />
        </a>
      </div>
    </aside>
  );
}
