import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageMain } from "@/components/layout/page";
import { getDetailIncident } from "@/lib/api/risques-incidents";
import { modeApi } from "@/lib/server/backend";
import { PageIncident } from "@/features/risques/incidents/detail-incident";
import { getT } from "@/i18n/serveur";

const ONGLETS = ["ensemble", "actions", "pieces"];

export async function generateMetadata({ params }: PageProps<"/[lang]/risques/incidents/[id]">): Promise<Metadata> {
  const [{ id }, t] = await Promise.all([params, getT()]);
  return { title: t("Risques · incident {id}", { id: decodeURIComponent(id) }) };
}

/** Page d’un incident à onglets (lecture des paramètres d’URL derrière Suspense). */
async function Detail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ id }, recherche] = await Promise.all([params, searchParams]);
  if (modeApi()) await connection(); // données vivantes : rendu à la requête
  const detail = await getDetailIncident(decodeURIComponent(id));
  if (!detail) notFound();
  const demande = typeof recherche.onglet === "string" ? recherche.onglet : "";
  return <PageIncident {...detail} initial={ONGLETS.includes(demande) ? demande : "ensemble"} />;
}

export default function Page({ params, searchParams }: PageProps<"/[lang]/risques/incidents/[id]">) {
  return (
    <PageMain>
      <Suspense>
        <Detail params={params} searchParams={searchParams} />
      </Suspense>
    </PageMain>
  );
}
