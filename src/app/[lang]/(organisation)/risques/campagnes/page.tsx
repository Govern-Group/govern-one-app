import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { ToastButton } from "@/components/ui";
import { getReferentielsRisques } from "@/lib/api/risques";
import { getCampagneEnCours } from "@/lib/api/risques-campagnes";
import { getCampagnesReelles } from "@/lib/api/risques-campagnes-reelles";
import { modeApi } from "@/lib/server/backend";
import { CampagnesApi, PreparerCampagne } from "@/features/risques/campagnes/campagnes-api";
import { FileValidation } from "@/features/risques/campagnes/file-validation";
import { AvancementCampagne, KpisCampagne, PhasesCampagne } from "@/features/risques/campagnes/synthese";
import { OngletsRegistre } from "@/features/risques/commun";
import { BOUTON_PRINCIPAL, BOUTON_SECONDAIRE, EnTeteVue, PiedTracabilite } from "@/features/risques/vue-commune";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Risques · campagnes de revue") };
}

const TITRE = "Campagnes de revue";

/** Maquette : campagne trimestrielle avec file de validation de la 2nde ligne. */
async function PageMaquette() {
  const tr = await getT();
  const t = await getT();
  const [donnees, referentiels] = await Promise.all([getCampagneEnCours(), getReferentielsRisques()]);
  return (
    <PageMain>
      <EnTeteVue
        courant={t("Campagnes de revue")}
        titre={TITRE}
        description={t(
          "Revue trimestrielle des cotations par les propriétaires de risques (1re ligne), challenge et validation par la Direction des Risques (2nde ligne), puis présentation au Comité des Risques et au Conseil d'Administration.",
        )}
        actions={
          <>
            <ToastButton
              toast={tr("Relance envoyée")}
              toastDescription={tr("Les propriétaires des {soumises} revues en attente ont été relancés par courriel.", { soumises: donnees.synthese.soumises })}
              toastTone="info"
              className={BOUTON_SECONDAIRE}
            >
              <span className="material-symbols-outlined text-icon-md text-secondary">notifications_active</span>
              <span>{tr("Relancer les propriétaires")}</span>
            </ToastButton>
            <ToastButton
              toast={tr("Préparation de la campagne T2 2025")}
              toastDescription={tr("Le paramétrage de la prochaine campagne sera disponible après la clôture du 31/03/2025.")}
              toastTone="info"
              className={BOUTON_PRINCIPAL}
            >
              <span className="material-symbols-outlined text-icon-md">event</span>
              <span>{tr("Planifier T2 2025")}</span>
            </ToastButton>
          </>
        }
      />
      <PageBody className="lg:px-space-3xl">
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

async function Campagnes() {
  return <CampagnesApi donnees={await getCampagnesReelles()} />;
}

async function BoutonPreparer() {
  return <PreparerCampagne donnees={await getCampagnesReelles()} className={BOUTON_PRINCIPAL} />;
}

/** API réelle : campagnes (`/risk-campaigns`), éléments de revue et reconfirmation par les propriétaires. */
async function PageApi() {
  const tr = await getT();
  const t = await getT();
  const referentiels = await getReferentielsRisques();
  return (
    <PageMain>
      <EnTeteVue
        courant={t("Campagnes de revue")}
        titre={TITRE}
        description={t("À date fixe, chaque propriétaire reconfirme ou recote ses risques ; la clôture fige un instantané de la cartographie.")}
        actions={
          <Suspense>
            <BoutonPreparer />
          </Suspense>
        }
      />
      <PageBody className="gap-space-lg lg:px-space-3xl">
        <OngletsRegistre onglets={referentiels.onglets} actif="campagnes" />
        <Suspense fallback={<div aria-busy="true" aria-label={tr("Chargement des campagnes")} className="h-64 animate-pulse rounded-xl bg-surface-container" />}>
          <Campagnes />
        </Suspense>
        <PiedTracabilite gauche="Campagne de 90 jours au plus • Éléments restants « non revus » à la clôture" droite="Lancement et clôture tracés dans la piste d’audit" />
      </PageBody>
    </PageMain>
  );
}

export default function Page() {
  return modeApi() ? <PageApi /> : <PageMaquette />;
}
