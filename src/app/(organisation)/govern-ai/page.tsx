import type { Metadata } from "next";
import { getEspaceGovernAI } from "@/lib/api/govern-ai";
import { getUtilisateur } from "@/lib/api/organisation";
import { BandeauNotice } from "@/features/govern-ai/bandeau-notice";
import { EspaceGovernAIVue } from "@/features/govern-ai/espace-govern-ai";

export const metadata: Metadata = { title: "Govern AI" };

export default async function Page() {
  const [espace, utilisateur] = await Promise.all([getEspaceGovernAI(), getUtilisateur("u-okonkwo")]);
  const auteur = utilisateur ? `${utilisateur.prenom} ${utilisateur.nom} (RCCI)` : "Utilisateur";
  return (
    <main className="relative min-h-screen w-full bg-surface px-space-lg pt-16">
      <div className="flex w-full flex-col space-y-space-md pb-space-3xl">
        <BandeauNotice notice={espace.notice} usage={espace.usage} />
        <EspaceGovernAIVue espace={espace} auteur={auteur} initiales={utilisateur?.initiales ?? "?"} />
      </div>
    </main>
  );
}
