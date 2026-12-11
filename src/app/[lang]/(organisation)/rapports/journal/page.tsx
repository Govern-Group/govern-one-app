import type { Metadata } from "next";
import { PageMain } from "@/components/layout/page";
import { NonBranche } from "@/features/commun/elements-suivi";
import { ModuleRapports, ONGLETS_RAPPORTS } from "@/features/rapports/module-rapports";
import { JournalExports } from "@/features/rapports/onglets-rapports";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Rapports · Journal des exports") };
}

export default function Page() {
  return (
    <PageMain>
      <ModuleRapports actif={ONGLETS_RAPPORTS.journal}>
        {(d) =>
          d.demo ? (
            <JournalExports lignes={d.demo.journal} />
          ) : (
            <NonBranche icone="receipt_long" titre="Journal des exports" texte="Chaque export, envoi ou tentative refusée, avec sa date, son auteur et sa classification, s’affichera ici." />
          )
        }
      </ModuleRapports>
    </PageMain>
  );
}
