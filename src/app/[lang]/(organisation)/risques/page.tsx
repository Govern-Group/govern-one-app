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
  "flex h-10 items-center gap-1.5 rounded-lg border border-line bg-surface-container-lowest px-space-md text-label-sm font-medium text-on-surface transition-colors hover:bg-surface-container-low";
const BOUTON_PRINCIPAL = "flex h-10 items-center gap-1.5 rounded-lg bg-primary-container px-space-md text-label-sm font-semibold text-on-primary transition-colors hover:bg-primary";
import { FilAriane, OngletsRegistre } from "@/features/risques/commun";
import { KpisRegistre } from "@/features/risques/kpis-registre";
import { RegistreTable } from "@/features/risques/registre-table";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Risques · registre") };
}

/** Contenu du registre : lu dans l'API (session) derrière Suspense, pour que l'en-tête s'affiche aussitôt. */
async function Registre() {
  const t = await getT();
  const { risques, referentiels, synthese } = await getRegistreRisques();
  return (
    <>
      <OngletsRegistre onglets={referentiels.onglets} actif="registre" />
      <KpisRegistre risques={risques} synthese={synthese} />
      <RegistreTable risques={risques} categories={referentiels.categories} entites={referentiels.entites} proprietaires={referentiels.proprietaires} />
      <p className="flex flex-wrap items-center gap-x-space-sm gap-y-1 text-caption text-on-surface-variant">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-success" />
          {t("Synchronisé : {quand}", { quand: synthese.synchronisation })}
        </span>
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1">
          <span className="material-symbols-outlined text-icon-sm text-primary-container">verified</span>
          {t("Piste d’audit active · Conforme Circulaire BCEAO n°04-2021 et COSO ERM 2017")}
        </span>
      </p>
    </>
  );
}

/** Création réelle (`POST /risks`) : listes d'entités, catégories et propriétaires lues dans l'API. */
async function BoutonNouveauRisque() {
  return <NouveauRisque options={await getOptionsCreationRisque()} />;
}

function NouveauRisqueAttente() {
  return <div aria-hidden className="h-10 w-36 animate-pulse rounded-lg bg-surface-container" />;
}

async function RegistreAttente() {
  const t = await getT();
  return (
    <div aria-busy="true" aria-label={t("Chargement du registre")} className="flex flex-col gap-space-xl">
      <div className="h-10 w-2/3 animate-pulse rounded-lg bg-surface-container" />
      <div className="grid grid-cols-1 gap-space-xl md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-xl bg-surface-container" />
        ))}
      </div>
      <div className="h-96 animate-pulse rounded-xl bg-surface-container" />
    </div>
  );
}

export default async function Page() {
  const t = await getT();
  return (
    <PageMain>
      <PageBand className="border-b border-line bg-surface-container-lowest py-space-xl lg:px-space-3xl">
        <div className="flex flex-wrap items-end justify-between gap-space-lg">
          <div className="max-w-4xl min-w-0 flex-1 basis-96 space-y-space-xs">
            <FilAriane courant={t("Registre")} />
            <h1 className="text-headline-lg font-bold tracking-tight text-forest-darker">{t("Registre des risques")}</h1>
            <p className="text-body-md text-on-surface-variant">{t("Identification, cotation et pilotage des risques inhérents et résiduels · COSO ERM 2017 · Circulaire BCEAO n°04-2021")}</p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-space-sm">
            {modeApi() ? (
              <ImportRisques className={BOUTON_IMPORT} />
            ) : (
              <ToastButton toast={t("Export du registre lancé")} toastDescription={t("Le registre est exporté au format Excel et PDF scellé.")} className={BOUTON_IMPORT}>
                <span className="material-symbols-outlined text-icon-md">download</span>
                <span>{t("Exporter")}</span>
              </ToastButton>
            )}
            {modeApi() ? (
              <Suspense fallback={<NouveauRisqueAttente />}>
                <BoutonNouveauRisque />
              </Suspense>
            ) : (
              <ToastButton toast={t("Nouveau risque")} toastDescription={t("Le formulaire d'identification d'un risque sera bientôt disponible.")} toastTone="info" className={BOUTON_PRINCIPAL}>
                <span className="material-symbols-outlined text-icon-md">add</span>
                <span>{t("Nouveau risque")}</span>
              </ToastButton>
            )}
          </div>
        </div>
      </PageBand>
      <PageBody className="lg:px-space-3xl">
        <Suspense fallback={<RegistreAttente />}>
          <Registre />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}
