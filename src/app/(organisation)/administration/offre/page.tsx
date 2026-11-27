import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { ToastButton } from "@/components/ui";
import { getOffreFactures } from "@/lib/api/administration-offre";
import { getOffreReelle } from "@/lib/api/offre-reelle";
import { modeApi } from "@/lib/server/backend";
import { ConsommationApi, EditionModules, FacturationApi } from "@/features/administration/offre/offre-api";
import { BOUTON_EN_TETE, BOUTON_EN_TETE_PRINCIPAL, EnTeteAdministration } from "@/features/administration/en-tete";
import { OngletsAdministration } from "@/features/administration/onglets";
import { ComparaisonOffres } from "@/features/administration/offre/comparaison-offres";
import { ConsommationCarte } from "@/features/administration/offre/consommation";
import { Facturation } from "@/features/administration/offre/facturation";
import { HistoriqueFactures } from "@/features/administration/offre/historique-factures";
import { ModulesCarte, PacksCarte } from "@/features/administration/offre/modules-packs";
import { OffreSouscriteCarte } from "@/features/administration/offre/offre-souscrite";

export const metadata: Metadata = { title: "Administration — offre & factures" };

/** Maquette : offre, consommation, factures et moyens de paiement de démonstration. */
async function PageMaquette() {
  const donnees = await getOffreFactures();
  const { offre } = donnees;
  return (
    <PageMain>
      <PageBody>
        <EnTeteAdministration
          actions={
            <>
              <ToastButton toast="Téléchargement du contrat" toastDescription={`Contrat ${offre.referenceContrat} et ses avenants (PDF signé eIDAS).`} className={BOUTON_EN_TETE}>
                <span className="material-symbols-outlined text-icon-md text-on-surface-variant">description</span>
                <span>Télécharger le contrat (PDF)</span>
              </ToastButton>
              <ToastButton
                toast="Demande transmise à votre gestionnaire de compte"
                toastDescription={`${offre.interlocuteur.nom} vous recontacte sous 24 h ouvrées.`}
                className={BOUTON_EN_TETE_PRINCIPAL}
              >
                <span className="material-symbols-outlined text-icon-md">support_agent</span>
                <span>Contacter mon gestionnaire de compte</span>
              </ToastButton>
            </>
          }
        />
        <OngletsAdministration actif="offre" pastille={offre.niveau} />

        <div className="grid grid-cols-1 items-stretch gap-space-xl xl:grid-cols-3">
          <OffreSouscriteCarte offre={offre} />
          <ConsommationCarte consommation={donnees.consommation} dateReleve={offre.dateReleve} />
        </div>

        <div className="grid grid-cols-1 items-start gap-space-xl xl:grid-cols-2">
          <ModulesCarte modules={donnees.modules} />
          <PacksCarte packs={donnees.packs} />
        </div>

        <ComparaisonOffres catalogue={donnees.catalogue} />

        <HistoriqueFactures factures={donnees.factures} pariteEur={offre.pariteEur} tauxTva={offre.tauxTva} />

        <Facturation moyens={donnees.moyensPaiement} coordonnees={donnees.coordonnees} />
      </PageBody>
    </PageMain>
  );
}

/** API réelle : Édition, modules inclus et consommation ; contrat et factures hors API. */
async function OffreApi() {
  const offre = await getOffreReelle();
  return (
    <>
      <OngletsAdministration actif="offre" pastille={`Édition ${offre.edition}`} />
      <div className="grid grid-cols-1 items-start gap-space-xl xl:grid-cols-12">
        <div className="xl:col-span-7">
          <EditionModules offre={offre} />
        </div>
        <div className="flex flex-col gap-space-xl xl:col-span-5">
          <ConsommationApi offre={offre} />
          <FacturationApi />
        </div>
      </div>
    </>
  );
}

export default function Page() {
  if (!modeApi()) return <PageMaquette />;
  return (
    <PageMain>
      <PageBody>
        <EnTeteAdministration actions={null} />
        <Suspense fallback={<div aria-busy="true" aria-label="Chargement de l’offre" className="h-96 animate-pulse rounded-xl bg-surface-container" />}>
          <OffreApi />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}
