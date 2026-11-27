import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { getReferentielsRisques } from "@/lib/api/risques";
import { getMethodesEvaluation } from "@/lib/api/risques-methode";
import { OngletsRegistre } from "@/features/risques/commun";
import { MethodeEntiteCarte } from "@/features/risques/methode/vue-methode";
import { EnTeteVue } from "@/features/risques/vue-commune";

export const metadata: Metadata = { title: "Risques — méthode d’évaluation" };

async function Methodes() {
  const { entites, peutApprouver } = await getMethodesEvaluation();
  if (entites.length === 0) return <p className="text-body-sm text-on-surface-variant">Aucune entité dans votre périmètre.</p>;
  return (
    <>
      {entites.map((m) => (
        <MethodeEntiteCarte key={m.entiteId} m={m} peutApprouver={peutApprouver} />
      ))}
    </>
  );
}

function Attente() {
  return (
    <div aria-busy="true" aria-label="Chargement de la méthode" className="flex flex-col gap-space-xl">
      <div className="h-96 animate-pulse rounded-xl bg-surface-container" />
    </div>
  );
}

export default async function Page() {
  const referentiels = await getReferentielsRisques();
  return (
    <PageMain>
      <EnTeteVue
        courant="Méthode d’évaluation"
        titre="Méthode d’évaluation des risques"
        description="Échelles de probabilité et d’impact, matrice de niveau et critères par dimension. Une méthode approuvée est figée ; chaque entité applique la sienne ou celle de son entité parente la plus proche."
        actions={null}
      />
      <PageBody>
        <OngletsRegistre onglets={referentiels.onglets} actif="methode" />
        <Suspense fallback={<Attente />}>
          <Methodes />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}
