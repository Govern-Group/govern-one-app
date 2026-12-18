import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { modeApi } from "@/lib/server/backend";
import { getPlanConformite } from "@/lib/api/plan-conformite";
import { AlerteVersion } from "@/features/plan-conformite/alerte-version";
import { PlanInteractif } from "@/features/plan-conformite/plan-interactif";
import { PagePlanConformite } from "@/features/plan-conformite/page-plan";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Plan de conformité") };
}

export default async function Page({ searchParams }: PageProps<"/[lang]/plan-conformite">) {
  if (modeApi()) return <PagePlanConformite onglet="programme" recherche={searchParams} />;
  const plan = await getPlanConformite();
  return (
    <PageMain>
      <PageBody className="text-on-surface">
        <AlerteVersion alerte={plan.alerte} />
        <PlanInteractif plan={plan} />
      </PageBody>
    </PageMain>
  );
}
