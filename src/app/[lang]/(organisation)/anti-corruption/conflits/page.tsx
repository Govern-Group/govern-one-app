import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageMain } from "@/components/layout/page";
import { modeApi } from "@/lib/server/backend";
import { ModuleEthique } from "@/features/anti-corruption/cadre-ethique";
import { ConflitsApi, DeclarerConflit } from "@/features/anti-corruption/vue-conflits";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Anti-corruption · conflits d’intérêts") };
}

export default function Page() {
  // Pas de données fictives pour cet onglet.
  if (!modeApi()) redirect("/anti-corruption/declarations");
  return (
    <PageMain>
      <ModuleEthique actif="/anti-corruption/conflits" rendu={(d) => <ConflitsApi donnees={d} />} actions={(d) => <DeclarerConflit donnees={d} />} />
    </PageMain>
  );
}
