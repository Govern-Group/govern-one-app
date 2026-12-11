import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { modeApi } from "@/lib/server/backend";
import { ModuleAudit } from "@/features/audits/cadre-audit";
import { RecommandationsAuditApi } from "@/features/audits/vue-recommandations-audit";
import { getOngletsAudit, getSuiviRecommandations } from "@/lib/api/audits";
import { AccesAuditeurs } from "@/features/audits/acces-auditeurs";
import { KanbanRecommandations } from "@/features/audits/kanban-recommandations";
import { OngletsAudit } from "@/features/audits/onglets-audit";
import { EnTeteRecommandations, KpisRecommandations, PiedRecommandations } from "@/features/audits/recommandations";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Audits · recommandations") };
}

export default async function Page({ searchParams }: PageProps<"/[lang]/audits/recommandations">) {
  if (modeApi())
    return (
      <PageMain>
        <ModuleAudit actif="/audits/recommandations" recherche={searchParams} rendu={(d) => <RecommandationsAuditApi donnees={d} />} />
      </PageMain>
    );
  const [suivi, onglets] = await Promise.all([getSuiviRecommandations(), getOngletsAudit()]);
  return (
    <PageMain>
      <PageBody>
        <EnTeteRecommandations />
        <OngletsAudit onglets={onglets} actif="recommandations" />
        <KpisRecommandations kpis={suivi.kpis} />
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-space-xl items-start">
          <KanbanRecommandations colonnes={suivi.colonnes} recommandations={suivi.recommandations} missionsActives={suivi.kpis.missionsActives} />
          <AccesAuditeurs acces={suivi.acces} auditeurs={suivi.auditeurs} journal={suivi.journal} />
        </div>
        <PiedRecommandations pied={suivi.pied} />
      </PageBody>
    </PageMain>
  );
}
