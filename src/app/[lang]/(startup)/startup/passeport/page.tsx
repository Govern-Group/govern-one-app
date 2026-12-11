import type { Metadata } from "next";
import { PageBand, PageBody, PageMain } from "@/components/layout/page";
import { getPasseportStartup } from "@/lib/api/startup";
import { AccesDataroomListe, OngletsPasseport, PartageSecurise } from "@/features/startup/passeport-interactif";
import { BarreExport, CertificatPasseport, EnTetePasseport, JournalConsultations, MemoDueDiligence } from "@/features/startup/passeport-sections";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Startup Edition · passeport") };
}

export default async function Page() {
  const p = await getPasseportStartup();
  return (
    <PageMain>
      <PageBand className="bg-surface-container-low py-space-xl">
        <EnTetePasseport lienEphemere={p.lienEphemere} />
      </PageBand>
      <PageBand className="sticky top-16 z-30 bg-surface-container-lowest shadow-xs">
        <OngletsPasseport horodatage={p.horodatage} />
      </PageBand>
      <PageBody>
        <div className="grid grid-cols-1 items-start gap-space-xl lg:grid-cols-12">
          <div className="flex flex-col gap-space-xl lg:col-span-7">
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
      </PageBody>
    </PageMain>
  );
}
