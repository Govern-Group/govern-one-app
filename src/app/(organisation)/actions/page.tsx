import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { getMesActions } from "@/lib/api/actions";
import { EnTeteMesActions, KpisMesActionsSection } from "@/features/actions/en-tete";
import { FileActions } from "@/features/actions/file-actions";

export const metadata: Metadata = { title: "Mes actions" };

export default async function Page() {
  const donnees = await getMesActions();
  return (
    <PageMain>
      <PageBody>
        <EnTeteMesActions />
        <KpisMesActionsSection kpis={donnees.kpis} />
        <FileActions donnees={donnees} />
      </PageBody>
    </PageMain>
  );
}
