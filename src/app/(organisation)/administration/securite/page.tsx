import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { ToastButton } from "@/components/ui";
import { getPolitiqueSecurite } from "@/lib/api/administration";
import { BOUTON_EN_TETE, EnTeteAdministration } from "@/features/administration/en-tete";
import { OngletsAdministration } from "@/features/administration/onglets";
import { PolitiqueSecuriteFormulaire } from "@/features/administration/politique-securite";

export const metadata: Metadata = { title: "Administration — sécurité" };


export default async function Page() {
  const politique = await getPolitiqueSecurite();
  return (
    <PageMain>
      <PageBody>
        <EnTeteAdministration
          actions={
            <>
              <ToastButton
                toast="Téléchargement de la politique de sécurité"
                toastDescription="PSSI Groupe Atlantique — version homologuée du 14/01/2025 (PDF)."
                className={BOUTON_EN_TETE}
              >
                <span className="material-symbols-outlined text-icon-md text-on-surface-variant">description</span>
                <span>Télécharger politique de sécurité (PDF)</span>
              </ToastButton>
              <ToastButton
                toast="Rapport d'audit trimestriel"
                toastDescription="Le rapport de sécurité du T1 2025 est en cours de génération."
                className={BOUTON_EN_TETE}
              >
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
