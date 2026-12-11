import type { Metadata } from "next";
import { PageMain } from "@/components/layout/page";
import { ApercuDemo, ModuleRapports, ONGLETS_RAPPORTS } from "@/features/rapports/module-rapports";
import { RapportsGeneres } from "@/features/rapports/onglets-rapports";
import { RapportsApi } from "@/features/rapports/rapports-api";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Rapports · Rapports générés") };
}

export default function Page() {
  return (
    <PageMain>
      <ModuleRapports actif={ONGLETS_RAPPORTS.generes}>
        {(d) =>
          d.reel ? (
            <div className="flex flex-col gap-space-md">
              <RapportsApi donnees={d.reel} />
            </div>
          ) : (
            <>
              <RapportsGeneres rapports={d.demo.generes} />
              <ApercuDemo apercu={d.apercu} />
            </>
          )
        }
      </ModuleRapports>
    </PageMain>
  );
}
