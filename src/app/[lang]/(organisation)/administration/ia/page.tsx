import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/ui";
import { getReglagesOrganisation } from "@/lib/api/organisation-reelle";
import { modeApi } from "@/lib/server/backend";
import { VueIa } from "@/features/administration/ia/vue-ia";
import { OngletsAdministration } from "@/features/administration/onglets";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Administration · intelligence artificielle") };
}

/** Réglages IA de l’organisation (`/ai`, `/ai/policy`), réservés au droit `settings.manage`. */
async function Ia() {
  const t = await getT();
  const { ia } = await getReglagesOrganisation();
  if (!ia) {
    return (
      <>
        <OngletsAdministration actif="ia" />
        <EmptyState icon="lock" title={t("Réglages IA non consultables")} description={t("Les réglages de l’IA sont réservés aux comptes autorisés à modifier les paramètres de l’organisation.")} />
      </>
    );
  }
  return (
    <>
      <OngletsAdministration actif="ia" pastille={ia.active ? "Activée" : "Désactivée"} />
      <VueIa ia={ia} />
    </>
  );
}

export default async function Page() {
  const t = await getT();
  if (!modeApi()) {
    return (
      <>
        <OngletsAdministration actif="ia" />
        <EmptyState icon="smart_toy" title={t("Intelligence artificielle")} description={t("Les réglages de l’IA se consultent avec un compte connecté à l’API Govern One.")} />
      </>
    );
  }
  return (
    <Suspense fallback={<div aria-busy="true" aria-label={t("Chargement des réglages IA")} className="h-96 animate-pulse rounded-xl bg-surface-container" />}>
      <Ia />
    </Suspense>
  );
}
