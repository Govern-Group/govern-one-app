import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { ToastButton } from "@/components/ui";
import { getReferentielsRisques } from "@/lib/api/risques";
import { getRegistreIncidents } from "@/lib/api/risques-incidents";
import { OngletsRegistre } from "@/features/risques/commun";
import { DeclarerIncident, RegistreIncidents } from "@/features/risques/incidents/registre-incidents";
import { AnalysePertes, KpisIncidents } from "@/features/risques/incidents/synthese";
import { BOUTON_SECONDAIRE, EnTeteVue, PiedTracabilite } from "@/features/risques/vue-commune";

export const metadata: Metadata = { title: "Risques — incidents et pertes" };

export default async function Page() {
  const [registre, referentiels] = await Promise.all([getRegistreIncidents(), getReferentielsRisques()]);
  return (
    <PageMain>
      <EnTeteVue
        courant="Incidents & Pertes"
        titre="Base Incidents & Pertes Opérationnelles"
        description="Collecte, qualification Bâle et suivi des pertes opérationnelles du Groupe, rapprochées du registre des risques et de l'enveloppe d'appétence fixée par le Conseil d'Administration."
        actions={
          <>
            <ToastButton
              toast="Export de la base incidents lancé"
              toastDescription={`${registre.synthese.total} incidents exportés au format de collecte des pertes (Excel).`}
              className={BOUTON_SECONDAIRE}
            >
              <span className="material-symbols-outlined text-icon-md text-secondary">file_download</span>
              <span>Exporter la base</span>
            </ToastButton>
            <DeclarerIncident categories={registre.categories} entites={referentiels.entites} />
          </>
        }
      />
      <PageBody>
        <OngletsRegistre onglets={referentiels.onglets} actif="incidents" />
        <KpisIncidents synthese={registre.synthese} />
        <AnalysePertes registre={registre} />
        <RegistreIncidents incidents={registre.incidents} categories={registre.categories} entites={referentiels.entites} />
        <PiedTracabilite
          gauche="Classification Bâle II (catégories de niveau 1) • Seuil de collecte : toute perte ou quasi-incident, sans minimum"
          droite="Base rapprochée de la comptabilité au 28/02/2025"
        />
      </PageBody>
    </PageMain>
  );
}
