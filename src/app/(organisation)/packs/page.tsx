import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { getCataloguePacks } from "@/lib/api/packs";
import { getPacksReels } from "@/lib/api/packs-reels";
import { modeApi } from "@/lib/server/backend";
import { CatalogueInteractif } from "@/features/packs/catalogue";
import { ClauseCatalogue, EnTeteCatalogue, IndicateursCatalogue } from "@/features/packs/en-tete";
import { CataloguePacksApi, ObligationsApi } from "@/features/packs/packs-api";

export const metadata: Metadata = { title: "Packs réglementaires" };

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

/** API réelle : packs publiés, activation par entité et obligations applicables. */
async function Contenu() {
  const donnees = await getPacksReels();
  const prochaine = donnees.packs.flatMap((p) => p.aVenir.map((v) => ({ ...v, cle: p.cle }))).find((v) => v.date);
  return (
    <>
      <IndicateursCatalogue
        indicateurs={{
          disponibles: donnees.packs.length,
          actives: donnees.packs.filter((p) => p.actifPour.length).length,
          libelleActives: "Activés",
          obligationsCouvertes: donnees.obligations.length,
          derniereCirculaire: prochaine ? `${prochaine.cle} v${prochaine.version} le ${prochaine.date}` : "Aucune",
          libelleDernier: "Prochaine version",
        }}
      />
      <CataloguePacksApi donnees={donnees} />
      <ObligationsApi donnees={donnees} />
    </>
  );
}

export default function Page() {
  if (!modeApi()) return <PageMaquette />;
  return (
    <PageMain>
      <PageBody>
        <EnTeteCatalogue
          api={{
            description:
              "Référentiels publiés par Govern One, décomposés en obligations. Activez un pack pour les entités de sa juridiction : ses obligations s’appliquent alors, version par version, et vous y reliez vos risques, actions et preuves.",
          }}
        />
        <Suspense fallback={<div aria-busy="true" aria-label="Chargement des packs" className="h-96 animate-pulse rounded bg-surface-container" />}>
          <Contenu />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}
