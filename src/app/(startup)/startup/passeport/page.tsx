import type { Metadata } from "next";
import { getPasseportStartup } from "@/lib/api/startup";
import { AccesDataroomListe, OngletsPasseport, PartageSecurise } from "@/features/startup/passeport-interactif";
import { BarreExport, CertificatPasseport, EnTetePasseport, JournalConsultations, MemoDueDiligence } from "@/features/startup/passeport-sections";

export const metadata: Metadata = { title: "Startup Edition — passeport" };

export default async function Page() {
  const p = await getPasseportStartup();
  return (
    <main className="relative min-h-screen bg-surface pt-16">
      <div className="flex w-full flex-col">
        <EnTetePasseport lienEphemere={p.lienEphemere} />
        <OngletsPasseport horodatage={p.horodatage} />
        <div className="mx-auto w-full max-w-content-md px-space-3xl py-space-2xl">
          <div className="grid grid-cols-1 items-start gap-space-2xl lg:grid-cols-12">
            <div className="flex flex-col gap-space-2xl lg:col-span-7">
              <CertificatPasseport p={p} />
              <BarreExport />
            </div>
            <div className="flex flex-col gap-space-xl lg:col-span-5">
              <PartageSecurise partage={p.partage} />
              <AccesDataroomListe acces={p.acces} />
              <JournalConsultations journal={p.journal} statistiques={p.statistiques} />
            </div>
          </div>
          <MemoDueDiligence />
        </div>
      </div>
    </main>
  );
}
