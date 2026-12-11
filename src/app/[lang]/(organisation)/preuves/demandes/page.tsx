import type { Metadata } from "next";
import { PageMain } from "@/components/layout/page";
import { NonBranche } from "@/features/commun/elements-suivi";
import { ModulePreuves, ONGLETS_PREUVES } from "@/features/preuves/module-preuves";
import { DemandesPreuve } from "@/features/preuves/onglets-preuves";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Preuves & documents · Demandes de preuve") };
}

export default function Page() {
  return (
    <PageMain>
      <ModulePreuves actif={ONGLETS_PREUVES.demandes}>
        {(d) =>
          d.ged ? (
            <DemandesPreuve demandes={d.ged.demandes} />
          ) : (
            <NonBranche icone="forward_to_inbox" titre="Demandes de preuve" texte="Les demandes adressées à vos collègues et à vos tiers, et les pièces reçues par lien sécurisé, s’afficheront ici." />
          )
        }
      </ModulePreuves>
    </PageMain>
  );
}
