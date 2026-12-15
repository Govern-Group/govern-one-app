import type { Metadata } from "next";
import { PageMain } from "@/components/layout/page";
import { ModuleRapports, ONGLETS_RAPPORTS, STATUTS_A_SIGNER } from "@/features/rapports/module-rapports";
import { RapportsASigner } from "@/features/rapports/onglets-rapports";
import { RapportsApi } from "@/features/rapports/rapports-api";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Rapports · À valider & signer") };
}

export default function Page() {
  return (
    <PageMain>
      <ModuleRapports actif={ONGLETS_RAPPORTS.signer}>
        {(d) =>
          d.reel ? (
            <div className="flex flex-col gap-space-md">
              <RapportsApi donnees={{ ...d.reel, rapports: d.reel.rapports.filter((r) => STATUTS_A_SIGNER.has(r.statut)) }} titre="À valider et signer" filtres={["tous", "validation", "a-figer"]} />
            </div>
          ) : (
            <RapportsASigner rapports={d.demo.aSigner} />
          )
        }
      </ModuleRapports>
    </PageMain>
  );
}
