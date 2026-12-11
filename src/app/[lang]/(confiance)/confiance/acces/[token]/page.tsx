import type { Metadata } from "next";
import { Suspense } from "react";
import { AccesTrustVue } from "@/features/confiance/vue-confiance";
import { getAccesTrust } from "@/lib/api/confiance";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Vos documents") };
}

/** Espace de l’évaluateur : documents accordés par lien nominatif (30 jours). */
export default function Page({ params }: PageProps<"/[lang]/confiance/acces/[token]">) {
  return (
    <Suspense fallback={<div aria-busy="true" className="h-64 animate-pulse rounded-xl bg-surface-container" />}>
      <Contenu params={params} />
    </Suspense>
  );
}

async function Contenu({ params }: { params: PageProps<"/[lang]/confiance/acces/[token]">["params"] }) {
  const { token } = await params;
  const lecture = await getAccesTrust(token);
  if (!lecture.donnees) return <p className="rounded-lg bg-surface-container-low p-space-md text-body-md">{lecture.erreur}</p>;
  return <AccesTrustVue token={token} acces={lecture.donnees} />;
}
