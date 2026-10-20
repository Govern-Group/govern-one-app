import type { Metadata } from "next";
import { getCompteursControleInterne, getMatriceRcm } from "@/lib/api/controle-interne";
import { getFiliales } from "@/lib/api/organisation";
import { MatriceInteractive } from "@/features/controle-interne/matrice-interactive";
import { EnTeteMatrice, KpisMatrice, PiedMatrice } from "@/features/controle-interne/matrice-rcm";
import type { FilialeId } from "@/types/commun";

export const metadata: Metadata = { title: "Contrôle interne — matrice risques-contrôles" };

export default async function Page() {
  const [matrice, compteurs, filiales] = await Promise.all([getMatriceRcm(), getCompteursControleInterne(), getFiliales()]);
  const perimetres: { valeur: FilialeId | "groupe"; libelle: string }[] = [
    ...filiales.map((f) => ({ valeur: f.id, libelle: `Groupe Atlantique • ${f.nomCourt.replace(/^Filiale /, "")}` })),
    { valeur: "groupe", libelle: "Groupe Atlantique • Consolidé" },
  ];
  return (
    <main className="w-full flex-1 bg-surface px-space-xl py-space-xl pt-16">
      <div className="flex w-full flex-col">
        <EnTeteMatrice compteurs={compteurs} />
        <KpisMatrice kpis={matrice.kpis} />
        <MatriceInteractive
          controles={matrice.controles}
          risques={matrice.risques}
          inspections={matrice.inspections}
          totalRisques={matrice.totalRisques}
          totalPages={matrice.totalPages}
          perimetres={perimetres}
        />
        <PiedMatrice pied={matrice.pied} />
      </div>
    </main>
  );
}
