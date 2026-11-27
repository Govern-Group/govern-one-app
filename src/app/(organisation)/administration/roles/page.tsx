import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { getRolesPermissions } from "@/lib/api/administration-roles";
import { BOUTON_EN_TETE, BOUTON_EN_TETE_PRINCIPAL, EnTeteAdministration } from "@/features/administration/en-tete";
import { OngletsAdministration } from "@/features/administration/onglets";
import { ActionsEnTeteRoles } from "@/features/administration/roles/actions-en-tete";
import { CatalogueRoles } from "@/features/administration/roles/catalogue";
import { RolesProvider } from "@/features/administration/roles/contexte";
import { IndicateursRoles } from "@/features/administration/roles/indicateurs";
import { JournalDroits } from "@/features/administration/roles/journal";
import { MatriceRoleSelectionne } from "@/features/administration/roles/matrice";
import { ModaleCreationRole } from "@/features/administration/roles/modale-creation";
import { SeparationTaches } from "@/features/administration/roles/separation-taches";

export const metadata: Metadata = { title: "Administration — rôles & permissions" };

/** Contenu lu dans l'API (ou les mocks) : rendu en flux derrière le squelette. */
async function Roles() {
  const donnees = await getRolesPermissions();
  return (
    <RolesProvider donnees={donnees}>
      <EnTeteAdministration actions={<ActionsEnTeteRoles classeBouton={BOUTON_EN_TETE} classePrincipal={BOUTON_EN_TETE_PRINCIPAL} />} />
      <OngletsAdministration actif="roles" pastille={`${donnees.roles.length} rôles`} />
      <IndicateursRoles />
      <CatalogueRoles />
      <div className="grid grid-cols-1 items-start gap-space-xl xl:grid-cols-12">
        <MatriceRoleSelectionne />
        <SeparationTaches />
      </div>
      <JournalDroits />
      <ModaleCreationRole />
    </RolesProvider>
  );
}

function RolesAttente() {
  return (
    <div aria-busy="true" aria-label="Chargement des rôles" className="flex flex-col gap-space-xl">
      <div className="h-16 w-1/2 animate-pulse rounded-lg bg-surface-container" />
      <div className="h-28 animate-pulse rounded-lg bg-surface-container" />
      <div className="h-96 animate-pulse rounded-lg bg-surface-container" />
    </div>
  );
}

export default function Page() {
  return (
    <PageMain>
      <PageBody>
        <Suspense fallback={<RolesAttente />}>
          <Roles />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}
