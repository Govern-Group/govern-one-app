import { connection } from "next/server";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { getPlanConformiteReel } from "@/lib/api/plan-conformite-reel";
import { getLangue, getT } from "@/i18n/serveur";
import { type OngletPlan, VuePlanConformite } from "./vue-plan-conformite";

type Recherche = Promise<Record<string, string | string[] | undefined>>;
const valeur = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** Date du jour, lue à la requête (hors prérendu), dans la langue de l’interface. */
async function dateDuJour() {
  await connection();
  const langue = await getLangue();
  return new Intl.DateTimeFormat(langue === "en" ? "en-GB" : "fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
}

/** API réelle : une lecture pour l’onglet demandé, entité et référentiel repris de l’adresse. */
async function Contenu({ onglet, recherche }: { onglet: OngletPlan; recherche: Recherche }) {
  const t = await getT();
  const [lecture, date, params] = await Promise.all([getPlanConformiteReel(), dateDuJour(), recherche]);
  if (!lecture.ok)
    return (
      <div className="rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
        <h1 className="text-headline-lg font-semibold text-primary">{t("Plan de conformité")}</h1>
        <p role="alert" className="mt-space-sm text-body-md text-on-surface-variant">
          {t(lecture.message)}
        </p>
      </div>
    );
  return (
    <VuePlanConformite
      donnees={lecture.donnees}
      date={date}
      onglet={onglet}
      entiteInitiale={valeur(params.entite)}
      referentielInitial={valeur(params.referentiel)}
      statutInitial={valeur(params.statut)}
    />
  );
}

/** Gabarit commun aux trois onglets du Plan de conformité (mode API). */
export async function PagePlanConformite({ onglet, recherche }: { onglet: OngletPlan; recherche: Recherche }) {
  const t = await getT();
  return (
    <PageMain className="bg-canvas-vert">
      <PageBody className="lg:px-space-3xl">
        <div className="flex w-full flex-col gap-space-xl">
          <Suspense fallback={<div aria-busy="true" aria-label={t("Chargement du plan de conformité")} className="h-96 animate-pulse rounded-xl bg-surface-container" />}>
            <Contenu onglet={onglet} recherche={recherche} />
          </Suspense>
        </div>
      </PageBody>
    </PageMain>
  );
}
