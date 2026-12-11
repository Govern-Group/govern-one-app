import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBand, PageBody, PageMain } from "@/components/layout/page";
import {
  ResultatsEtendus,
  type ParamsRecherche,
} from "@/features/recherche/resultats-etendus";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Recherche") };
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<ParamsRecherche>;
}) {
  const t = await getT();
  return (
    <PageMain>
      <PageBand className="py-space-xl lg:px-space-3xl">
        <div className="max-w-4xl space-y-space-xs">
          <nav
            aria-label={t("Fil d'Ariane")}
            className="flex items-center gap-1.5 font-caption text-caption text-outline"
          >
            <span>{t("Accueil")}</span>
            <span className="material-symbols-outlined text-icon-xs">
              chevron_right
            </span>
            <span className="font-semibold text-primary" aria-current="page">
              {t("Recherche")}
            </span>
          </nav>
          <h1 className="text-headline-lg font-bold tracking-tight text-forest-darker">
            {t("Recherche")}
          </h1>
          <p className="text-body-md text-on-surface-variant">
            {t(
              "Toutes les pages et tous les objets de vos modules : risques, actions, preuves, tiers, traitements, obligations, rapports…",
            )}
          </p>
        </div>
      </PageBand>
      <Suspense
        fallback={
          <PageBody className="lg:px-space-3xl">
            <div
              aria-busy="true"
              aria-label={t("Recherche en cours")}
              className="h-64 animate-pulse rounded-xl bg-surface-container"
            />
          </PageBody>
        }
      >
        <ResultatsEtendus recherche={searchParams} />
      </Suspense>
    </PageMain>
  );
}
