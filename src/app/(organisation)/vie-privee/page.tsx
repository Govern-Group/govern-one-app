import type { Metadata } from "next";
import { getViePrivee } from "@/lib/api/vie-privee";
import { EspaceViePrivee } from "@/features/vie-privee/espace-vie-privee";
import { CertificationDpo, EnTeteViePrivee, IncidentViolation, KpisRegistreDpo } from "@/features/vie-privee/sections";

export const metadata: Metadata = { title: "Vie privée" };

export default async function Page() {
  const donnees = await getViePrivee();
  return (
    <main className="relative min-h-screen w-full bg-surface px-space-lg pt-16">
      <div className="flex w-full flex-col pb-space-4xl">
        <EnTeteViePrivee />
        <KpisRegistreDpo kpis={donnees.kpis} />
        <EspaceViePrivee donnees={donnees} incident={<IncidentViolation violation={donnees.violation} />} />
        <CertificationDpo certification={donnees.certification} />
      </div>
    </main>
  );
}
