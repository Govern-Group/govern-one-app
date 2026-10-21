import type { Metadata } from "next";
import { getPlanConformite } from "@/lib/api/plan-conformite";
import { AlerteVersion } from "@/features/plan-conformite/alerte-version";
import { PlanInteractif } from "@/features/plan-conformite/plan-interactif";

export const metadata: Metadata = { title: "Plan de conformité" };

export default async function Page() {
  const plan = await getPlanConformite();
  return (
    <main className="min-h-screen w-full bg-background px-space-xl py-space-xl pt-16">
      <div className="flex w-full flex-col space-y-space-lg text-on-surface">
        <AlerteVersion alerte={plan.alerte} />
        <PlanInteractif plan={plan} />
      </div>
    </main>
  );
}
