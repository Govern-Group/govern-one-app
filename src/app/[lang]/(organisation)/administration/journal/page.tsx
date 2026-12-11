import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/ui";
import { cn } from "@/lib/cn";
import { getJournalComplet } from "@/lib/api/journal-reel";
import { getSecuriteReelle } from "@/lib/api/securite-reelle";
import { modeApi } from "@/lib/server/backend";
import { BOUTON_EN_TETE } from "@/features/administration/en-tete";
import { VueJournal } from "@/features/administration/journal/vue-journal";
import { OngletsAdministration } from "@/features/administration/onglets";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Administration · journal d’audit") };
}

async function ExportJournal() {
  const t = await getT();
  return (
    // Téléchargement (route, pas une page) : la règle confond la route avec le segment [lang].
    // eslint-disable-next-line @next/next/no-html-link-for-pages
    <a href="/administration/securite/journal" className={BOUTON_EN_TETE}>
      <span className="material-symbols-outlined text-icon-md text-on-surface-variant">download</span>
      <span>{t("Exporter le journal (CSV)")}</span>
    </a>
  );
}

/** Intégrité de la chaîne, puis entrées les plus récentes : lues dans l'API derrière Suspense. */
async function Journal() {
  const t = await getT();
  const securite = await getSecuriteReelle();
  if (!securite.peutLireJournal) {
    return (
      <>
        <OngletsAdministration actif="journal" />
        <EmptyState icon="lock" title={t("Journal non consultable")} description={t("Le journal n’est pas consultable avec vos droits.")} />
      </>
    );
  }
  const journal = await getJournalComplet();
  const i = securite.integrite;
  return (
    <>
      <OngletsAdministration actif="journal" actions={<ExportJournal />} />
      {i && (
        <div
          role={i.valide ? "status" : "alert"}
          className={cn(
            "flex items-start gap-space-md rounded-xl border p-space-md",
            i.valide ? "border-success-line bg-success-tint text-on-surface" : "border-error/30 bg-error-container text-on-error-container",
          )}
        >
          <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", i.valide ? "bg-primary-container text-on-primary" : "bg-error text-on-error")}>
            <span className="material-symbols-outlined text-icon-lg">{i.valide ? "verified" : "gpp_bad"}</span>
          </span>
          <div className="min-w-0 text-body-sm">
            <p className="font-bold">{i.valide ? t("Chaîne intègre") : t("Chaîne rompue à l’entrée n° {v1}", { v1: i.rupture ?? "?" })}</p>
            <p className={i.valide ? "text-on-surface-variant" : undefined}>
              {i.valide
                ? t("{entrees} entrées vérifiées de bout en bout.", { entrees: i.entrees })
                : t("{entrees} entrées vérifiées avant la rupture : une entrée a été modifiée ou supprimée. Signalez-le à votre contact Govern One.", { entrees: i.entrees })}
            </p>
          </div>
        </div>
      )}
      <VueJournal entrees={journal.entrees} tronque={journal.tronque} />
    </>
  );
}

export default async function Page() {
  const t = await getT();
  if (!modeApi()) {
    return (
      <>
        <OngletsAdministration actif="journal" />
        <EmptyState icon="history_edu" title={t("Journal d’audit")} description={t("Le journal d’audit se consulte avec un compte connecté à l’API Govern One.")} />
      </>
    );
  }
  return (
    <Suspense fallback={<div aria-busy="true" aria-label={t("Chargement du journal")} className="h-96 animate-pulse rounded-xl bg-surface-container" />}>
      <Journal />
    </Suspense>
  );
}
