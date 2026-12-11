import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Icon } from "@/components/ui";
import { PageBody, PageMain } from "@/components/layout/page";
import { getCataloguePacks } from "@/lib/api/packs";
import { getPacksReels } from "@/lib/api/packs-reels";
import { modeApi } from "@/lib/server/backend";
import { CatalogueInteractif } from "@/features/packs/catalogue";
import { ClauseCatalogue, EnTeteCatalogue, IndicateursCatalogue } from "@/features/packs/en-tete";
import { VuePacks } from "@/features/packs/vue-packs";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Packs réglementaires") };
}

/** Maquette : catalogue de démonstration (UEMOA, CEMAC, international). */
async function PageMaquette() {
  const { packs, indicateurs } = await getCataloguePacks();
  return (
    <PageMain>
      <PageBody>
        <EnTeteCatalogue />
        <IndicateursCatalogue indicateurs={indicateurs} />
        <CatalogueInteractif packs={packs} />
        <ClauseCatalogue />
      </PageBody>
    </PageMain>
  );
}

/** Date du jour, lue à la requête (hors prérendu). */
async function DateDuJour() {
  await connection();
  return <>{new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date())}</>;
}

/** API réelle : couverture, packs activés, autres packs publiés, obligations applicables (liste + détail). */
async function Contenu() {
  const donnees = await getPacksReels();
  return <VuePacks donnees={donnees} />;
}

export default async function Page() {
  const t = await getT();
  if (!modeApi()) return <PageMaquette />;
  return (
    <PageMain className="bg-canvas-vert">
      <PageBody className="lg:px-space-3xl">
        <div className="flex w-full flex-col gap-space-xl">
        <header className="flex flex-wrap items-end justify-between gap-space-lg">
          <div className="min-w-0">
            <h1 className="text-headline-lg font-semibold tracking-tight text-primary">{t("Packs réglementaires")}</h1>
            <p className="mt-1 text-regular text-ink-muted">
              {t("Les textes qui s’appliquent à vos entités, en vigueur au")}{" "}
              <Suspense fallback="…">
                <DateDuJour />
              </Suspense>
              .
            </p>
          </div>
          <a href="#autres-packs" className="flex h-9 items-center gap-space-xs rounded-lg bg-surface-container-lowest px-space-md text-compact font-semibold text-primary shadow-xs transition-colors hover:bg-surface-container">
            <Icon name="library_books" size="md" />
            {t("Parcourir le catalogue")}
          </a>
        </header>
        <Suspense fallback={<div aria-busy="true" aria-label={t("Chargement des packs")} className="h-96 animate-pulse rounded-xl bg-surface-container" />}>
          <Contenu />
        </Suspense>
        </div>
      </PageBody>
    </PageMain>
  );
}
