import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { modeApi } from "@/lib/server/backend";
import { PagePlanConformite } from "@/features/plan-conformite/page-plan";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Plan de conformité · dérogations") };
}

export default async function Page({ searchParams }: PageProps<"/[lang]/plan-conformite/derogations">) {
  // Les données fictives tiennent sur une seule page.
  if (!modeApi()) redirect("/plan-conformite");
  return <PagePlanConformite onglet="derogations" recherche={searchParams} />;
}
