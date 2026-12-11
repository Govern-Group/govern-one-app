import type { Metadata } from "next";
import Link from "next/link";
import { PageBody, PageMain } from "@/components/layout/page";
import { modeApi } from "@/lib/server/backend";
import { ModuleGouvernance } from "@/features/gouvernance/cadre-api";
import { getPolitiquesApi } from "@/lib/api/gouvernance-reelle";
import { ActionsPolitiquesApi, PolitiquesGouvernanceApi } from "@/features/gouvernance/vue-politiques-api";
import { ToastButton } from "@/components/ui";
import { getEspacePolitiques, getSousSectionsGouvernance } from "@/lib/api/gouvernance";
import { formatPct } from "@/features/gouvernance/anneau";
import { EspacePolitiquesClient } from "@/features/gouvernance/espace-politiques";
import { KpisPolitiquesSection } from "@/features/gouvernance/kpis-politiques";
import { OngletsGouvernance } from "@/features/gouvernance/navigation";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Gouvernance · politiques") };
}

export default async function Page() {
  const t = await getT();
  if (modeApi())
    return (
      <PageMain>
        <ModuleGouvernance
          actif="/gouvernance/politiques"
          charger={() => getPolitiquesApi()}
          rendu={(d) => <PolitiquesGouvernanceApi donnees={d} />}
          actions={(d) => <ActionsPolitiquesApi donnees={d} />}
        />
      </PageMain>
    );
  const [sections, espace] = await Promise.all([getSousSectionsGouvernance(), getEspacePolitiques()]);
  return (
    <PageMain>
      <PageBody>
        <header className="flex flex-col gap-space-sm">
          <nav aria-label={t("Fil d'Ariane")} className="flex flex-wrap items-center gap-space-xs font-caption text-caption text-on-surface-variant">
            <Link href="/gouvernance/reunions" className="transition-colors hover:text-primary">
              {t("Gouvernance d'entreprise")}
            </Link>
            <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
            <span>{t("Référentiel réglementaire interne")}</span>
            <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
            <span className="font-semibold text-primary">{t("Politiques & Chartes")}</span>
            <span className="ml-space-xs rounded bg-surface-container-high px-1.5 py-0.5 text-tiny font-semibold tracking-wider text-on-surface-variant uppercase">{t("UEMOA • Prudentiel")}</span>
          </nav>
          <div className="flex flex-col justify-between gap-space-lg md:flex-row md:items-end">
            <div className="flex min-w-0 flex-1 flex-col">
              <h1 className="font-headline-lg text-headline-lg tracking-tight text-primary">{t("Politiques, Chartes & Procédures Institutionnelles")}</h1>
              <p className="mt-1 max-w-4xl font-body-md text-body-md text-on-surface-variant">
                {t("Gestion du cycle de vie des textes de gouvernance, circuits de validation collégiale et suivi d'attestation de lecture opposable par les collaborateurs.")}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-space-sm">
              <ToastButton
                toast={t("Export du recueil lancé")}
                toastDescription={t("Recueil des {valeur} politiques en vigueur (PDF/A) en cours de génération.", { valeur: espace.kpis.referentiel.valeur })}
                toastTone="info"
                className="flex h-9 items-center gap-space-xs rounded-lg bg-surface-container-lowest px-space-md font-label-md text-label-sm font-medium text-on-surface shadow-xs transition-colors hover:bg-surface-container-high"
              >
                <span className="material-symbols-outlined text-icon-md text-on-surface-variant">picture_as_pdf</span>
                <span>{t("Exporter le recueil (PDF)")}</span>
              </ToastButton>
              <ToastButton
                toast={t("Brouillon de politique créé")}
                toastDescription={t("Le circuit de validation collégiale démarrera à la soumission.")}
                className="flex h-9 items-center gap-space-xs rounded-lg bg-primary-container px-space-md font-label-md text-label-sm font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary"
              >
                <span className="material-symbols-outlined text-icon-md">add</span>
                <span>{t("Créer une nouvelle politique")}</span>
              </ToastButton>
            </div>
          </div>
        </header>
        <OngletsGouvernance sections={sections} actif="politiques" />
        <KpisPolitiquesSection kpis={espace.kpis} formatTaux={formatPct(espace.kpis.attestation.taux)} />
        <EspacePolitiquesClient espace={espace} />
        <footer className="flex flex-col items-center justify-between gap-space-sm border-t border-surface-container pt-space-md font-caption text-caption text-on-surface-variant sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-icon-sm text-primary">lock_clock</span>
            <span>{espace.pied.mention}</span>
          </div>
          <div className="flex items-center gap-space-md font-mono text-mini">
            <span>{t("ID REF : {reference}", { reference: espace.pied.reference })}</span>
            <span>{t("Dernière synchro : {synchronisation}", { synchronisation: espace.pied.synchronisation })}</span>
          </div>
        </footer>
      </PageBody>
    </PageMain>
  );
}
