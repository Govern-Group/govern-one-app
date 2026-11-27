import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBand, PageBody, PageMain } from "@/components/layout/page";
import { ToastButton } from "@/components/ui";
import { getRegistreRisques } from "@/lib/api/risques";
import { getOptionsCreationRisque } from "@/lib/api/risques-reels";
import { modeApi } from "@/lib/server/backend";
import { NouveauRisque } from "@/features/risques/nouveau-risque";
import { ImportRisques } from "@/features/risques/import/import-risques";

const BOUTON_IMPORT =
  "flex h-9 items-center gap-space-xs rounded-lg border border-outline-variant/80 bg-surface px-space-md font-label-md text-label-md text-on-surface shadow-xs transition-colors hover:bg-surface-container";
import { FilAriane, OngletsRegistre } from "@/features/risques/commun";
import { KpisRegistre } from "@/features/risques/kpis-registre";
import { RegistreTable } from "@/features/risques/registre-table";

export const metadata: Metadata = { title: "Risques — registre" };

/** Contenu du registre : lu dans l'API (session) derrière Suspense, pour que l'en-tête s'affiche aussitôt. */
async function Registre() {
  const { risques, referentiels, synthese } = await getRegistreRisques();
  return (
    <>
      <OngletsRegistre onglets={referentiels.onglets} actif="registre" />
      <KpisRegistre risques={risques} synthese={synthese} />
      <RegistreTable risques={risques} categories={referentiels.categories} entites={referentiels.entites} proprietaires={referentiels.proprietaires} />
      <div className="flex flex-col items-center justify-between gap-space-sm rounded-lg border border-outline-variant/30 bg-surface-container-low p-space-md font-caption text-caption text-outline sm:flex-row">
        <div className="flex items-center gap-space-sm">
          <span className="material-symbols-outlined text-icon-sm text-secondary">verified</span>
          <span>
            Dernière synchronisation de la cartographie : <span className="font-semibold text-primary">{synthese.synchronisation}</span>
          </span>
          <span>•</span>
          <span>Conforme Circulaire BCEAO n°04-2021 &amp; Recommandations COSO ERM 2017</span>
        </div>
        <div className="flex items-center gap-space-sm text-primary">
          <span className="inline-block h-2 w-2 rounded-full bg-secondary" />
          <span className="font-medium">Audit Trail actif • ID session SHA-256 {synthese.session}</span>
        </div>
      </div>
    </>
  );
}

/** Création réelle (`POST /risks`) : listes d'entités, catégories et propriétaires lues dans l'API. */
async function BoutonNouveauRisque() {
  return <NouveauRisque options={await getOptionsCreationRisque()} />;
}

function NouveauRisqueAttente() {
  return <div aria-hidden className="h-9 w-36 animate-pulse rounded-lg bg-surface-container" />;
}

function RegistreAttente() {
  return (
    <div aria-busy="true" aria-label="Chargement du registre" className="flex flex-col gap-space-xl">
      <div className="h-10 w-2/3 animate-pulse rounded-lg bg-surface-container" />
      <div className="grid grid-cols-1 gap-space-xl md:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-xl bg-surface-container" />
        ))}
      </div>
      <div className="h-96 animate-pulse rounded-xl bg-surface-container" />
    </div>
  );
}

export default function Page() {
  return (
    <PageMain>
      <PageBand className="border-b border-outline-variant/40 bg-surface-container-lowest py-space-xl">
        <div className="flex flex-col gap-space-lg lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-4xl space-y-space-xs">
            <FilAriane courant="Registre Centralisé" />
            <h1 className="font-headline-lg text-headline-lg font-bold tracking-tight text-primary">Registre Général des Risques &amp; Cartographie Prudentielle</h1>
            <p className="font-body-md text-body-md leading-relaxed text-on-surface-variant">
              Identification, cotation périodique et pilotage de la trajectoire des risques inhérents et résiduels selon les normes COSO ERM et Circulaire BCEAO n°04-2021.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-space-sm">
            {modeApi() ? (
              <ImportRisques className={BOUTON_IMPORT} />
            ) : (
              <ToastButton toast="Export du registre lancé" toastDescription="Le registre est exporté au format Excel et PDF scellé." className={BOUTON_IMPORT}>
                <span className="material-symbols-outlined text-icon-md text-secondary">file_download</span>
                <span>Exporter le registre (Excel / PDF)</span>
              </ToastButton>
            )}
            {modeApi() ? (
              <Suspense fallback={<NouveauRisqueAttente />}>
                <BoutonNouveauRisque />
              </Suspense>
            ) : (
              <ToastButton
                toast="Nouveau risque"
                toastDescription="Le formulaire d'identification d'un risque sera bientôt disponible."
                toastTone="info"
                className="flex h-9 items-center gap-space-xs rounded-lg bg-primary-container px-space-md font-label-md text-label-md font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary"
              >
                <span className="material-symbols-outlined text-icon-md">add</span>
                <span>Nouveau risque</span>
              </ToastButton>
            )}
          </div>
        </div>
      </PageBand>
      <PageBody>
        <Suspense fallback={<RegistreAttente />}>
          <Registre />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}
