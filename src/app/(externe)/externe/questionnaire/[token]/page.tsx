import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getQuestionnaireTiers, getTokensQuestionnaire } from "@/lib/api/externe";
import { BandeauSessionTiers, ColonneTiers, EnTeteDossierTiers } from "@/features/externe/questionnaire-sections";
import { QuestionnaireTiersInteractif } from "@/features/externe/questionnaire-tiers";

export const metadata: Metadata = { title: "Questionnaire tiers" };

export async function generateStaticParams() {
  const tokens = await getTokensQuestionnaire();
  return tokens.map((token) => ({ token }));
}

/** Questionnaire associé au jeton (lecture des paramètres d'URL derrière Suspense). */
async function Questionnaire({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const q = await getQuestionnaireTiers(token);
  if (!q) notFound();
  return (
    <>
      <BandeauSessionTiers q={q} />
      <QuestionnaireTiersInteractif q={q} entete={<EnTeteDossierTiers q={q} />} colonne={<ColonneTiers q={q} />} />
    </>
  );
}

export default function Page({ params }: PageProps<"/externe/questionnaire/[token]">) {
  return (
    <main className="mx-auto w-full max-w-content grow bg-background px-gutter-desktop py-space-2xl pt-20">
      <div className="flex w-full flex-col pb-28">
        <Suspense>
          <Questionnaire params={params} />
        </Suspense>
      </div>
    </main>
  );
}
