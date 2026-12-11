import type { Metadata } from "next";
import { Suspense } from "react";
import { AccesExceptionnelsApi } from "@/features/administration/organisation-api";
import { getReglagesOrganisation } from "@/lib/api/organisation-reelle";
import { getIdentiteConnectee, peut } from "@/lib/api/session";
import { ToastButton } from "@/components/ui";
import { getPolitiqueSecurite } from "@/lib/api/administration";
import { getSecuriteReelle } from "@/lib/api/securite-reelle";
import { modeApi } from "@/lib/server/backend";
import { AlerteJournal, MessagerieOrganisation, ReglesSecurite } from "@/features/administration/securite/securite-api";
import { BOUTON_EN_TETE } from "@/features/administration/en-tete";
import { OngletsAdministration } from "@/features/administration/onglets";
import { JeuxParametres } from "@/features/administration/securite/jeux-parametres";
import { PolitiqueSecuriteFormulaire } from "@/features/administration/politique-securite";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Administration · sécurité") };
}

/** Maquette : politique de sécurité de démonstration (PSSI, méthodes MFA, SSO…). */
async function PageMaquette() {
  const tr = await getT();
  const politique = await getPolitiqueSecurite();
  return (
    <>
      <OngletsAdministration
        actif="securite"
        pastille="Conforme ISO/BCEAO"
        actions={
          <>
            <ToastButton toast={tr("Téléchargement de la politique de sécurité")} toastDescription={tr("PSSI Groupe Atlantique · version homologuée du 14/01/2025 (PDF).")} className={BOUTON_EN_TETE}>
              <span className="material-symbols-outlined text-icon-md text-on-surface-variant">description</span>
              <span>{tr("Télécharger politique de sécurité (PDF)")}</span>
            </ToastButton>
            <ToastButton toast={tr("Rapport d'audit trimestriel")} toastDescription={tr("Le rapport de sécurité du T1 2025 est en cours de génération.")} className={BOUTON_EN_TETE}>
              <span className="material-symbols-outlined text-icon-md text-primary-container">fact_check</span>
              <span>{tr("Rapport d'audit de sécurité trimestriel")}</span>
            </ToastButton>
          </>
        }
      />
      <PolitiqueSecuriteFormulaire politique={politique} />
    </>
  );
}

/**
 * API réelle : alerte d’intégrité du journal, puis règles à gauche face à la messagerie et aux accès du support
 * (hauteurs voisines). Bloc du support masqué sans le droit requis ; l’IA a son propre onglet.
 */
async function SecuriteApi() {
  const [donnees, reglages, moi] = await Promise.all([getSecuriteReelle(), getReglagesOrganisation(), getIdentiteConnectee()]);
  return (
    <>
      <OngletsAdministration actif="securite" pastille={donnees.separationTaches ? "Séparation des tâches active" : "Séparation des tâches désactivée"} />
      <AlerteJournal donnees={donnees} />
      <div className="grid grid-cols-1 items-start gap-space-xl 2xl:grid-cols-2">
        <ReglesSecurite donnees={donnees} />
        <div className="flex flex-col gap-space-xl">
          <MessagerieOrganisation donnees={donnees} />
          {reglages.acces && <AccesExceptionnelsApi acces={reglages.acces} peutGerer={peut(moi, "support-access.manage")} />}
        </div>
      </div>
    </>
  );
}

export default async function Page() {
  const tr = await getT();
  if (!modeApi()) return <PageMaquette />;
  return (
    <>
      <Suspense fallback={<div aria-busy="true" aria-label={tr("Chargement de la sécurité")} className="h-96 animate-pulse rounded-xl bg-surface-container" />}>
        <SecuriteApi />
      </Suspense>
      <Suspense fallback={null}>
        <JeuxParametres />
      </Suspense>
    </>
  );
}
