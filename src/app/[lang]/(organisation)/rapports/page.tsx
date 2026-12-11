import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { Icon } from "@/components/ui";
import { getUtilisateur } from "@/lib/api/organisation";
import { getApercuRapport } from "@/lib/api/rapports";
import { getRapportsReels } from "@/lib/api/rapports-reels";
import { modeApi } from "@/lib/server/backend";
import { BarreExport } from "@/features/rapports/barre-export";
import { ActionsEnTeteRapports, BibliothequeApi, RapportsApi } from "@/features/rapports/rapports-api";
import { BibliothequeModeles } from "@/features/rapports/bibliotheque-modeles";
import { PerimetreConsolidation } from "@/features/rapports/perimetre-consolidation";
import { FamillesRisques, IndicateursRapport, NoticeSection, Remediations, TendanceSection } from "@/features/rapports/sections";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Rapports") };
}

/** Maquette : synthèse prudentielle multi-entités de démonstration. */
async function PageMaquette() {
  const t = await getT();
  const apercu = await getApercuRapport();
  const signataire = await getUtilisateur(apercu.notice.signataireId);
  return (
    <PageMain>
      <PageBody>
        <header>
          <div className="flex flex-col gap-space-lg 2xl:flex-row 2xl:items-end 2xl:justify-between">
            <div className="max-w-4xl space-y-space-xs">
              <nav aria-label={t("Fil d'Ariane")} className="mb-1 flex items-center gap-space-xs text-label-sm text-outline">
                <Link href="/actions" className="transition-colors hover:text-primary">
                  {t("Suivi")}
                </Link>
                <Icon name="chevron_right" size="xs" />
                <Link href="/rapports" className="transition-colors hover:text-primary">
                  {t("Reporting Réglementaire & Pilotage")}
                </Link>
                <Icon name="chevron_right" size="xs" />
                <span aria-current="page" className="font-semibold text-primary">
                  {t("Générateur & Synthèse Multi-Entités")}
                </span>
              </nav>
              <h1 className="text-headline-lg font-bold tracking-tight text-primary">{t("Rapports Prudentiels & États Réglementaires Multi-Entités")}</h1>
              <p className="text-body-md leading-relaxed text-on-surface-variant">
                {t("Consolidation automatisée des indicateurs GRC Groupe, conformité prudentielle BCEAO/COBAC et génération des rapports officiels opposables.")}
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-start gap-space-xs 2xl:items-end">
              <BarreExport formats={apercu.formats} />
              <div className="flex items-center gap-1.5 text-caption text-outline">
                <Icon name="verified" size="xs" className="text-secondary" />
                <span>{t("Export horodaté & tracé dans le journal d'audit WORM (Réf. RFC 3161)")}</span>
              </div>
            </div>
          </div>
        </header>
        <div className="grid grid-cols-1 items-start gap-space-xl xl:grid-cols-12">
          <aside className="flex flex-col gap-space-xl xl:col-span-3">
            <BibliothequeModeles modeles={apercu.modeles} selectionInitiale={apercu.modeleSelectionneId} planifies={apercu.planifies} />
          </aside>
          <div className="flex flex-col gap-space-xl xl:col-span-9">
            <PerimetreConsolidation
              entites={apercu.perimetre}
              synchronisation={apercu.synchronisation}
              periode={apercu.periode}
              comparaison={apercu.comparaison}
              variationGlobale={apercu.variationGlobale}
            />
            <IndicateursRapport indicateurs={apercu.indicateurs} />
            <section className="flex flex-col gap-space-xl">
              <TendanceSection tendance={apercu.tendance} />
              <div className="grid grid-cols-1 gap-space-xl lg:grid-cols-2">
                <FamillesRisques familles={apercu.familles} />
                <Remediations segments={apercu.remediations.segments} filiales={apercu.remediations.filiales} />
              </div>
            </section>
            <NoticeSection notice={apercu.notice} signataire={signataire ? `${signataire.prenom} ${signataire.nom}` : ""} />
          </div>
        </div>
      </PageBody>
    </PageMain>
  );
}

/** API réelle : modèles versionnés, rapports générés et leur circuit (soumission, validation, gel signé), planifications. */
async function RapportsReels() {
  const t = await getT();
  const donnees = await getRapportsReels();
  return (
    <>
      <header className="flex flex-col gap-space-lg lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl space-y-space-xs">
          <h1 className="text-headline-lg font-bold tracking-tight text-primary">{t("Rapports")}</h1>
          <p className="text-body-md leading-relaxed text-on-surface-variant">
            {t("Générez vos rapports à partir de modèles versionnés, faites-les valider par une autre personne, puis figez-les : le PDF est scellé (SHA-256) et signé.")}
          </p>
        </div>
        <ActionsEnTeteRapports donnees={donnees} />
      </header>
      <div className="grid grid-cols-1 items-start gap-space-xl xl:grid-cols-12">
        <aside className="flex flex-col gap-space-xl xl:col-span-4 2xl:col-span-3">
          <BibliothequeApi donnees={donnees} />
        </aside>
        <div className="flex flex-col gap-space-xl xl:col-span-8 2xl:col-span-9">
          <RapportsApi donnees={donnees} />
        </div>
      </div>
    </>
  );
}

export default async function Page() {
  const tr = await getT();
  if (!modeApi()) return <PageMaquette />;
  return (
    <PageMain>
      <PageBody>
        <Suspense fallback={<div aria-busy="true" aria-label={tr("Chargement des rapports")} className="h-96 animate-pulse rounded-xl bg-surface-container" />}>
          <RapportsReels />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}
