import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { modeApi } from "@/lib/server/backend";
import { getPlanConformite } from "@/lib/api/plan-conformite";
import { getPlanConformiteReel } from "@/lib/api/plan-conformite-reel";
import { AlerteVersion } from "@/features/plan-conformite/alerte-version";
import { PlanInteractif } from "@/features/plan-conformite/plan-interactif";
import { VuePlanConformite } from "@/features/plan-conformite/vue-plan-conformite";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Plan de conformité") };
}

/** Date du jour, lue à la requête (hors prérendu). */
async function dateDuJour() {
  await connection();
  return new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
}

/** API réelle : entité évaluée, synthèse, référentiels, exigences avec fiche d’évaluation, dérogations. */
async function Contenu() {
  const t = await getT();
  const [lecture, date] = await Promise.all([getPlanConformiteReel(), dateDuJour()]);
  if (!lecture.ok)
    return (
      <div className="rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
        <h1 className="text-headline-lg font-semibold text-primary">{t("Plan de conformité")}</h1>
        <p role="alert" className="mt-space-sm text-body-md text-on-surface-variant">
          {t(lecture.message)}
        </p>
      </div>
    );
  return <VuePlanConformite donnees={lecture.donnees} date={date} />;
}

export default async function Page() {
  const t = await getT();
  if (modeApi())
    return (
      <PageMain className="bg-canvas-vert">
        <PageBody className="lg:px-space-3xl">
          <div className="flex w-full flex-col gap-space-xl">
            <Suspense fallback={<div aria-busy="true" aria-label={t("Chargement du plan de conformité")} className="h-96 animate-pulse rounded-xl bg-surface-container" />}>
              <Contenu />
            </Suspense>
          </div>
        </PageBody>
      </PageMain>
    );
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
