import type { Metadata } from "next";
import { PageMain } from "@/components/layout/page";
import { NonBranche } from "@/features/commun/elements-suivi";
import { ModulePreuves, ONGLETS_PREUVES } from "@/features/preuves/module-preuves";
import { DocumentsGed } from "@/features/preuves/onglets-preuves";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Preuves & documents · Documents") };
}

export default function Page() {
  return (
    <PageMain>
      <ModulePreuves actif={ONGLETS_PREUVES.documents}>
        {(d) =>
          d.ged ? (
            <DocumentsGed donnees={d.ged} />
          ) : (
            <NonBranche icone="folder_open" titre="Documents" texte="Politiques, procédures, contrats et modèles, avec leurs versions figées, leur verrou d’édition et leurs droits d’accès." />
          )
        }
      </ModulePreuves>
    </PageMain>
  );
}
