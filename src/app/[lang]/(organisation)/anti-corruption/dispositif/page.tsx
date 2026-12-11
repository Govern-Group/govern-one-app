import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageMain } from "@/components/layout/page";
import { modeApi } from "@/lib/server/backend";
import { ModuleEthique } from "@/features/anti-corruption/cadre-ethique";
import { Designer, DispositifApi } from "@/features/anti-corruption/vue-dispositif";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Anti-corruption · dispositif") };
}

export default function Page() {
  // Pas de données fictives pour cet onglet.
  if (!modeApi()) redirect("/anti-corruption/declarations");
  return (
    <PageMain>
      <ModuleEthique actif="/anti-corruption/dispositif" rendu={(d) => <DispositifApi donnees={d} />} actions={(d) => <Designer donnees={d} principal />} />
    </PageMain>
  );
}
