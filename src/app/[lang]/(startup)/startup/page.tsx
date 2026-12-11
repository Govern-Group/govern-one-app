import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { getAccueilStartup } from "@/lib/api/startup";
import { BanniereAccueil, BoiteOutils, CarteMaturite, CartePasseport, ParcoursGuide, PiedStartup, PrioritesSemaine, RegistreRisques, SupportMentor } from "@/features/startup/accueil-sections";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Startup Edition · accueil") };
}

export default async function Page() {
  const a = await getAccueilStartup();
  return (
    <PageMain>
      <PageBody>
        <BanniereAccueil profil={a.profil} maturite={a.maturite} etapeActive={a.etapeActive} />
        <div className="grid grid-cols-1 gap-space-xl lg:grid-cols-12">
          <CarteMaturite maturite={a.maturite} domaines={a.domaines} />
          <CartePasseport passeport={a.passeport} />
        </div>
        <div className="grid grid-cols-1 items-start gap-space-xl lg:grid-cols-12">
          <div className="flex flex-col gap-space-xl lg:col-span-8">
            <ParcoursGuide etapes={a.etapes} etapeActive={a.etapeActive} />
            <RegistreRisques risques={a.risques} catalogue={a.catalogueRisques} modeles={a.modelesBibliotheque} />
          </div>
          <div className="flex flex-col gap-space-xl lg:col-span-4">
            <PrioritesSemaine priorites={a.priorites} />
            <BoiteOutils ressources={a.ressources} />
            <SupportMentor mentor={a.mentor} />
          </div>
        </div>
        <PiedStartup />
      </PageBody>
    </PageMain>
  );
}
