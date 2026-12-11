import Link from "next/link";
import { CardHeader, Icon } from "@/components/ui";
import type { OffreReelle } from "@/lib/api/offre-reelle";
import { cn } from "@/lib/cn";
import { getT } from "@/i18n/serveur";

/** Rubrique qui détaille chaque indicateur de consommation. */
const RUBRIQUE: Record<string, string> = {
  "Entités actives": "/administration/entites",
  "Comptes actifs": "/administration/utilisateurs",
  "Packs activés": "/administration/entites",
  "Stockage utilisé": "/administration/export",
};

const CARTE = "rounded-xl border border-line bg-surface-container-lowest p-space-xl shadow-hairline";

/** Édition souscrite (carte sombre) et modules ouverts par une Édition supérieure. */
export async function EditionModules({ offre }: { offre: OffreReelle }) {
  const t = await getT();
  const inclus = offre.modules.filter((m) => m.inclus);
  const absents = offre.modules.filter((m) => !m.inclus);
  return (
    <>
      <section aria-labelledby="titre-edition" className="relative overflow-hidden rounded-xl bg-forest-darker p-space-xl text-on-primary">
        <div aria-hidden className="pointer-events-none absolute -top-28 -right-16 h-72 w-96 rounded-full bg-primary-container/60 blur-3xl" />
        <div className="relative flex flex-col gap-space-lg">
          <div>
            <p className="text-mini font-bold tracking-wider text-primary-fixed-dim uppercase">{t("Votre abonnement")}</p>
            <h2 id="titre-edition" className="mt-1 text-headline-lg tracking-tight">
              {t("Édition {edition}", { edition: offre.edition })}
            </h2>
            <p className="mt-1 text-body-sm text-primary-fixed-dim">{t("{length} modules inclus dans votre abonnement.", { length: inclus.length })}</p>
          </div>
          <ul className="flex flex-wrap gap-space-xs">
            {inclus.map((m) => (
              <li key={m.libelle} className="flex items-center gap-1.5 rounded-lg border border-primary-fixed-dim/25 bg-primary-fixed-dim/10 px-space-sm py-1.5 text-body-sm font-semibold">
                <Icon name={m.icone} size="sm" className="text-secondary-fixed" />
                {t(m.libelle)}
              </li>
            ))}
          </ul>
        </div>
      </section>
      {absents.length > 0 && (
        <section className={CARTE}>
          <CardHeader icon="lock_open" title={t("Avec une Édition supérieure")} subtitle={t("Modules accessibles en changeant d’Édition.")} />
          <ul className="grid grid-cols-1 gap-space-sm sm:grid-cols-2 xl:grid-cols-3">
            {absents.map((m) => (
              <li
                key={m.libelle}
                className="flex items-center gap-space-sm rounded-lg border border-dashed border-outline-variant px-space-md py-space-sm text-body-sm font-semibold text-on-surface-variant"
              >
                <Icon name={m.icone} size="sm" />
                <span className="flex-1">{t(m.libelle)}</span>
                <Icon name="lock" size="sm" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** Consommation réelle de l’organisation. */
export async function ConsommationApi({ offre }: { offre: OffreReelle }) {
  const t = await getT();
  return (
    <section className={CARTE}>
      <CardHeader icon="data_usage" title={t("Consommation")} subtitle={t("Relevée à l’ouverture de la page. Chaque indicateur mène à sa rubrique.")} />
      <div className="grid grid-cols-2 gap-space-md xl:grid-cols-4">
        {offre.consommation.map((c) => (
          <Link
            key={c.libelle}
            href={RUBRIQUE[c.libelle] ?? "/administration/offre"}
            className="group flex flex-col rounded-lg bg-surface-container-low px-space-md py-space-sm transition-colors hover:bg-forest-tint"
          >
            <p className="flex items-center gap-space-xs text-mini text-on-surface-variant">
              <Icon name={c.icone} size="xs" /> {t(c.libelle)}
              <Icon name="arrow_forward" size="xs" className="ml-auto opacity-0 transition-opacity group-hover:opacity-100" />
            </p>
            <p className="font-mono text-headline-sm text-primary tabular">{c.valeur}</p>
            <p className="text-mini text-on-surface-variant">{c.detail}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

/** Contrat et factures : non exposés par l’API cliente. */
export async function FacturationApi() {
  const t = await getT();
  return (
    <section className={cn(CARTE, "flex items-start gap-space-md")}>
      <Icon name="receipt_long" className="mt-0.5 text-on-surface-variant" />
      <div>
        <h2 className="text-label-md font-semibold text-on-surface">{t("Contrat et factures")}</h2>
        <p className="text-body-sm text-on-surface-variant">
          {t("Ils ne sont pas encore consultables dans l’application : votre gestionnaire de compte Govern One vous les transmet, et traite toute demande de changement d’Édition.")}
        </p>
      </div>
    </section>
  );
}
