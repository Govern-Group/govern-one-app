import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { modeApi } from "@/lib/server/backend";
import { getReferentielsRisques } from "@/lib/api/risques";
import { getScenariosApi } from "@/lib/api/analyse-reelle";
import { Vide } from "@/features/commun/blocs-module";
import { ModuleIndisponible } from "@/features/commun/module-indisponible";
import { OngletsRegistre } from "@/features/risques/commun";
import { ScenariosDesactives, ScenariosRisqueApi } from "@/features/risques/scenarios/vue-scenarios-api";
import { EnTeteVue } from "@/features/risques/vue-commune";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Risques · scénarios") };
}

/** Scénarios lus dans l’API ; fonction désactivée ou droit manquant donnent un état explicite. */
async function Contenu() {
  const lecture = await getScenariosApi();
  if (lecture.ok) return <ScenariosRisqueApi donnees={lecture.donnees} />;
  if (lecture.desactive) return <ScenariosDesactives />;
  return <ModuleIndisponible module="Scénarios de risque" horsEdition={lecture.horsEdition} message={lecture.message} />;
}

export default async function Page() {
  const t = await getT();
  const referentiels = await getReferentielsRisques();
  return (
    <PageMain>
      <EnTeteVue courant={t("Scénarios")} titre={t("Scénarios de risque")} description={t("Chiffrer des événements redoutés plausibles : fourchettes d’impact, simulation et tests de résistance.")} actions={null} />
      <PageBody className="gap-space-lg lg:px-space-3xl">
        <OngletsRegistre onglets={referentiels.onglets} actif="scenarios" />
        {modeApi() ? (
          <Suspense fallback={<div aria-busy="true" aria-label={t("Chargement des scénarios")} className="h-96 animate-pulse rounded-2xl bg-surface-container" />}>
            <Contenu />
          </Suspense>
        ) : (
          <Vide>{t("Cet écran est disponible une fois l’application reliée à l’API Govern One.")}</Vide>
        )}
      </PageBody>
    </PageMain>
  );
}
