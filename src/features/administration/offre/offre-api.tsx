import { Badge, CardHeader, Icon } from "@/components/ui";
import type { OffreReelle } from "@/lib/api/offre-reelle";
import { cn } from "@/lib/cn";

const CARTE = "rounded-xl bg-surface-container-lowest p-space-xl shadow-xs";

/** Édition souscrite et modules : inclus, ou ouverts par une Édition supérieure. */
export function EditionModules({ offre }: { offre: OffreReelle }) {
  const inclus = offre.modules.filter((m) => m.inclus);
  const absents = offre.modules.filter((m) => !m.inclus);
  return (
    <section className={CARTE}>
      <CardHeader icon="workspace_premium" title={`Édition ${offre.edition}`} subtitle={`${inclus.length} modules inclus dans votre abonnement.`} />
      <div className="flex flex-col gap-space-lg">
        <ul className="grid grid-cols-1 gap-space-sm sm:grid-cols-2">
          {inclus.map((m) => (
            <li key={m.libelle} className="flex items-center gap-space-sm rounded-lg bg-surface-container-low px-space-md py-space-sm text-body-sm text-on-surface">
              <Icon name={m.icone} size="sm" className="text-primary-container" />
              <span className="flex-1">{m.libelle}</span>
              <Icon name="check_circle" size="sm" className="text-success" />
            </li>
          ))}
        </ul>
        {absents.length > 0 && (
          <div>
            <p className="mb-space-sm text-caption font-semibold tracking-wider text-on-surface-variant uppercase">Avec une Édition supérieure</p>
            <ul className="flex flex-wrap gap-space-xs">
              {absents.map((m) => (
                <li key={m.libelle}>
                  <Badge tone="outline" size="xs" icon={m.icone}>
                    {m.libelle}
                  </Badge>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

/** Consommation réelle de l’organisation. */
export function ConsommationApi({ offre }: { offre: OffreReelle }) {
  return (
    <section className={CARTE}>
      <CardHeader icon="data_usage" title="Consommation" subtitle="Relevée à l’ouverture de la page." />
      <dl className="grid grid-cols-2 gap-space-md">
        {offre.consommation.map((c) => (
          <div key={c.libelle} className="rounded-lg bg-surface-container-low px-space-md py-space-sm">
            <dt className="flex items-center gap-space-xs text-mini text-on-surface-variant">
              <Icon name={c.icone} size="xs" /> {c.libelle}
            </dt>
            <dd className="font-mono text-headline-sm text-primary tabular">{c.valeur}</dd>
            <dd className="text-mini text-on-surface-variant">{c.detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Contrat et factures : non exposés par l’API cliente. */
export function FacturationApi() {
  return (
    <section className={cn(CARTE, "flex items-start gap-space-md")}>
      <Icon name="receipt_long" className="mt-0.5 text-on-surface-variant" />
      <div>
        <h2 className="text-label-md font-semibold text-on-surface">Contrat et factures</h2>
        <p className="text-body-sm text-on-surface-variant">
          Ils ne sont pas encore consultables dans l’application : votre gestionnaire de compte Govern One vous les transmet, et traite toute demande de changement d’Édition.
        </p>
      </div>
    </section>
  );
}
