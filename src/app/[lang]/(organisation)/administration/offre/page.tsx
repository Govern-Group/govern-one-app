import type { Metadata } from "next";
import { Suspense } from "react";
import { ReglagesContratOrganisation } from "@/features/administration/reglages-organisation";
import { ToastButton } from "@/components/ui";
import { getOffreFactures } from "@/lib/api/administration-offre";
import { getOffreReelle } from "@/lib/api/offre-reelle";
import { modeApi } from "@/lib/server/backend";
import { ConsommationApi, EditionModules, FacturationApi } from "@/features/administration/offre/offre-api";
import { BOUTON_EN_TETE, BOUTON_EN_TETE_PRINCIPAL } from "@/features/administration/en-tete";
import { OngletsAdministration } from "@/features/administration/onglets";
import { ComparaisonOffres } from "@/features/administration/offre/comparaison-offres";
import { ConsommationCarte } from "@/features/administration/offre/consommation";
import { Facturation } from "@/features/administration/offre/facturation";
import { HistoriqueFactures } from "@/features/administration/offre/historique-factures";
import { ModulesCarte, PacksCarte } from "@/features/administration/offre/modules-packs";
import { OffreSouscriteCarte } from "@/features/administration/offre/offre-souscrite";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Administration · offre & factures") };
}

/** Maquette : offre, consommation, factures et moyens de paiement de démonstration. */
async function PageMaquette() {
  const tr = await getT();
  const donnees = await getOffreFactures();
  const { offre } = donnees;
  return (
    <>
      <OngletsAdministration
        actif="offre"

        actions={
          <>
            <ToastButton
              toast={tr("Téléchargement du contrat")}
              toastDescription={tr("Contrat {referenceContrat} et ses avenants (PDF signé eIDAS).", { referenceContrat: offre.referenceContrat })}
              className={BOUTON_EN_TETE}
            >
              <span className="material-symbols-outlined text-icon-md text-on-surface-variant">description</span>
              <span>{tr("Télécharger le contrat (PDF)")}</span>
            </ToastButton>
            <ToastButton
              toast={tr("Demande transmise à votre gestionnaire de compte")}
              toastDescription={tr("{nom} vous recontacte sous 24 h ouvrées.", { nom: offre.interlocuteur.nom })}
              className={BOUTON_EN_TETE_PRINCIPAL}
            >
              <span className="material-symbols-outlined text-icon-md">support_agent</span>
              <span>{tr("Contacter mon gestionnaire de compte")}</span>
            </ToastButton>
          </>
        }
      />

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
    </>
  );
}

/** API réelle : Édition, modules inclus et consommation ; contrat et factures hors API. */
async function OffreApi() {
  const offre = await getOffreReelle();
  return (
    <>
      <OngletsAdministration actif="offre" />
      <EditionModules offre={offre} />
      <ConsommationApi offre={offre} />
      <FacturationApi />
    </>
  );
}

export default async function Page() {
  const tr = await getT();
  if (!modeApi()) return <PageMaquette />;
  return (
    <>
      <Suspense fallback={<div aria-busy="true" aria-label={tr("Chargement de l’offre")} className="h-96 animate-pulse rounded-xl bg-surface-container" />}>
        <OffreApi />
      </Suspense>
      <Suspense fallback={null}>
        <ReglagesContratOrganisation />
      </Suspense>
    </>
  );
}
