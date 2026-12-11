import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { modeApi } from "@/lib/server/backend";
import { Vide } from "@/features/commun/blocs-module";
import { ModuleConsolidation } from "@/features/consolidation/cadre-consolidation";
import { ModelesApi, NouveauModele } from "@/features/consolidation/vue-modeles";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Consolidation de groupe") };
}

export default async function Page() {
  const t = await getT();
  if (!modeApi())
    return (
      <PageMain>
        <PageBody>
          <Vide>{t("Cet écran est disponible une fois l’application reliée à l’API Govern One.")}</Vide>
        </PageBody>
      </PageMain>
    );
  return (
    <PageMain>
      <ModuleConsolidation actif="/consolidation" rendu={(d) => <ModelesApi donnees={d} />} actions={(d) => <NouveauModele entites={d.entites} />} />
    </PageMain>
  );
}
