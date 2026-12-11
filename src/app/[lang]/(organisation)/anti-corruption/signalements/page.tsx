import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { modeApi } from "@/lib/server/backend";
import { ModuleEthique } from "@/features/anti-corruption/cadre-ethique";
import { LienCanal, SignalementsApi } from "@/features/anti-corruption/vue-signalements";
import { getConsoleSignalements } from "@/lib/api/anti-corruption";
import { ConsoleSignalementsVue } from "@/features/anti-corruption/console-signalements";
import { BandeauAccesRestreint, EnTeteSignalements, OngletsAntiCorruption, PiedSignalements } from "@/features/anti-corruption/signalements";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Anti-corruption · signalements") };
}

export default async function Page() {
  if (modeApi())
    return (
      <PageMain>
        <ModuleEthique actif="/anti-corruption/signalements" rendu={(d) => <SignalementsApi donnees={d} />} actions={(d) => <LienCanal donnees={d} />} />
      </PageMain>
    );
  const console_ = await getConsoleSignalements();
  return (
    <PageMain>
      <PageBody>
        <EnTeteSignalements />
        <OngletsAntiCorruption onglets={console_.onglets} />
        <BandeauAccesRestreint referent={console_.referent} />
        <ConsoleSignalementsVue signalements={console_.signalements} selectionInitiale={console_.selectionInitiale} derniereSynchro={console_.derniereSynchro} referent={console_.referent} />
        <PiedSignalements />
      </PageBody>
    </PageMain>
  );
}
