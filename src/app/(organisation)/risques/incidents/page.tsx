import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { ToastButton } from "@/components/ui";
import { getReferentielsRisques } from "@/lib/api/risques";
import { getRegistreIncidents } from "@/lib/api/risques-incidents";
import { getChoixIncident } from "@/lib/api/risques-incidents-reels";
import { getReferentielsReels } from "@/lib/api/risques-reels";
import { modeApi } from "@/lib/server/backend";
import { OngletsRegistre } from "@/features/risques/commun";
import { DeclarerIncidentApi } from "@/features/risques/incidents/incident-api";
import { DeclarerIncident, RegistreIncidents } from "@/features/risques/incidents/registre-incidents";
import { AnalysePertes, KpisIncidents } from "@/features/risques/incidents/synthese";
import { BOUTON_PRINCIPAL, BOUTON_SECONDAIRE, EnTeteVue, PiedTracabilite } from "@/features/risques/vue-commune";

export const metadata: Metadata = { title: "Risques — incidents et pertes" };

/** Base des incidents lue dans l'API (`GET /incidents`) ou les maquettes, derrière Suspense. */
async function Registre() {
  const [registre, referentiels] = await Promise.all([getRegistreIncidents(), modeApi() ? getReferentielsReels() : getReferentielsRisques()]);
  return (
    <>
      <KpisIncidents synthese={registre.synthese} />
      <AnalysePertes registre={registre} />
      <RegistreIncidents incidents={registre.incidents} categories={registre.categories} entites={referentiels.entites} suivi={registre.suivi} />
      <PiedTracabilite
        gauche={
          modeApi()
            ? "Catégories de la taxonomie des risques • Gravité selon l’échelle de la méthode de l’entité • Incidents sensibles exclus de cette liste"
            : "Classification Bâle II (catégories de niveau 1) • Seuil de collecte : toute perte ou quasi-incident, sans minimum"
        }
        droite={modeApi() ? "Clôture validée par une personne distincte du qualificateur" : "Base rapprochée de la comptabilité au 28/02/2025"}
      />
    </>
  );
}

async function BoutonDeclarer() {
  if (!modeApi()) {
    const [registre, referentiels] = await Promise.all([getRegistreIncidents(), getReferentielsRisques()]);
    return <DeclarerIncident categories={registre.categories} entites={referentiels.entites} />;
  }
  return <DeclarerIncidentApi choix={await getChoixIncident()} className={BOUTON_PRINCIPAL} />;
}

function Attente() {
  return (
    <div aria-busy="true" aria-label="Chargement des incidents" className="flex flex-col gap-space-xl">
      <div className="h-28 animate-pulse rounded-xl bg-surface-container" />
      <div className="h-96 animate-pulse rounded-xl bg-surface-container" />
    </div>
  );
}

export default async function Page() {
  const referentiels = await getReferentielsRisques();
  return (
    <PageMain>
      <EnTeteVue
        courant="Incidents & Pertes"
        titre="Base Incidents & Pertes Opérationnelles"
        description="Collecte, qualification Bâle et suivi des pertes opérationnelles du Groupe, rapprochées du registre des risques et de l'enveloppe d'appétence fixée par le Conseil d'Administration."
        actions={
          <>
            <ToastButton toast="Export de la base incidents" toastDescription="L’export de la base des incidents (Excel) sera bientôt disponible." toastTone="info" className={BOUTON_SECONDAIRE}>
              <span className="material-symbols-outlined text-icon-md text-secondary">file_download</span>
              <span>Exporter la base</span>
            </ToastButton>
            <Suspense>
              <BoutonDeclarer />
            </Suspense>
          </>
        }
      />
      <PageBody>
        <OngletsRegistre onglets={referentiels.onglets} actif="incidents" />
        <Suspense fallback={<Attente />}>
          <Registre />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}
