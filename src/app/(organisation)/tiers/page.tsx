import type { Metadata } from "next";
import { getRegistreTiers } from "@/lib/api/tiers";
import { RegistreTiersInteractif } from "@/features/tiers/registre-tiers";
import { CertificationRegistre, EnTeteTiers, KpisRegistreTiers, RappelReglementaire } from "@/features/tiers/sections";

export const metadata: Metadata = { title: "Tiers" };

export default async function Page() {
  const registre = await getRegistreTiers();
  const destinataire = registre.tiers.find((t) => t.id === registre.tiersSelectionne) ?? registre.tiers[0];
  return (
    <main className="relative min-h-screen w-full bg-surface px-space-lg pt-16">
      <div className="flex w-full flex-col pb-space-3xl">
        <EnTeteTiers destinataire={destinataire} />
        <KpisRegistreTiers kpis={registre.kpis} />
        <RegistreTiersInteractif registre={registre}>
          <RappelReglementaire rappel={registre.rappel} />
        </RegistreTiersInteractif>
        <CertificationRegistre certification={registre.certification} />
      </div>
    </main>
  );
}
