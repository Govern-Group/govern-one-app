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
import { DeclarerIncident, RegistreIncidents, SEUIL_GRAPHIQUES } from "@/features/risques/incidents/registre-incidents";
import { AnalysePertes } from "@/features/risques/incidents/synthese";
import { BOUTON_PRINCIPAL, BOUTON_SECONDAIRE, EnTeteVue, PiedTracabilite } from "@/features/risques/vue-commune";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Risques · incidents et pertes") };
}

/** Base des incidents lue dans l'API (`GET /incidents`) ou les maquettes, derrière Suspense. */
async function Registre() {
  const [registre, referentiels] = await Promise.all([getRegistreIncidents(), modeApi() ? getReferentielsReels() : getReferentielsRisques()]);
  return (
    <>
      <RegistreIncidents
        incidents={registre.incidents}
        categories={registre.categories}
        entites={referentiels.entites}
        synthese={registre.synthese}
        graphiques={registre.incidents.length >= SEUIL_GRAPHIQUES ? <AnalysePertes registre={registre} /> : undefined}
      />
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
  const choix = await getChoixIncident();
  return (
    <>
      <DeclarerIncidentApi choix={choix} className={BOUTON_SECONDAIRE} depuisAvis />
      <DeclarerIncidentApi choix={choix} className={BOUTON_PRINCIPAL} />
    </>
  );
}

async function Attente() {
  const t = await getT();
  return (
    <div aria-busy="true" aria-label={t("Chargement des incidents")} className="flex flex-col gap-space-xl">
      <div className="h-28 animate-pulse rounded-xl bg-surface-container" />
      <div className="h-96 animate-pulse rounded-xl bg-surface-container" />
    </div>
  );
}

export default async function Page() {
  const tr = await getT();
  const t = await getT();
  const referentiels = await getReferentielsRisques();
  return (
    <PageMain>
      <EnTeteVue
        courant={t("Incidents et pertes")}
        titre={t("Incidents et pertes")}
        description={t("Déclarer, qualifier et suivre les incidents jusqu’à leur clôture, avec les pertes qu’ils ont causées.")}
        actions={
          <>
            <ToastButton
              toast={tr("Export de la base incidents")}
              toastDescription={tr("L’export de la base des incidents (Excel) sera bientôt disponible.")}
              toastTone="info"
              className={BOUTON_SECONDAIRE}
            >
              <span className="material-symbols-outlined text-icon-md text-secondary">file_download</span>
              <span>{tr("Exporter")}</span>
            </ToastButton>
            <Suspense>
              <BoutonDeclarer />
            </Suspense>
          </>
        }
      />
      <PageBody className="gap-space-lg lg:px-space-3xl">
        <OngletsRegistre onglets={referentiels.onglets} actif="incidents" />
        <Suspense fallback={<Attente />}>
          <Registre />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}
