import type { Metadata } from "next";
import { Suspense } from "react";
import { VerificationVue } from "@/features/confiance/vue-confiance";
import { getClesSignature } from "@/lib/api/confiance";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Vérifier un document signé") };
}

/** Vérification publique d’un document signé par une organisation (identifiant du client dans l’adresse). */
export default function Page({ params }: PageProps<"/[lang]/verification/[organisation]">) {
  return (
    <Suspense fallback={<div aria-busy="true" className="h-96 animate-pulse rounded-xl bg-surface-container" />}>
      <Contenu params={params} />
    </Suspense>
  );
}

async function Contenu({ params }: { params: PageProps<"/[lang]/verification/[organisation]">["params"] }) {
  const { organisation } = await params;
  const lecture = await getClesSignature(organisation);
  return (
    <>
      {lecture.erreur && <p className="rounded-lg bg-surface-container-low p-space-md text-body-md">{lecture.erreur}</p>}
      <VerificationVue organisation={organisation} cles={lecture.donnees ?? []} />
    </>
  );
}
