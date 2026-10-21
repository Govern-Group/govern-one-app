import type { Metadata } from "next";
import { getConsoleSignalements } from "@/lib/api/anti-corruption";
import { ConsoleSignalementsVue } from "@/features/anti-corruption/console-signalements";
import { BandeauAccesRestreint, EnTeteSignalements, OngletsAntiCorruption, PiedSignalements } from "@/features/anti-corruption/signalements";

export const metadata: Metadata = { title: "Anti-corruption — signalements" };

export default async function Page() {
  const console_ = await getConsoleSignalements();
  return (
    <main className="w-full pt-16 bg-surface px-space-xl py-space-xl flex-1 max-w-content mx-auto">
      <div className="flex flex-col w-full space-y-space-xl">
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
      </div>
    </main>
  );
}
