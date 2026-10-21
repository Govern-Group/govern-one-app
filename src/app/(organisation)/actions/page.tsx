import type { Metadata } from "next";
import { getMesActions } from "@/lib/api/actions";
import { EnTeteMesActions, KpisMesActionsSection } from "@/features/actions/en-tete";
import { FileActions } from "@/features/actions/file-actions";

export const metadata: Metadata = { title: "Mes actions" };

export default async function Page() {
  const donnees = await getMesActions();
  return (
    <main className="w-full pt-16 bg-surface px-space-xl py-space-xl flex-1 max-w-content-sm mx-auto">
      <div className="flex flex-col w-full">
        <EnTeteMesActions />
        <KpisMesActionsSection kpis={donnees.kpis} />
        <FileActions donnees={donnees} />
      </div>
    </main>
  );
}
