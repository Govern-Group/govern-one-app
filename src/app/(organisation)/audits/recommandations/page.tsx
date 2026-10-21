import type { Metadata } from "next";
import { getOngletsAudit, getSuiviRecommandations } from "@/lib/api/audits";
import { AccesAuditeurs } from "@/features/audits/acces-auditeurs";
import { KanbanRecommandations } from "@/features/audits/kanban-recommandations";
import { OngletsAudit } from "@/features/audits/onglets-audit";
import { EnTeteRecommandations, KpisRecommandations, PiedRecommandations } from "@/features/audits/recommandations";

export const metadata: Metadata = { title: "Audits — recommandations" };

export default async function Page() {
  const [suivi, onglets] = await Promise.all([getSuiviRecommandations(), getOngletsAudit()]);
  return (
    <main className="w-full pt-16 bg-surface px-space-xl py-space-xl flex-1 max-w-content-sm mx-auto">
      <div className="flex flex-col w-full space-y-space-xl">
        <EnTeteRecommandations />
        <OngletsAudit onglets={onglets} actif="recommandations" variante="recommandations" />
        <KpisRecommandations kpis={suivi.kpis} />
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-space-lg items-start">
          <KanbanRecommandations colonnes={suivi.colonnes} recommandations={suivi.recommandations} missionsActives={suivi.kpis.missionsActives} />
          <AccesAuditeurs acces={suivi.acces} auditeurs={suivi.auditeurs} journal={suivi.journal} />
        </div>
        <PiedRecommandations pied={suivi.pied} />
      </div>
    </main>
  );
}
