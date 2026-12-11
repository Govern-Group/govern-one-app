import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { Badge, EmptyState, Icon, PageHeader } from "@/components/ui";
import { rechercher } from "@/lib/api/recherche-reelle";
import { modeApi } from "@/lib/server/backend";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Recherche") };
}

async function Resultats({ recherche }: { recherche: Promise<{ q?: string | string[] }> }) {
  const t = await getT();
  const brut = (await recherche).q;
  const q = (Array.isArray(brut) ? brut[0] : brut)?.trim() ?? "";
  if (q.length < 2) return <EmptyState icon="search" title={t("Saisissez au moins 2 caractères")} description={t("Référence (RSK-, ACT-, PRV-, RPT-…) ou mots de l’intitulé.")} />;
  if (!modeApi())
    return <EmptyState icon="search_off" title={t("Recherche indisponible")} description={t("La recherche porte sur les données réelles : elle n’est pas disponible en mode démonstration.")} />;
  const groupes = await rechercher(q);
  const total = groupes.reduce((s, g) => s + g.resultats.length, 0);
  if (!total) return <EmptyState icon="search_off" title={t("Aucun résultat pour « {q} »", { q })} description={t("Vérifiez l’orthographe ou cherchez par référence.")} />;
  return (
    <div className="flex flex-col gap-space-xl">
      <p className="text-body-sm text-on-surface-variant">
        {t("{total} résultat", { total })}
        {total > 1 ? "s" : ""} {t("pour «")} <span className="font-semibold text-on-surface">{q}</span> »
      </p>
      {groupes.map((g) => (
        <section key={g.type} aria-labelledby={`groupe-${g.type}`} className="rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
          <h2 id={`groupe-${g.type}`} className="mb-space-md flex items-center gap-space-xs text-label-md font-semibold text-on-surface">
            <Icon name={g.icone} size="sm" className="text-primary-container" />
            {g.type} ({g.resultats.length})
          </h2>
          <ul className="flex flex-col divide-y divide-line">
            {g.resultats.map((r) => (
              <li key={`${r.type}-${r.reference}-${r.titre}`}>
                <Link href={r.href} className="flex flex-wrap items-center gap-space-sm py-space-sm transition-colors hover:bg-surface-container-low">
                  {r.reference && (
                    <Badge tone="primary" mono size="xs">
                      {r.reference}
                    </Badge>
                  )}
                  <span className="min-w-0 flex-1 truncate text-body-sm font-medium text-on-surface">{t(r.titre)}</span>
                  {r.detail && <span className="text-caption text-on-surface-variant">{r.detail}</span>}
                  <Icon name="chevron_right" size="sm" className="text-on-surface-variant" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const tr = await getT();
  const t = await getT();
  return (
    <PageMain>
      <PageBody>
        <PageHeader
          breadcrumb={[{ label: "Accueil", href: "/accueil" }, { label: "Recherche" }]}
          title={t("Recherche")}
          description={t("Risques, actions, preuves, obligations et rapports de votre périmètre.")}
        />
        <Suspense fallback={<div aria-busy="true" aria-label={tr("Recherche en cours")} className="h-64 animate-pulse rounded-xl bg-surface-container" />}>
          <Resultats recherche={searchParams} />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}
