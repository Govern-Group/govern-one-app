import type { Metadata } from "next";
import Link from "next/link";
import { ToastButton } from "@/components/ui";
import { getAnnuaireUtilisateurs } from "@/lib/api/administration";
import { AnnuaireUtilisateursVue } from "@/features/administration/annuaire-utilisateurs";
import { OngletsUtilisateurs } from "@/features/administration/onglets";

export const metadata: Metadata = { title: "Administration — utilisateurs" };

export default async function Page() {
  const annuaire = await getAnnuaireUtilisateurs();
  const { onboarding } = annuaire;
  return (
    <main className="min-h-screen w-full bg-background px-space-xl py-space-xl pt-16">
      <div className="flex w-full flex-col">
        <div className="mb-space-xl flex flex-col justify-between gap-space-md lg:flex-row lg:items-center">
          <div className="space-y-1">
            <nav aria-label="Fil d'Ariane" className="flex items-center gap-2 font-caption text-caption text-on-surface-variant">
              <span>Organisation</span>
              <span className="material-symbols-outlined text-icon-2xs opacity-70">chevron_right</span>
              <span>Groupe Atlantique</span>
              <span className="material-symbols-outlined text-icon-2xs opacity-70">chevron_right</span>
              <span className="font-semibold text-primary">Administration générale</span>
            </nav>
            <h1 className="font-headline-lg text-headline-lg tracking-tight text-primary">Administration &amp; Sécurité du Tenant</h1>
            <p className="max-w-3xl font-body-md text-body-md text-on-surface-variant">
              Supervision des habilitations, conformité des accès RBAC, segmentation multi-filiales et gouvernance des protocoles de sécurité.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-space-sm self-start lg:self-center">
            <ToastButton
              toast="Export du journal d'accès lancé"
              toastDescription="Le fichier CSV des connexions des 90 derniers jours est en cours de génération."
              className="flex h-input items-center gap-2 rounded bg-surface-container-lowest px-space-md font-label-md text-label-md text-on-surface shadow-xs transition-colors hover:bg-surface-container"
            >
              <span className="material-symbols-outlined text-icon-md text-on-surface-variant">download</span>
              <span>Exporter journal d&apos;accès (CSV)</span>
            </ToastButton>
            <ToastButton
              toast="Lien d'invitation généré"
              toastDescription="Partagez-le aux collaborateurs à inviter (validité 7 jours, MFA exigée à l'activation)."
              className="flex h-input items-center gap-2 rounded bg-primary-container px-space-md font-label-md text-label-md text-on-primary shadow-xs transition-colors hover:bg-primary"
            >
              <span className="material-symbols-outlined text-icon-md">person_add</span>
              <span>Inviter des utilisateurs</span>
            </ToastButton>
          </div>
        </div>

        <OngletsUtilisateurs totalMembres={annuaire.totalMembres} />

        <div className="mb-space-lg flex w-full flex-col justify-between gap-space-md rounded-lg bg-surface-container-lowest p-space-md shadow-xs md:flex-row md:items-center">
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
            <Link
              href="/plan-conformite"
              className="flex items-center gap-1 font-label-md text-label-sm font-semibold whitespace-nowrap text-primary-container transition-colors hover:text-primary"
            >
              <span>Consulter la checklist réglementaire</span>
              <span className="material-symbols-outlined text-icon-sm">arrow_forward</span>
            </Link>
          </div>
        </div>

        <AnnuaireUtilisateursVue annuaire={annuaire} />
      </div>
    </main>
  );
}
