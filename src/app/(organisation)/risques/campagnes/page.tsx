import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { ToastButton } from "@/components/ui";
import { getReferentielsRisques } from "@/lib/api/risques";
import { getCampagneEnCours } from "@/lib/api/risques-campagnes";
import { FileValidation } from "@/features/risques/campagnes/file-validation";
import { AvancementCampagne, KpisCampagne, PhasesCampagne } from "@/features/risques/campagnes/synthese";
import { OngletsRegistre } from "@/features/risques/commun";
import { BOUTON_PRINCIPAL, BOUTON_SECONDAIRE, EnTeteVue, PiedTracabilite } from "@/features/risques/vue-commune";

export const metadata: Metadata = { title: "Risques — campagnes de revue" };

export default async function Page() {
  const [donnees, referentiels] = await Promise.all([getCampagneEnCours(), getReferentielsRisques()]);
  return (
    <PageMain>
      <EnTeteVue
        courant="Campagnes de revue"
        titre="Campagnes de Revue Périodique du Registre"
        description="Revue trimestrielle des cotations par les propriétaires de risques (1re ligne), challenge et validation par la Direction des Risques (2nde ligne), puis présentation au Comité des Risques et au Conseil d'Administration."
        actions={
          <>
            <ToastButton
              toast="Relance envoyée"
              toastDescription={`Les propriétaires des ${donnees.synthese.soumises} revues en attente ont été relancés par courriel.`}
              toastTone="info"
              className={BOUTON_SECONDAIRE}
            >
              <span className="material-symbols-outlined text-icon-md text-secondary">notifications_active</span>
              <span>Relancer les propriétaires</span>
            </ToastButton>
            <ToastButton toast="Préparation de la campagne T2 2025" toastDescription="Le paramétrage de la prochaine campagne sera disponible après la clôture du 31/03/2025." toastTone="info" className={BOUTON_PRINCIPAL}>
              <span className="material-symbols-outlined text-icon-md">event</span>
              <span>Planifier T2 2025</span>
            </ToastButton>
          </>
        }
      />
      <PageBody>
        <OngletsRegistre onglets={referentiels.onglets} actif="campagnes" />
        <KpisCampagne donnees={donnees} />
        <PhasesCampagne donnees={donnees} />
        <AvancementCampagne donnees={donnees} />
        <FileValidation revues={donnees.revues} proprietaires={referentiels.proprietaires} />
        <PiedTracabilite
          gauche="Méthodologie de cotation validée par le Comité des Risques du 10/01/2025 • Circulaire BCEAO n°04-2021, revue au moins annuelle de la cartographie"
          droite="Chaque décision est horodatée dans la piste d'audit"
        />
      </PageBody>
    </PageMain>
  );
}
