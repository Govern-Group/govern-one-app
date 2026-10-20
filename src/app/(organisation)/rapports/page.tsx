import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/ui";
import { getUtilisateur } from "@/lib/api/organisation";
import { getApercuRapport } from "@/lib/api/rapports";
import { BarreExport } from "@/features/rapports/barre-export";
import { BibliothequeModeles } from "@/features/rapports/bibliotheque-modeles";
import { PerimetreConsolidation } from "@/features/rapports/perimetre-consolidation";
import { FamillesRisques, IndicateursRapport, NoticeSection, Remediations, TendanceSection } from "@/features/rapports/sections";

export const metadata: Metadata = { title: "Rapports" };

export default async function Page() {
  const apercu = await getApercuRapport();
  const signataire = await getUtilisateur(apercu.notice.signataireId);
  return (
    <main className="relative min-h-screen w-full bg-surface px-space-lg pt-16">
      <div className="flex w-full flex-col pb-space-4xl">
        <header className="mb-space-lg py-space-lg">
          <div className="flex flex-col gap-space-lg lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-4xl space-y-space-xs">
              <nav aria-label="Fil d'Ariane" className="mb-1 flex items-center gap-space-xs text-label-sm text-outline">
                <Link href="/actions" className="transition-colors hover:text-primary">
                  Suivi
                </Link>
                <Icon name="chevron_right" size="xs" />
                <Link href="/rapports" className="transition-colors hover:text-primary">
                  Reporting Réglementaire &amp; Pilotage
                </Link>
                <Icon name="chevron_right" size="xs" />
                <span aria-current="page" className="font-semibold text-primary">
                  Générateur &amp; Synthèse Multi-Entités
                </span>
              </nav>
              <h1 className="text-headline-lg font-bold tracking-tight text-primary">Rapports Prudentiels &amp; États Réglementaires Multi-Entités</h1>
              <p className="text-body-md leading-relaxed text-on-surface-variant">
                Consolidation automatisée des indicateurs GRC Groupe, conformité prudentielle BCEAO/COBAC et génération des rapports officiels
                opposables.
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-start gap-space-xs lg:items-end">
              <BarreExport formats={apercu.formats} />
              <div className="flex items-center gap-1.5 text-caption text-outline">
                <Icon name="verified" size="xs" className="text-secondary" />
                <span>Export horodaté &amp; tracé dans le journal d&apos;audit WORM (Réf. RFC 3161)</span>
              </div>
            </div>
          </div>
        </header>
        <div className="grid grid-cols-1 items-start gap-space-lg xl:grid-cols-12">
          <aside className="space-y-space-lg xl:col-span-3">
            <BibliothequeModeles modeles={apercu.modeles} selectionInitiale={apercu.modeleSelectionneId} planifies={apercu.planifies} />
          </aside>
          <div className="space-y-space-lg xl:col-span-9">
            <PerimetreConsolidation
              entites={apercu.perimetre}
              synchronisation={apercu.synchronisation}
              periode={apercu.periode}
              comparaison={apercu.comparaison}
              variationGlobale={apercu.variationGlobale}
            />
            <IndicateursRapport indicateurs={apercu.indicateurs} />
            <section className="space-y-space-lg">
              <TendanceSection tendance={apercu.tendance} />
              <div className="grid grid-cols-1 gap-space-lg lg:grid-cols-2">
                <FamillesRisques familles={apercu.familles} />
                <Remediations segments={apercu.remediations.segments} filiales={apercu.remediations.filiales} />
              </div>
            </section>
            <NoticeSection notice={apercu.notice} signataire={signataire ? `${signataire.prenom} ${signataire.nom}` : ""} />
          </div>
        </div>
      </div>
    </main>
  );
}
