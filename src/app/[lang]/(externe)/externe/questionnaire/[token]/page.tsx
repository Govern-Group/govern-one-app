import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { getQuestionnaireTiers, getTokensQuestionnaire } from "@/lib/api/externe";
import { BandeauSessionTiers, ColonneTiers, EnTeteDossierTiers } from "@/features/externe/questionnaire-sections";
import { QuestionnaireTiersInteractif } from "@/features/externe/questionnaire-tiers";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Questionnaire tiers") };
}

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

export default function Page({ params }: PageProps<"/[lang]/externe/questionnaire/[token]">) {
  return (
    <PageMain variant="externe">
      <PageBody variant="externe" className="pb-28">
        <Suspense>
          <Questionnaire params={params} />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}
