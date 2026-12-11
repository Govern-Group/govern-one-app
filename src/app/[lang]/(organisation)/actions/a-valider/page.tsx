import type { Metadata } from "next";
import { PageMain } from "@/components/layout/page";
import { FileActions } from "@/features/actions/file-actions";
import { IndicateursActions, ModuleActions, ONGLETS_ACTIONS } from "@/features/actions/module-actions";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Mes actions · À valider") };
}

export default function Page() {
  return (
    <PageMain>
      <ModuleActions actif={ONGLETS_ACTIONS.aValider}>
        {(d) => (
          <>
            <IndicateursActions donnees={d} />
            <FileActions donnees={d} onglet="a-valider" />
          </>
        )}
      </ModuleActions>
    </PageMain>
  );
}
