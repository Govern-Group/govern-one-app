import type { Metadata } from "next";
import { Suspense } from "react";
import { getRolesPermissions } from "@/lib/api/administration-roles";
import { BOUTON_EN_TETE, BOUTON_EN_TETE_PRINCIPAL } from "@/features/administration/en-tete";
import { OngletsAdministration } from "@/features/administration/onglets";
import { ActionsEnTeteRoles } from "@/features/administration/roles/actions-en-tete";
import { CatalogueRoles } from "@/features/administration/roles/catalogue";
import { RolesProvider } from "@/features/administration/roles/contexte";
import { IndicateursRoles } from "@/features/administration/roles/indicateurs";
import { JournalDroits } from "@/features/administration/roles/journal";
import { MatriceRoleSelectionne } from "@/features/administration/roles/matrice";
import { ModaleCreationRole } from "@/features/administration/roles/modale-creation";
import { SeparationTaches } from "@/features/administration/roles/separation-taches";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Administration · rôles & permissions") };
}

/** Contenu lu dans l'API (ou les mocks) : rendu en flux derrière le squelette. */
async function Roles() {
  const donnees = await getRolesPermissions();
  return (
    <RolesProvider donnees={donnees}>
      <OngletsAdministration actif="roles" pastille={`${donnees.roles.length} rôles`} actions={<ActionsEnTeteRoles classeBouton={BOUTON_EN_TETE} classePrincipal={BOUTON_EN_TETE_PRINCIPAL} />} />
      <IndicateursRoles />
      <CatalogueRoles />
      <MatriceRoleSelectionne />
      <SeparationTaches />
      <JournalDroits />
      <ModaleCreationRole />
    </RolesProvider>
  );
}

async function RolesAttente() {
  const t = await getT();
  return (
    <div aria-busy="true" aria-label={t("Chargement des rôles")} className="flex flex-col gap-space-xl">
      <div className="h-16 w-1/2 animate-pulse rounded-lg bg-surface-container" />
      <div className="h-28 animate-pulse rounded-lg bg-surface-container" />
      <div className="h-96 animate-pulse rounded-lg bg-surface-container" />
    </div>
  );
}

export default function Page() {
  return (
    <>
      <Suspense fallback={<RolesAttente />}>
        <Roles />
      </Suspense>
    </>
  );
}
