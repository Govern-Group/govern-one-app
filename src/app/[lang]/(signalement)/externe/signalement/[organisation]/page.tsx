import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ExterneShell } from "@/components/layout/externe-shell";
import { PageBody, PageMain } from "@/components/layout/page";
import { modeApi } from "@/lib/server/backend";
import { CanalSignalementApi } from "@/features/externe/canal-signalement-api";
import { getCanalSignalement, getOrganisationsSignalement } from "@/lib/api/externe";
import { CanalSignalementVues } from "@/features/externe/canal-signalement";
import { GarantiesSignalement, SessionSignalement } from "@/features/externe/signalement-sections";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Canal de signalement") };
}

export async function generateStaticParams() {
  const organisations = await getOrganisationsSignalement();
  return organisations.map((organisation) => ({ organisation }));
}

/** Contenu propre à l'organisation (lecture des paramètres d'URL derrière Suspense). */
async function Canal({ params }: { params: Promise<{ organisation: string }> }) {
  const { organisation } = await params;
  /* Mode API : l’adresse du canal porte l’identifiant du client (tenant) ; la page a son propre en-tête. */
  if (modeApi()) return <CanalSignalementApi tenantId={organisation} />;
  const canal = await getCanalSignalement(organisation);
  if (!canal) notFound();
  return (
    <ExterneShell>
      <PageMain variant="externe">
        <PageBody variant="externe">
          <CanalSignalementVues canal={canal} garanties={<GarantiesSignalement canal={canal} />} session={<SessionSignalement canal={canal} />} />
        </PageBody>
      </PageMain>
    </ExterneShell>
  );
}

export default function Page({ params }: PageProps<"/[lang]/externe/signalement/[organisation]">) {
  return (
    <Suspense>
      <Canal params={params} />
    </Suspense>
  );
}
