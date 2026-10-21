import type { Metadata } from "next";
import { getProgrammeCommissions } from "@/lib/api/partenaire";
import {
  CertificationRetributions,
  EnTeteCommissions,
  KpisCommissions,
  PaliersRetribution,
  RapprochementBancaire,
} from "@/features/partenaire/commissions-sections";
import { ReleveCommissions } from "@/features/partenaire/releve-commissions";

export const metadata: Metadata = { title: "Partenaire — commissions" };

export default async function Page() {
  const programme = await getProgrammeCommissions();
  return (
    <main className="min-h-screen w-full bg-surface pt-16">
      <div className="flex w-full flex-col">
        <div className="mx-auto flex w-full max-w-content flex-col gap-space-2xl px-space-2xl py-space-xl">
          <EnTeteCommissions programme={programme} />
          <KpisCommissions programme={programme} />
          <ReleveCommissions
            periodes={programme.periodes}
            releves={programme.releves}
            commissions={programme.commissions}
            certification={<CertificationRetributions />}
            aside={
              <>
                <PaliersRetribution programme={programme} />
                <RapprochementBancaire programme={programme} />
              </>
            }
          />
        </div>
      </div>
    </main>
  );
}
