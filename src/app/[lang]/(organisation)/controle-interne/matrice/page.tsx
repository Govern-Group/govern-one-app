import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { modeApi } from "@/lib/server/backend";
import { ModuleControleInterne } from "@/features/controle-interne/cadre-api";
import { MatriceApi } from "@/features/controle-interne/vue-matrice";
import { getCompteursControleInterne, getMatriceRcm } from "@/lib/api/controle-interne";
import { getFiliales } from "@/lib/api/organisation";
import { MatriceInteractive } from "@/features/controle-interne/matrice-interactive";
import { EnTeteMatrice, KpisMatrice, PiedMatrice } from "@/features/controle-interne/matrice-rcm";
import type { FilialeId } from "@/types/commun";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Contrôle interne · matrice risques-contrôles") };
}

export default async function Page({ searchParams }: PageProps<"/[lang]/controle-interne/matrice">) {
  const t = await getT();
  if (modeApi())
    return (
      <PageMain>
        <ModuleControleInterne actif="/controle-interne/matrice" recherche={searchParams} rendu={(d) => <MatriceApi donnees={d} />} />
      </PageMain>
    );
  const [matrice, compteurs, filiales] = await Promise.all([getMatriceRcm(), getCompteursControleInterne(), getFiliales()]);
  const perimetres: { valeur: FilialeId | "groupe"; libelle: string }[] = [
    ...filiales.map((f) => ({ valeur: f.id, libelle: t("Groupe Atlantique • {v1}", { v1: f.nomCourt.replace(/^Filiale /, "") }) })),
    { valeur: "groupe", libelle: t("Groupe Atlantique • Consolidé") },
  ];
  return (
    <PageMain>
      <PageBody>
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
      </PageBody>
    </PageMain>
  );
}
