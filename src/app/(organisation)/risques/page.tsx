import type { Metadata } from "next";
import { ToastButton } from "@/components/ui";
import { getReferentielsRisques, getRisques, getSyntheseRegistre } from "@/lib/api/risques";
import { FilAriane, OngletsRegistre } from "@/features/risques/commun";
import { KpisRegistre } from "@/features/risques/kpis-registre";
import { RegistreTable } from "@/features/risques/registre-table";

export const metadata: Metadata = { title: "Risques — registre" };

export default async function Page() {
  const [risques, referentiels, synthese] = await Promise.all([getRisques(), getReferentielsRisques(), getSyntheseRegistre()]);
  return (
    <main className="min-h-screen w-full bg-background pt-16">
      <div className="flex w-full flex-col">
        <div className="border-b border-outline-variant/40 bg-surface-container-lowest px-gutter-desktop py-space-xl">
          <div className="flex flex-col gap-space-lg lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-4xl space-y-space-xs">
              <FilAriane courant="Registre Centralisé" />
              <h1 className="font-headline-lg text-headline-lg font-bold tracking-tight text-primary">
                Registre Général des Risques &amp; Cartographie Prudentielle
              </h1>
              <p className="font-body-md text-body-md leading-relaxed text-on-surface-variant">
                Identification, cotation périodique et pilotage de la trajectoire des risques inhérents et résiduels selon les normes COSO ERM et Circulaire BCEAO n°04-2021.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-space-sm">
              <ToastButton
                toast="Export du registre lancé"
                toastDescription={`${risques.length} risques exportés au format Excel et PDF scellé.`}
                className="flex h-9 items-center gap-space-xs rounded-lg border border-outline-variant/80 bg-surface px-space-md font-label-md text-label-md text-on-surface shadow-xs transition-colors hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-icon-md text-secondary">file_download</span>
                <span>Exporter le registre (Excel / PDF)</span>
              </ToastButton>
              <ToastButton
                toast="Nouveau risque"
                toastDescription="Le formulaire d'identification d'un risque sera bientôt disponible."
                toastTone="info"
                className="flex h-9 items-center gap-space-xs rounded-lg bg-primary-container px-space-md font-label-md text-label-md font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary"
              >
                <span className="material-symbols-outlined text-icon-md">add</span>
                <span>Nouveau risque</span>
              </ToastButton>
            </div>
          </div>
        </div>
        <OngletsRegistre onglets={referentiels.onglets} actif="registre" />
        <div className="space-y-space-xl px-gutter-desktop py-space-xl">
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
        </div>
      </div>
    </main>
  );
}
