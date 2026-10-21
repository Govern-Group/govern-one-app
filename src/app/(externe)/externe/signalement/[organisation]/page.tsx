import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCanalSignalement, getOrganisationsSignalement } from "@/lib/api/externe";
import { CanalSignalementVues } from "@/features/externe/canal-signalement";
import { GarantiesSignalement, SessionSignalement } from "@/features/externe/signalement-sections";

export const metadata: Metadata = { title: "Canal de signalement" };

export async function generateStaticParams() {
  const organisations = await getOrganisationsSignalement();
  return organisations.map((organisation) => ({ organisation }));
}

/** Contenu propre à l'organisation (lecture des paramètres d'URL derrière Suspense). */
async function Canal({ params }: { params: Promise<{ organisation: string }> }) {
  const { organisation } = await params;
  const canal = await getCanalSignalement(organisation);
  if (!canal) notFound();
  return (
    <CanalSignalementVues canal={canal} garanties={<GarantiesSignalement canal={canal} />} session={<SessionSignalement canal={canal} />} />
  );
}

export default function Page({ params }: PageProps<"/externe/signalement/[organisation]">) {
  return (
    <main className="mx-auto w-full max-w-content grow bg-background px-gutter-desktop py-space-2xl pt-20">
      <div className="flex w-full flex-col">
        <Suspense>
          <Canal params={params} />
        </Suspense>
      </div>
    </main>
  );
}
