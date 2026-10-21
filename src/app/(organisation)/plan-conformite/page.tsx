import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { getPlanConformite } from "@/lib/api/plan-conformite";
import { AlerteVersion } from "@/features/plan-conformite/alerte-version";
import { PlanInteractif } from "@/features/plan-conformite/plan-interactif";

export const metadata: Metadata = { title: "Plan de conformité" };

export default async function Page() {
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
