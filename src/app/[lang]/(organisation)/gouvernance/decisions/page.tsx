import type { Metadata } from "next";
import Link from "next/link";
import { PageBody, PageMain } from "@/components/layout/page";
import { modeApi } from "@/lib/server/backend";
import { ModuleGouvernance } from "@/features/gouvernance/cadre-api";
import { getDecisionsApi } from "@/lib/api/gouvernance-reelle";
import { ActionsDecisionsApi, DecisionsGouvernanceApi } from "@/features/gouvernance/vue-decisions-api";
import { ToastButton } from "@/components/ui";
import { getSousSectionsGouvernance } from "@/lib/api/gouvernance";
import { getRegistreDecisions } from "@/lib/api/gouvernance-decisions";
import { RegistreDecisionsClient } from "@/features/gouvernance/decisions/registre-decisions";
import { OngletsGouvernance } from "@/features/gouvernance/navigation";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Gouvernance · décisions & mandats") };
}

export default async function Page() {
  const t = await getT();
  if (modeApi())
    return (
      <PageMain>
        <ModuleGouvernance actif="/gouvernance/decisions" charger={() => getDecisionsApi()} rendu={(d) => <DecisionsGouvernanceApi donnees={d} />} actions={() => <ActionsDecisionsApi />} />
      </PageMain>
    );
  const [sections, registre] = await Promise.all([getSousSectionsGouvernance(), getRegistreDecisions()]);
  return (
    <PageMain>
      <PageBody>
        <header className="flex flex-col gap-space-sm">
          <nav aria-label={t("Fil d'Ariane")} className="flex flex-wrap items-center gap-space-xs font-caption text-caption text-on-surface-variant">
            <Link href="/gouvernance/reunions" className="transition-colors hover:text-primary">
              {t("Gouvernance d'entreprise")}
            </Link>
            <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
            <span>{t("Instances délibérantes")}</span>
            <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
            <span className="font-semibold text-primary">{t("Décisions & Mandats")}</span>
          </nav>
          <div className="flex flex-col justify-between gap-space-lg md:flex-row md:items-end">
            <div className="flex min-w-0 max-w-3xl flex-1 flex-col">
              <h1 className="font-headline-lg text-headline-lg tracking-tight text-primary">{t("Registre des Décisions & Mandats")}</h1>
              <p className="mt-1 font-body-md text-body-md leading-relaxed text-on-surface-variant">
                {t("Suivi de l'exécution des délibérations du Conseil et des comités spécialisés : mandats confiés, porteurs, échéances, jalons et preuves d'exécution.")}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-space-sm">
              <Link
                href="/gouvernance/reunions"
                className="flex h-9 items-center gap-space-xs rounded-lg bg-surface-container-lowest px-space-md font-label-md text-label-sm font-medium text-on-surface shadow-xs transition-colors hover:bg-surface-container-high"
              >
                <span className="material-symbols-outlined text-icon-md text-on-surface-variant">event_note</span>
                <span>{t("Séances d'origine")}</span>
              </Link>
              <ToastButton
                toast={t("Export du registre lancé")}
                toastDescription={t("Registre des {length} décisions et mandats (XLSX + PDF/A scellé) en cours de génération.", { length: registre.decisions.length })}
                toastTone="info"
                className="flex h-9 items-center gap-space-xs rounded-lg bg-primary-container px-space-md font-label-md text-label-sm font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary"
              >
                <span className="material-symbols-outlined text-icon-md">download</span>
                <span>{t("Exporter le registre")}</span>
              </ToastButton>
            </div>
          </div>
        </header>
        <OngletsGouvernance sections={sections} actif="decisions" />
        <RegistreDecisionsClient registre={registre} />
        <footer className="flex flex-col items-center justify-between gap-space-sm border-t border-surface-container pt-space-md font-caption text-caption text-on-surface-variant sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-icon-sm text-primary">lock_clock</span>
            <span>{registre.registre.mention}</span>
          </div>
          <span className="shrink-0 font-mono text-mini">{t("ID REG : {identifiant}", { identifiant: registre.registre.identifiant })}</span>
        </footer>
      </PageBody>
    </PageMain>
  );
}
