import type { Metadata } from "next";
import { Suspense } from "react";
import { TrustPublicVue } from "@/features/confiance/vue-confiance";
import { getTrustPublic } from "@/lib/api/confiance";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Sécurité et confiance") };
}

/** Page sécurité publique (Trust Center) : version en vigueur, ou une version publiée (`?v=`). */
export default function Page({ searchParams }: PageProps<"/[lang]/confiance">) {
  return (
    <Suspense fallback={<div aria-busy="true" className="h-96 animate-pulse rounded-xl bg-surface-container" />}>
      <Contenu searchParams={searchParams} />
    </Suspense>
  );
}

async function Contenu({ searchParams }: { searchParams: PageProps<"/[lang]/confiance">["searchParams"] }) {
  const v = (await searchParams).v;
  const lecture = await getTrustPublic(typeof v === "string" ? v : "");
  if (!lecture.donnees) return <p className="rounded-lg bg-surface-container-low p-space-md text-body-md">{lecture.erreur}</p>;
  return <TrustPublicVue donnees={lecture.donnees} />;
}
