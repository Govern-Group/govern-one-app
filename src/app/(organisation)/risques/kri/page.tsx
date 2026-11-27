import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { ToastButton } from "@/components/ui";
import { getReferentielsRisques } from "@/lib/api/risques";
import { getTableauKri } from "@/lib/api/risques-kri";
import { getChoixNouveauKri } from "@/lib/api/risques-kri-reels";
import { getReferentielsReels } from "@/lib/api/risques-reels";
import { modeApi } from "@/lib/server/backend";
import { OngletsRegistre } from "@/features/risques/commun";
import { NouveauKri } from "@/features/risques/kri/nouveau-kri";
import { KpisKri, SyntheseKri } from "@/features/risques/kri/synthese";
import { TableauKri } from "@/features/risques/kri/tableau-kri";
import { BOUTON_PRINCIPAL, BOUTON_SECONDAIRE, EnTeteVue, PiedTracabilite } from "@/features/risques/vue-commune";

export const metadata: Metadata = { title: "Risques — indicateurs KRI" };

/** Indicateurs lus dans l'API (`/kris` et leurs mesures) ou les maquettes, derrière Suspense. */
async function Tableau() {
  const [tableau, referentiels] = await Promise.all([getTableauKri(), modeApi() ? getReferentielsReels() : getReferentielsRisques()]);
  return (
    <>
      <KpisKri synthese={tableau.synthese} />
      <SyntheseKri tableau={tableau} categories={referentiels.categories} />
      <TableauKri kris={tableau.kris} periodes={tableau.periodes} categories={referentiels.categories} responsables={tableau.responsables} />
      <PiedTracabilite
        gauche={
          modeApi()
            ? "Seuils versionnés, approuvés par une autre personne que leur auteur • Mesure non saisie à l’échéance + 3 jours : Non mesuré"
            : "Seuils validés par le Comité des Risques du 10/01/2025 • Conforme Circulaire BCEAO n°04-2021 & principes Bâle de saine gestion du risque opérationnel"
        }
        droite={modeApi() ? "Alertes Orange, Rouge et Non mesuré notifiées au propriétaire" : "Prochaine collecte consolidée : 24/03/2025"}
      />
    </>
  );
}

async function BoutonNouveau() {
  const choix = await getChoixNouveauKri();
  return <NouveauKri choix={choix} className={BOUTON_PRINCIPAL} />;
}

function Attente() {
  return (
    <div aria-busy="true" aria-label="Chargement des indicateurs" className="flex flex-col gap-space-xl">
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
        courant="Indicateurs KRI"
        titre="Indicateurs Clés de Risque (KRI) & Seuils de Tolérance"
        description="Surveillance continue des indicateurs avancés rattachés aux risques du registre, avec seuils de vigilance et limites de tolérance validés par le Comité des Risques (Circulaire BCEAO n°04-2021, Bâle III — risque opérationnel)."
        actions={
          <>
            <ToastButton toast="Export des mesures" toastDescription="L’export des indicateurs et de leurs mesures (Excel) sera bientôt disponible." toastTone="info" className={BOUTON_SECONDAIRE}>
              <span className="material-symbols-outlined text-icon-md text-secondary">file_download</span>
              <span>Exporter les mesures</span>
            </ToastButton>
            {modeApi() ? (
              <Suspense>
                <BoutonNouveau />
              </Suspense>
            ) : (
              <ToastButton toast="Nouvel indicateur" toastDescription="Le formulaire de création d'un KRI sera bientôt disponible." toastTone="info" className={BOUTON_PRINCIPAL}>
                <span className="material-symbols-outlined text-icon-md">add</span>
                <span>Nouvel indicateur</span>
              </ToastButton>
            )}
          </>
        }
      />
      <PageBody>
        <OngletsRegistre onglets={referentiels.onglets} actif="kri" />
        <Suspense fallback={<Attente />}>
          <Tableau />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}
