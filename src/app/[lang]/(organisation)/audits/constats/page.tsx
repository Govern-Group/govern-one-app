import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageMain } from "@/components/layout/page";
import { modeApi } from "@/lib/server/backend";
import { ModuleAudit } from "@/features/audits/cadre-audit";
import { ConstatsApi } from "@/features/audits/vue-constats";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Audits · constats") };
}

export default async function Page({ searchParams }: PageProps<"/[lang]/audits/constats">) {
  // Les données fictives n’ont que la mission et les recommandations.
  if (!modeApi()) redirect("/audits/missions");
  return (
    <PageMain>
      <ModuleAudit actif="/audits/constats" recherche={searchParams} rendu={(d) => <ConstatsApi donnees={d} />} />
    </PageMain>
  );
}
