import type { Metadata } from "next";
import { Suspense } from "react";
import { getRolesPermissions } from "@/lib/api/administration-roles";
import { OngletsAdministration } from "@/features/administration/onglets";
import { RolesProvider } from "@/features/administration/roles/contexte";
import { SeparationTaches } from "@/features/administration/roles/separation-taches";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Administration · séparation des tâches") };
}

/** Règles de séparation des tâches appliquées aux matrices des rôles, et conflits détectés. */
async function Separation() {
  const donnees = await getRolesPermissions();
  return (
    <RolesProvider donnees={donnees}>
      <OngletsAdministration actif="separation" pastille={`${donnees.reglesSod.length} règles`} />
      <SeparationTaches />
    </RolesProvider>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div aria-busy="true" className="h-96 animate-pulse rounded-xl bg-surface-container" />}>
      <Separation />
    </Suspense>
  );
}
