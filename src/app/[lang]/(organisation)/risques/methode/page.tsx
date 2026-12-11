import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { getReferentielsRisques } from "@/lib/api/risques";
import { getMethodesEvaluation } from "@/lib/api/risques-methode";
import { getMigrationsMethode } from "@/lib/api/risques-migrations";
import { OngletsRegistre } from "@/features/risques/commun";
import { MethodesEntites } from "@/features/risques/methode/vue-methode";
import { MigrationsMethode } from "@/features/risques/methode/migrations-api";
import { EnTeteVue } from "@/features/risques/vue-commune";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Risques · méthode d’évaluation") };
}

async function Methodes() {
  const t = await getT();
  const { entites, peutApprouver, gabarit } = await getMethodesEvaluation();
  if (entites.length === 0) return <p className="text-body-sm text-on-surface-variant">{t("Aucune entité dans votre périmètre.")}</p>;
  return <MethodesEntites entites={entites} peutApprouver={peutApprouver} gabarit={gabarit} />;
}

async function Migrations() {
  await connection();
  const donnees = await getMigrationsMethode();
  return donnees ? <MigrationsMethode donnees={donnees} /> : null;
}

async function Attente() {
  const t = await getT();
  return (
    <div aria-busy="true" aria-label={t("Chargement de la méthode")} className="flex flex-col gap-space-xl">
      <div className="h-96 animate-pulse rounded-xl bg-surface-container" />
    </div>
  );
}

export default async function Page() {
  const t = await getT();
  const referentiels = await getReferentielsRisques();
  return (
    <PageMain>
      <EnTeteVue
        courant={t("Méthode d’évaluation")}
        titre={t("Méthode d’évaluation")}
        description={t("Échelles, matrice de niveau et critères utilisés pour coter les risques. Une version approuvée est figée ; chaque entité applique la sienne ou celle dont elle hérite.")}
        actions={null}
      />
      <PageBody className="gap-space-lg lg:px-space-3xl">
        <OngletsRegistre onglets={referentiels.onglets} actif="methode" />
        <Suspense fallback={<Attente />}>
          <Methodes />
        </Suspense>
        <Suspense fallback={null}>
          <Migrations />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}
