import type { Metadata } from "next";
import { getEspaceDeclarations } from "@/lib/api/anti-corruption";
import { EnTeteDeclarations, PanneauHistorique, PiedDeclarations, VoletPrioritaire } from "@/features/anti-corruption/declarations";
import { FormulaireDeclaration } from "@/features/anti-corruption/formulaire-declaration";

export const metadata: Metadata = { title: "Anti-corruption — déclarations" };

export default async function Page() {
  const espace = await getEspaceDeclarations();
  return (
    <main className="w-full pt-16 bg-surface px-space-xl py-space-xl flex-1 max-w-content mx-auto">
      <div className="flex flex-col w-full gap-space-xl">
        <EnTeteDeclarations enAttente={espace.statutEthique.declarationsEnAttente} />
        <VoletPrioritaire campagne={espace.campagne} />
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-space-xl items-start">
          <FormulaireDeclaration brouillon={espace.brouillon} seuils={espace.seuils} />
          <PanneauHistorique historique={espace.historique} contact={espace.contact} />
        </div>
        <PiedDeclarations horodatage={espace.horodatage} />
      </div>
    </main>
  );
}
