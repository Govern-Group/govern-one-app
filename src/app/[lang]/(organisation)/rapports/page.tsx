import type { Metadata } from "next";
import { PageMain } from "@/components/layout/page";
import { ModuleRapports, ONGLETS_RAPPORTS } from "@/features/rapports/module-rapports";
import { ModelesRapport } from "@/features/rapports/onglets-rapports";
import { ModelesApi } from "@/features/rapports/rapports-api";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Rapports") };
}

export default function Page() {
  return (
    <PageMain>
      <ModuleRapports actif={ONGLETS_RAPPORTS.modeles}>
        {(d) =>
          d.reel ? (
            <div className="flex max-w-4xl flex-col gap-space-md">
              <ModelesApi donnees={d.reel} />
            </div>
          ) : (
            <ModelesRapport modeles={d.apercu.modeles} derniers={d.demo.dernierParModele} />
          )
        }
      </ModuleRapports>
    </PageMain>
  );
}
