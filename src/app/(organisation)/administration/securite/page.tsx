import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { ToastButton } from "@/components/ui";
import { getPolitiqueSecurite } from "@/lib/api/administration";
import { getSecuriteReelle } from "@/lib/api/securite-reelle";
import { modeApi } from "@/lib/server/backend";
import { JournalAudit, MessagerieOrganisation, ReglesSecurite } from "@/features/administration/securite/securite-api";
import { BOUTON_EN_TETE, EnTeteAdministration } from "@/features/administration/en-tete";
import { OngletsAdministration } from "@/features/administration/onglets";
import { PolitiqueSecuriteFormulaire } from "@/features/administration/politique-securite";

export const metadata: Metadata = { title: "Administration — sécurité" };

/** Maquette : politique de sécurité de démonstration (PSSI, méthodes MFA, SSO…). */
async function PageMaquette() {
  const politique = await getPolitiqueSecurite();
  return (
    <PageMain>
      <PageBody>
        <EnTeteAdministration
          actions={
            <>
              <ToastButton toast="Téléchargement de la politique de sécurité" toastDescription="PSSI Groupe Atlantique — version homologuée du 14/01/2025 (PDF)." className={BOUTON_EN_TETE}>
                <span className="material-symbols-outlined text-icon-md text-on-surface-variant">description</span>
                <span>Télécharger politique de sécurité (PDF)</span>
              </ToastButton>
              <ToastButton toast="Rapport d'audit trimestriel" toastDescription="Le rapport de sécurité du T1 2025 est en cours de génération." className={BOUTON_EN_TETE}>
                <span className="material-symbols-outlined text-icon-md text-primary-container">fact_check</span>
                <span>Rapport d&apos;audit de sécurité trimestriel</span>
              </ToastButton>
            </>
          }
        />
        <OngletsAdministration actif="securite" pastille="Conforme ISO/BCEAO" />
        <PolitiqueSecuriteFormulaire politique={politique} />
      </PageBody>
    </PageMain>
  );
}

/** API réelle : règles (séparation des tâches, MFA), messagerie de l’organisation et intégrité du journal. */
async function SecuriteApi() {
  const donnees = await getSecuriteReelle();
  return (
    <>
      <OngletsAdministration actif="securite" pastille={donnees.separationTaches ? "Séparation des tâches active" : "Séparation des tâches désactivée"} />
      <div className="grid grid-cols-1 items-start gap-space-xl xl:grid-cols-2">
        <div className="flex flex-col gap-space-xl">
          <ReglesSecurite donnees={donnees} />
          <JournalAudit donnees={donnees} />
        </div>
        <MessagerieOrganisation donnees={donnees} />
      </div>
    </>
  );
}

export default function Page() {
  if (!modeApi()) return <PageMaquette />;
  return (
    <PageMain>
      <PageBody>
        <EnTeteAdministration actions={null} />
        <Suspense fallback={<div aria-busy="true" aria-label="Chargement de la sécurité" className="h-96 animate-pulse rounded-xl bg-surface-container" />}>
          <SecuriteApi />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}
