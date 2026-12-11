import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { modeApi } from "@/lib/server/backend";
import { Vide } from "@/features/commun/blocs-module";
import { ModuleRelations } from "@/features/relations/cadre-relations";
import { RupturesApi } from "@/features/relations/vue-ruptures";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Carte des relations · chaînes rompues") };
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
      <ModuleRelations actif="/relations/ruptures" rendu={(d) => <RupturesApi donnees={d} />} />
    </PageMain>
  );
}
