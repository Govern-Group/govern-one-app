import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageMain } from "@/components/layout/page";
import { getDetailKri } from "@/lib/api/risques-kri";
import { modeApi } from "@/lib/server/backend";
import { PageKri } from "@/features/risques/kri/detail-kri";
import { getT } from "@/i18n/serveur";

const ONGLETS = ["ensemble", "historique", "calcul", "seuils"];

export async function generateMetadata({ params }: PageProps<"/[lang]/risques/kri/[code]">): Promise<Metadata> {
  const [{ code }, t] = await Promise.all([params, getT()]);
  return { title: t("Risques · indicateur {code}", { code: decodeURIComponent(code) }) };
}

/** Page d’un indicateur à onglets (lecture des paramètres d’URL derrière Suspense). */
async function Detail({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ code }, recherche] = await Promise.all([params, searchParams]);
  if (modeApi()) await connection(); // données vivantes : rendu à la requête
  const detail = await getDetailKri(decodeURIComponent(code));
  if (!detail) notFound();
  const demande = typeof recherche.onglet === "string" ? recherche.onglet : "";
  return <PageKri {...detail} initial={ONGLETS.includes(demande) ? demande : "ensemble"} />;
}

export default function Page({ params, searchParams }: PageProps<"/[lang]/risques/kri/[code]">) {
  return (
    <PageMain>
      <Suspense>
        <Detail params={params} searchParams={searchParams} />
      </Suspense>
    </PageMain>
  );
}
