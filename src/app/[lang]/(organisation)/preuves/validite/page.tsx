import type { Metadata } from "next";
import { PageMain } from "@/components/layout/page";
import { ModulePreuves, ONGLETS_PREUVES, validiteReelle } from "@/features/preuves/module-preuves";
import { ValiditePreuves } from "@/features/preuves/onglets-preuves";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Preuves & documents · Validité & expirations") };
}

export default function Page() {
  return (
    <PageMain>
      <ModulePreuves actif={ONGLETS_PREUVES.validite}>
        {(d) => <ValiditePreuves lignes={d.reel ? validiteReelle(d.reel) : d.ged.validite} />}
      </ModulePreuves>
    </PageMain>
  );
}
