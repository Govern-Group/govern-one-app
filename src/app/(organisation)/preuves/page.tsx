import type { Metadata } from "next";
import { getBibliothequePreuves } from "@/lib/api/preuves";
import { EspacePreuves } from "@/features/preuves/espace-preuves";
import { KpisPreuves } from "@/features/preuves/kpis-preuves";

export const metadata: Metadata = { title: "Preuves & documents" };

export default async function Page() {
  const donnees = await getBibliothequePreuves();
  return (
    <main className="w-full pt-16 bg-surface px-space-xl py-space-xl flex-1 max-w-content-sm mx-auto">
      <EspacePreuves donnees={donnees} kpis={<KpisPreuves kpis={donnees.kpis} />} />
    </main>
  );
}
