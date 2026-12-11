import type { Metadata } from "next";
import { PageMain } from "@/components/layout/page";
import { ModuleRapports, ONGLETS_RAPPORTS } from "@/features/rapports/module-rapports";
import { EnvoisPlanifies } from "@/features/rapports/onglets-rapports";
import { PlanificationsApi } from "@/features/rapports/rapports-api";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Rapports · Envois planifiés") };
}

export default function Page() {
  return (
    <PageMain>
      <ModuleRapports actif={ONGLETS_RAPPORTS.envois}>
        {(d) =>
          d.reel ? (
            <div className="flex max-w-4xl flex-col gap-space-md">
              <PlanificationsApi donnees={d.reel} />
            </div>
          ) : (
            <EnvoisPlanifies envois={d.demo.envois} />
          )
        }
      </ModuleRapports>
    </PageMain>
  );
}
