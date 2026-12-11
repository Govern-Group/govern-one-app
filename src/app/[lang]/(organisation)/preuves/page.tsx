import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { getBibliothequePreuves } from "@/lib/api/preuves";
import { getCoffrePreuves } from "@/lib/api/preuves-reelles";
import { modeApi } from "@/lib/server/backend";
import { EspacePreuves } from "@/features/preuves/espace-preuves";
import { KpisPreuves } from "@/features/preuves/kpis-preuves";
import { CoffrePreuvesApi, VerserPreuvesApi } from "@/features/preuves/preuves-api";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Preuves & documents") };
}

const BOUTON_VERSER =
  "h-9 px-space-md rounded-lg bg-primary-container hover:bg-primary text-on-primary font-label-md text-label-md font-medium transition-colors flex items-center gap-2 cursor-pointer shadow-xs";

/** Maquette : plan de classement réglementaire et coffre-fort de démonstration. */
async function PageMaquette() {
  const donnees = await getBibliothequePreuves();
  return (
    <PageMain>
      <PageBody>
        <EspacePreuves donnees={donnees} kpis={<KpisPreuves kpis={donnees.kpis} />} />
      </PageBody>
    </PageMain>
  );
}

async function Bouton() {
  return <VerserPreuvesApi donnees={await getCoffrePreuves()} className={BOUTON_VERSER} />;
}

async function Coffre() {
  const donnees = await getCoffrePreuves();
  return (
    <>
      <KpisPreuves kpis={donnees.kpis} />
      <CoffrePreuvesApi donnees={donnees} />
    </>
  );
}

/** API réelle : preuves déposées (`/evidence`), qualification, validité, liens et gels de conservation. */
async function PageApi() {
  const tr = await getT();
  const t = await getT();
  return (
    <PageMain>
      <PageBody>
        <div className="flex flex-col gap-space-sm">
          <nav aria-label={t("Fil d'Ariane")} className="flex items-center gap-2 font-caption text-caption text-on-surface-variant">
            <Link href="/actions" className="transition-colors hover:text-primary">
              {t("Suivi")}
            </Link>
            <span className="font-bold text-outline-variant">›</span>
            <span className="font-semibold text-primary" aria-current="page">
              {t("Preuves & documents")}
            </span>
          </nav>
          <div className="flex flex-col justify-between gap-space-lg lg:flex-row lg:items-end">
            <div className="space-y-1">
              <h1 className="font-headline-lg text-headline-lg tracking-tight text-primary">{t("Coffre des preuves")}</h1>
              <p className="max-w-4xl font-body-sm text-body-sm text-on-surface-variant">
                {t(
                  "Pièces déposées avec empreinte SHA-256 et contrôle antivirus, immuables une fois versées. Qualifiez-les, fixez leur validité et liez-les aux actions et aux risques qu’elles justifient.",
                )}
              </p>
            </div>
            <Suspense>
              <Bouton />
            </Suspense>
          </div>
        </div>
        <Suspense fallback={<div aria-busy="true" aria-label={tr("Chargement des preuves")} className="h-96 animate-pulse rounded-xl bg-surface-container" />}>
          <Coffre />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}

export default function Page() {
  return modeApi() ? <PageApi /> : <PageMaquette />;
}
