import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { getOngletsAudit, getSuiviRecommandations } from "@/lib/api/audits";
import { AccesAuditeurs } from "@/features/audits/acces-auditeurs";
import { KanbanRecommandations } from "@/features/audits/kanban-recommandations";
import { OngletsAudit } from "@/features/audits/onglets-audit";
import { EnTeteRecommandations, KpisRecommandations, PiedRecommandations } from "@/features/audits/recommandations";

export const metadata: Metadata = { title: "Audits — recommandations" };

export default async function Page() {
  const [suivi, onglets] = await Promise.all([getSuiviRecommandations(), getOngletsAudit()]);
  return (
    <PageMain>
      <PageBody>
        <EnTeteRecommandations />
        <OngletsAudit onglets={onglets} actif="recommandations" variante="recommandations" />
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
