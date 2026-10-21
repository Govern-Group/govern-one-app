import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { ToastButton } from "@/components/ui";
import { getReferentielsRisques } from "@/lib/api/risques";
import { getTableauKri } from "@/lib/api/risques-kri";
import { OngletsRegistre } from "@/features/risques/commun";
import { KpisKri, SyntheseKri } from "@/features/risques/kri/synthese";
import { TableauKri } from "@/features/risques/kri/tableau-kri";
import { BOUTON_PRINCIPAL, BOUTON_SECONDAIRE, EnTeteVue, PiedTracabilite } from "@/features/risques/vue-commune";

export const metadata: Metadata = { title: "Risques — indicateurs KRI" };

export default async function Page() {
  const [tableau, referentiels] = await Promise.all([getTableauKri(), getReferentielsRisques()]);
  return (
    <PageMain>
      <EnTeteVue
        courant="Indicateurs KRI"
        titre="Indicateurs Clés de Risque (KRI) & Seuils de Tolérance"
        description="Surveillance continue des indicateurs avancés rattachés aux risques du registre, avec seuils de vigilance et limites de tolérance validés par le Comité des Risques (Circulaire BCEAO n°04-2021, Bâle III — risque opérationnel)."
        actions={
          <>
            <ToastButton
              toast="Export des KRI lancé"
              toastDescription={`${tableau.synthese.total} indicateurs et leurs six dernières mesures exportés au format Excel.`}
              className={BOUTON_SECONDAIRE}
            >
              <span className="material-symbols-outlined text-icon-md text-secondary">file_download</span>
              <span>Exporter les mesures</span>
            </ToastButton>
            <ToastButton toast="Nouvel indicateur" toastDescription="Le formulaire de création d'un KRI sera bientôt disponible." toastTone="info" className={BOUTON_PRINCIPAL}>
              <span className="material-symbols-outlined text-icon-md">add</span>
              <span>Nouvel indicateur</span>
            </ToastButton>
          </>
        }
      />
      <PageBody>
        <OngletsRegistre onglets={referentiels.onglets} actif="kri" />
        <KpisKri synthese={tableau.synthese} />
        <SyntheseKri tableau={tableau} categories={referentiels.categories} />
        <TableauKri kris={tableau.kris} periodes={tableau.periodes} categories={referentiels.categories} />
        <PiedTracabilite
          gauche="Seuils validés par le Comité des Risques du 10/01/2025 • Conforme Circulaire BCEAO n°04-2021 & principes Bâle de saine gestion du risque opérationnel"
          droite="Prochaine collecte consolidée : 24/03/2025"
        />
      </PageBody>
    </PageMain>
  );
}
