import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { getEspaceGovernAI } from "@/lib/api/govern-ai";
import { getUtilisateur } from "@/lib/api/organisation";
import { BandeauNotice } from "@/features/govern-ai/bandeau-notice";
import { EspaceGovernAIVue } from "@/features/govern-ai/espace-govern-ai";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Govern AI") };
}

export default async function Page() {
  const [espace, utilisateur] = await Promise.all([getEspaceGovernAI(), getUtilisateur("u-okonkwo")]);
  const auteur = utilisateur ? `${utilisateur.prenom} ${utilisateur.nom} (RCCI)` : "Utilisateur";
  return (
    <PageMain>
      <PageBody className="gap-space-md xl:h-[calc(100dvh-4.75rem)] xl:min-h-160">
        <BandeauNotice notice={espace.notice} usage={espace.usage} />
        <EspaceGovernAIVue espace={espace} auteur={auteur} initiales={utilisateur?.initiales ?? "?"} prenom={utilisateur?.prenom ?? ""} />
      </PageBody>
    </PageMain>
  );
}
