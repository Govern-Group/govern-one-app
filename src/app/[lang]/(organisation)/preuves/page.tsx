import type { Metadata } from "next";
import { PageMain } from "@/components/layout/page";
import { EspacePreuves } from "@/features/preuves/espace-preuves";
import { ModulePreuves, ONGLETS_PREUVES } from "@/features/preuves/module-preuves";
import { IndicateursPreuves } from "@/features/preuves/onglets-preuves";
import { CoffrePreuvesApi } from "@/features/preuves/preuves-api";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Preuves & documents") };
}

export default function Page() {
  return (
    <PageMain>
      <ModulePreuves actif={ONGLETS_PREUVES.coffre}>
        {(d) =>
          d.reel ? (
            <>
              <IndicateursPreuves kpis={d.reel.kpis} />
              <CoffrePreuvesApi donnees={d.reel} />
            </>
          ) : (
            <EspacePreuves donnees={d.demo} kpis={<IndicateursPreuves kpis={d.demo.kpis} />} />
          )
        }
      </ModulePreuves>
    </PageMain>
  );
}
