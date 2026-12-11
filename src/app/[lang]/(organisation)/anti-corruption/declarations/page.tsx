import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { modeApi } from "@/lib/server/backend";
import { ModuleEthique } from "@/features/anti-corruption/cadre-ethique";
import { CadeauxApi, DeclarerCadeau } from "@/features/anti-corruption/vue-cadeaux";
import { getEspaceDeclarations } from "@/lib/api/anti-corruption";
import { EnTeteDeclarations, PanneauHistorique, PiedDeclarations, VoletPrioritaire } from "@/features/anti-corruption/declarations";
import { FormulaireDeclaration } from "@/features/anti-corruption/formulaire-declaration";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Anti-corruption · déclarations") };
}

export default async function Page() {
  if (modeApi())
    return (
      <PageMain>
        <ModuleEthique actif="/anti-corruption/declarations" rendu={(d) => <CadeauxApi donnees={d} />} actions={(d) => <DeclarerCadeau donnees={d} />} />
      </PageMain>
    );
  const espace = await getEspaceDeclarations();
  return (
    <PageMain>
      <PageBody>
        <EnTeteDeclarations enAttente={espace.statutEthique.declarationsEnAttente} />
        <VoletPrioritaire campagne={espace.campagne} />
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-space-xl items-start">
          <FormulaireDeclaration brouillon={espace.brouillon} seuils={espace.seuils} />
          <PanneauHistorique historique={espace.historique} contact={espace.contact} />
        </div>
        <PiedDeclarations horodatage={espace.horodatage} />
      </PageBody>
    </PageMain>
  );
}
