import type { Metadata } from "next";
import { getAccueilStartup } from "@/lib/api/startup";
import {
  BanniereAccueil,
  BoiteOutils,
  CarteMaturite,
  CartePasseport,
  ParcoursGuide,
  PiedStartup,
  PrioritesSemaine,
  RegistreRisques,
  SupportMentor,
} from "@/features/startup/accueil-sections";

export const metadata: Metadata = { title: "Startup Edition — accueil" };

export default async function Page() {
  const a = await getAccueilStartup();
  return (
    <main className="relative min-h-screen bg-surface pt-16">
      <div className="flex w-full flex-col">
        <div className="mx-auto w-full max-w-content-lg space-y-space-2xl px-space-xl py-space-xl">
          <BanniereAccueil profil={a.profil} maturite={a.maturite} etapeActive={a.etapeActive} />
          <div className="grid grid-cols-1 gap-space-xl lg:grid-cols-12">
            <CarteMaturite maturite={a.maturite} domaines={a.domaines} />
            <CartePasseport passeport={a.passeport} />
          </div>
          <div className="grid grid-cols-1 items-start gap-space-xl lg:grid-cols-12">
            <div className="space-y-space-2xl lg:col-span-8">
              <ParcoursGuide etapes={a.etapes} etapeActive={a.etapeActive} />
              <RegistreRisques risques={a.risques} catalogue={a.catalogueRisques} modeles={a.modelesBibliotheque} />
            </div>
            <div className="space-y-space-xl lg:col-span-4">
              <PrioritesSemaine priorites={a.priorites} />
              <BoiteOutils ressources={a.ressources} />
              <SupportMentor mentor={a.mentor} />
            </div>
          </div>
          <PiedStartup />
        </div>
      </div>
    </main>
  );
}
