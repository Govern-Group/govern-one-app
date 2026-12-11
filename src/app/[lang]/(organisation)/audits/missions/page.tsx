import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { ModuleAudit } from "@/features/audits/cadre-audit";
import { ActionsMissions, MissionsApi } from "@/features/audits/vue-missions";
import { modeApi } from "@/lib/server/backend";
import { notFound } from "next/navigation";
import { getMissionAudit, getOngletsAudit } from "@/lib/api/audits";
import { getUtilisateur } from "@/lib/api/organisation";
import { TableauConstats } from "@/features/audits/constats";
import { EnTeteMission, ProgrammeTravail, RegistreMission, SyntheseMission } from "@/features/audits/mission";
import { OngletsAudit } from "@/features/audits/onglets-audit";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Audits · mission et constats") };
}

export default async function Page({ searchParams }: PageProps<"/[lang]/audits/missions">) {
  if (modeApi())
    return (
      <PageMain>
        <ModuleAudit actif="/audits/missions" recherche={searchParams} rendu={(d) => <MissionsApi donnees={d} />} actions={(d) => <ActionsMissions donnees={d} />} />
      </PageMain>
    );
  const [mission, onglets] = await Promise.all([getMissionAudit("AUD-2025-03"), getOngletsAudit()]);
  if (!mission) notFound();
  const chef = await getUtilisateur(mission.equipe.chefId);
  return (
    <PageMain>
      <PageBody>
        <EnTeteMission mission={mission} />
        <OngletsAudit onglets={onglets} actif="missions" />
        <SyntheseMission mission={mission} chef={chef ? `${chef.prenom} ${chef.nom}` : ""} />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
          <ProgrammeTravail mission={mission} />
          <TableauConstats constats={mission.constats} />
        </div>
        <RegistreMission mission={mission} />
      </PageBody>
    </PageMain>
  );
}
