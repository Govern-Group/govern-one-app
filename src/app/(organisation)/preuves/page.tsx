import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { getBibliothequePreuves } from "@/lib/api/preuves";
import { EspacePreuves } from "@/features/preuves/espace-preuves";
import { KpisPreuves } from "@/features/preuves/kpis-preuves";

export const metadata: Metadata = { title: "Preuves & documents" };

export default async function Page() {
  const donnees = await getBibliothequePreuves();
  return (
    <PageMain>
      <PageBody>
        <EspacePreuves donnees={donnees} kpis={<KpisPreuves kpis={donnees.kpis} />} />
      </PageBody>
    </PageMain>
  );
}
