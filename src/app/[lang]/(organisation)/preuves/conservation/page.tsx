import type { Metadata } from "next";
import { PageMain } from "@/components/layout/page";
import { NonBranche } from "@/features/commun/elements-suivi";
import { ModulePreuves, ONGLETS_PREUVES } from "@/features/preuves/module-preuves";
import { ConservationGels } from "@/features/preuves/onglets-preuves";
import { Gels } from "@/features/preuves/preuves-api";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Preuves & documents · Conservation & gels") };
}

export default function Page() {
  return (
    <PageMain>
      <ModulePreuves actif={ONGLETS_PREUVES.conservation}>
        {(d) =>
          d.ged ? (
            <ConservationGels donnees={d.ged} />
          ) : d.reel.gelsLisibles ? (
            <Gels gels={d.reel.gels} />
          ) : (
            <NonBranche icone="ac_unit" titre="Conservation & gels" texte="Le registre des gels de conservation est réservé aux personnes qui gèrent les preuves." />
          )
        }
      </ModulePreuves>
    </PageMain>
  );
}
