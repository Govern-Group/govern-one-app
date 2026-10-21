import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMissionAudit, getOngletsAudit } from "@/lib/api/audits";
import { getUtilisateur } from "@/lib/api/organisation";
import { TableauConstats } from "@/features/audits/constats";
import { EnTeteMission, ProgrammeTravail, RegistreMission, SyntheseMission } from "@/features/audits/mission";
import { OngletsAudit } from "@/features/audits/onglets-audit";

export const metadata: Metadata = { title: "Audits — mission et constats" };

export default async function Page() {
  const [mission, onglets] = await Promise.all([getMissionAudit("AUD-2025-03"), getOngletsAudit()]);
  if (!mission) notFound();
  const chef = await getUtilisateur(mission.equipe.chefId);
  return (
    <main className="w-full pt-16 bg-surface px-space-xl py-space-xl flex-1 max-w-content-sm mx-auto">
      <div className="flex flex-col w-full space-y-space-xl">
        <EnTeteMission mission={mission} />
        <OngletsAudit onglets={onglets} actif="missions" variante="mission" />
        <SyntheseMission mission={mission} chef={chef ? `${chef.prenom} ${chef.nom}` : ""} />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
          <ProgrammeTravail mission={mission} />
          <TableauConstats constats={mission.constats} />
        </div>
        <RegistreMission mission={mission} />
      </div>
    </main>
  );
}
