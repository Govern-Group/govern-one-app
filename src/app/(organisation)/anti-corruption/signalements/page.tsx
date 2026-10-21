import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { getConsoleSignalements } from "@/lib/api/anti-corruption";
import { ConsoleSignalementsVue } from "@/features/anti-corruption/console-signalements";
import { BandeauAccesRestreint, EnTeteSignalements, OngletsAntiCorruption, PiedSignalements } from "@/features/anti-corruption/signalements";

export const metadata: Metadata = { title: "Anti-corruption — signalements" };

export default async function Page() {
  const console_ = await getConsoleSignalements();
  return (
    <PageMain>
      <PageBody>
        <EnTeteSignalements />
        <OngletsAntiCorruption onglets={console_.onglets} />
        <BandeauAccesRestreint referent={console_.referent} />
        <ConsoleSignalementsVue
          signalements={console_.signalements}
          selectionInitiale={console_.selectionInitiale}
          derniereSynchro={console_.derniereSynchro}
          referent={console_.referent}
        />
        <PiedSignalements />
      </PageBody>
    </PageMain>
  );
}
