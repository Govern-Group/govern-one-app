import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageMain } from "@/components/layout/page";
import { modeApi } from "@/lib/server/backend";
import { ModuleAudit } from "@/features/audits/cadre-audit";
import { ActionsProgramme, ProgrammeApi } from "@/features/audits/vue-programme";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Audits · programme annuel") };
}

export default async function Page({ searchParams }: PageProps<"/[lang]/audits/programme">) {
  // Les données fictives n’ont que la mission et les recommandations.
  if (!modeApi()) redirect("/audits/missions");
  return (
    <PageMain>
      <ModuleAudit actif="/audits/programme" recherche={searchParams} rendu={(d) => <ProgrammeApi donnees={d} />} actions={(d) => <ActionsProgramme donnees={d} />} />
    </PageMain>
  );
}
