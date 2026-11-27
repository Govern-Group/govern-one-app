import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { PageBody, PageMain } from "@/components/layout/page";
import { ToastButton } from "@/components/ui";
import { getAnnuaireUtilisateurs } from "@/lib/api/administration";
import { getReferentielsAdministration } from "@/lib/api/administration-reels";
import { modeApi } from "@/lib/server/backend";
import { InviterUtilisateur } from "@/features/administration/inviter-utilisateur";
import { AnnuaireUtilisateursVue } from "@/features/administration/annuaire-utilisateurs";
import { BOUTON_EN_TETE, BOUTON_EN_TETE_PRINCIPAL, EnTeteAdministration } from "@/features/administration/en-tete";
import { OngletsAdministration } from "@/features/administration/onglets";

export const metadata: Metadata = { title: "Administration — utilisateurs" };

async function BoutonInvitation() {
  return <InviterUtilisateur referentiels={await getReferentielsAdministration()} />;
}

/** Onglets, onboarding et annuaire : lus dans l'API derrière Suspense. */
async function Annuaire() {
  const annuaire = await getAnnuaireUtilisateurs();
  const { onboarding } = annuaire;
  return (
    <>
      <OngletsAdministration actif="utilisateurs" pastille={`${annuaire.totalMembres} membres`} />

      <div className="flex w-full flex-col justify-between gap-space-md rounded-lg bg-surface-container-lowest p-space-xl shadow-xs md:flex-row md:items-center">
        <div className="flex items-center gap-space-md">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-secondary-fixed">
            <span className="material-symbols-outlined text-icon-xl text-on-secondary-fixed-variant">domain_verification</span>
          </div>
          <div>
            <div className="mb-1 flex items-center gap-2">
              <span className="font-headline-sm text-body-lg font-semibold text-primary">
                Onboarding de l&apos;organisation : {onboarding.etapesFaites}/{onboarding.etapesTotal} étapes complétées
              </span>
              <span className="rounded bg-secondary-container/60 px-2 py-0.5 text-mini font-semibold text-secondary">{onboarding.statut}</span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">{onboarding.detail}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-space-lg">
          <div className="flex w-48 flex-col gap-1">
            <div className="flex justify-between font-caption text-caption text-on-surface-variant">
              <span>Avancement statutaire</span>
              <span className="font-semibold text-primary tabular">{onboarding.avancement}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-surface-container-high">
              <div className="h-full rounded-full bg-primary-container" style={{ width: `${onboarding.avancement}%` }} />
            </div>
          </div>
          <Link href="/plan-conformite" className="flex items-center gap-1 font-label-md text-label-sm font-semibold whitespace-nowrap text-primary-container transition-colors hover:text-primary">
            <span>Consulter la checklist réglementaire</span>
            <span className="material-symbols-outlined text-icon-sm">arrow_forward</span>
          </Link>
        </div>
      </div>

      <AnnuaireUtilisateursVue annuaire={annuaire} />
    </>
  );
}

function AnnuaireAttente() {
  return (
    <div aria-busy="true" aria-label="Chargement de l’annuaire" className="flex flex-col gap-space-xl">
      <div className="h-10 w-1/2 animate-pulse rounded-lg bg-surface-container" />
      <div className="h-20 animate-pulse rounded-lg bg-surface-container" />
      <div className="h-96 animate-pulse rounded-lg bg-surface-container" />
    </div>
  );
}

export default function Page() {
  return (
    <PageMain>
      <PageBody>
        <EnTeteAdministration
          actions={
            <>
              {modeApi() ? (
                // Journal d’audit réel (connexions, refus d’accès et opérations), exporté en CSV.
                <a href="/administration/securite/journal" className={BOUTON_EN_TETE}>
                  <span className="material-symbols-outlined text-icon-md text-on-surface-variant">download</span>
                  <span>Exporter le journal d&apos;audit (CSV)</span>
                </a>
              ) : (
                <ToastButton toast="Export du journal d'accès lancé" toastDescription="Le fichier CSV des connexions des 90 derniers jours est en cours de génération." className={BOUTON_EN_TETE}>
                  <span className="material-symbols-outlined text-icon-md text-on-surface-variant">download</span>
                  <span>Exporter journal d&apos;accès (CSV)</span>
                </ToastButton>
              )}
              {modeApi() ? (
                <Suspense fallback={<div aria-hidden className="h-9 w-48 animate-pulse rounded bg-surface-container" />}>
                  <BoutonInvitation />
                </Suspense>
              ) : (
                <ToastButton
                  toast="Lien d'invitation généré"
                  toastDescription="Partagez-le aux collaborateurs à inviter (validité 7 jours, MFA exigée à l'activation)."
                  className={BOUTON_EN_TETE_PRINCIPAL}
                >
                  <span className="material-symbols-outlined text-icon-md">person_add</span>
                  <span>Inviter des utilisateurs</span>
                </ToastButton>
              )}
            </>
          }
        />

        <Suspense fallback={<AnnuaireAttente />}>
          <Annuaire />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}
