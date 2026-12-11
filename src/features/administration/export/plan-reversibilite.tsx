import { cn } from "@/lib/cn";
import type { PlanReversibilite } from "@/types/administration-export";
import { EnTeteSection, ETIQUETTE, SECTION, SOUS_CARTE, SURTITRE, TITRE_CARTE } from "./commun";
import { getT } from "@/i18n/serveur";

/** Plan de réversibilité : engagements contractuels, formats ouverts et couverture des exigences d'externalisation. */
export async function PlanReversibiliteSection({ plan }: { plan: PlanReversibilite }) {
  const t = await getT();
  return (
    <section className={SECTION}>
      <EnTeteSection
        icone="cloud_sync"
        titre={t("Plan de réversibilité & stratégie de sortie")}
        badges={
          <>
            <span className={cn(ETIQUETTE, "bg-secondary-fixed text-on-secondary-fixed-variant")}>
              <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
              {plan.statut}
            </span>
            <span className={cn(ETIQUETTE, "bg-surface-container-high text-on-surface-variant tabular")}>{plan.version}</span>
          </>
        }
        description={t("Conditions de restitution des données du tenant en fin de contrat ou en cas de défaillance du prestataire, opposables au régulateur.")}
      >
        <div className="flex shrink-0 flex-col gap-0.5 rounded-lg border border-outline-variant/50 bg-surface-container-low/70 px-space-md py-2 md:text-right">
          <span className={TITRE_CARTE}>
            {t("Validé le")} <span className="tabular">{plan.validation.date}</span>
          </span>
          <span className="font-caption text-caption text-on-surface-variant">{plan.validation.instance}</span>
          <span className="font-caption text-caption text-on-surface-variant">
            {t("Prochaine revue :")} <span className="tabular">{plan.prochaineRevue}</span>
          </span>
        </div>
      </EnTeteSection>

      <div className="grid grid-cols-1 gap-space-md md:grid-cols-2 2xl:grid-cols-4">
        {plan.clauses.map((c) => (
          <div key={c.libelle} className={cn(SOUS_CARTE, "flex flex-col gap-1")}>
            <span className={cn(SURTITRE, "flex items-center gap-1.5")}>
              <span className="material-symbols-outlined text-icon-sm text-primary-container">{c.icone}</span>
              {t(c.libelle)}
            </span>
            <span className="font-label-md text-label-md font-semibold text-on-surface tabular">{c.valeur}</span>
            <p className="font-body-sm text-body-sm text-on-surface-variant">{c.detail}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-space-sm md:flex-row md:items-center">
        <span className={cn(SURTITRE, "shrink-0")}>{t("Formats ouverts garantis")}</span>
        <ul className="flex flex-wrap gap-space-xs">
          {plan.formatsOuverts.map((f) => (
            <li key={f} className="rounded border border-outline-variant/60 bg-surface-container-lowest px-2 py-0.5 font-caption text-caption font-medium text-on-surface">
              {f}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-space-sm">
        <h3 className={SURTITRE}>{t("Conformité des exigences d'externalisation")}</h3>
        <div className="grid grid-cols-1 gap-space-md lg:grid-cols-2">
          {plan.exigences.map((e) => {
            const conforme = e.statut === "conforme";
            return (
              <article key={e.reference} className="flex flex-col gap-space-sm rounded-lg border border-outline-variant/50 p-space-md">
                <div className="flex items-start justify-between gap-space-sm">
                  <div className="flex min-w-0 flex-col">
                    <span className={TITRE_CARTE}>{e.regulateur}</span>
                    <span className="font-caption text-caption text-on-surface-variant">{e.reference}</span>
                  </div>
                  <span className={cn(ETIQUETTE, conforme ? "bg-secondary-fixed text-on-secondary-fixed-variant" : "bg-warning-tint text-warning")}>
                    <span className="material-symbols-outlined text-icon-xs">{conforme ? "verified" : "visibility"}</span>
                    {conforme ? t("Conforme") : t("À surveiller")}
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface">{e.exigence}</p>
                <p className="flex items-start gap-1.5 border-t border-outline-variant/30 pt-space-sm font-body-sm text-body-sm text-on-surface-variant">
                  <span className="material-symbols-outlined mt-0.5 text-icon-sm text-primary-container">subdirectory_arrow_right</span>
                  {e.couverture}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
