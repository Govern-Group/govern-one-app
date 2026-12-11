import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import { getAnnuaireUtilisateurs } from "@/lib/api/administration";
import { getReferentielsAdministration } from "@/lib/api/administration-reels";
import { modeApi } from "@/lib/server/backend";
import { InviterUtilisateur } from "@/features/administration/inviter-utilisateur";
import { AnnuaireUtilisateursVue } from "@/features/administration/annuaire-utilisateurs";
import { BOUTON_EN_TETE_PRINCIPAL } from "@/features/administration/en-tete";
import { OngletsAdministration } from "@/features/administration/onglets";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Administration · utilisateurs") };
}

async function BoutonInvitation() {
  return <InviterUtilisateur referentiels={await getReferentielsAdministration()} />;
}

/** Action de la rubrique : invitation (l’export du journal d’audit est dans Sécurité). */
async function ActionsUtilisateurs() {
  const tr = await getT();
  return (
    <>
      {modeApi() ? (
        <Suspense fallback={<div aria-hidden className="h-9 w-48 animate-pulse rounded bg-surface-container" />}>
          <BoutonInvitation />
        </Suspense>
      ) : (
        <ToastButton
          toast={tr("Lien d'invitation généré")}
          toastDescription={tr("Partagez-le aux collaborateurs à inviter (validité 7 jours, MFA exigée à l'activation).")}
          className={BOUTON_EN_TETE_PRINCIPAL}
        >
          <span className="material-symbols-outlined text-icon-md">person_add</span>
          <span>{tr("Inviter des utilisateurs")}</span>
        </ToastButton>
      )}
    </>
  );
}

/** En-tête de rubrique, mise en place de l'organisation et annuaire : lus dans l'API derrière Suspense. */
async function Annuaire() {
  const t = await getT();
  const annuaire = await getAnnuaireUtilisateurs();
  const { onboarding, comptes } = annuaire;
  const actifs = comptes.filter((c) => c.statut.code === "actif").length;
  const invites = comptes.filter((c) => c.statut.code === "invite").length;
  const suspendus = comptes.filter((c) => c.statut.code === "suspendu").length;
  const termine = onboarding.etapesFaites >= onboarding.etapesTotal;
  return (
    <>
      <OngletsAdministration actif="utilisateurs" actions={<ActionsUtilisateurs />} />

      <div className="grid grid-cols-1 gap-space-md xl:grid-cols-3">
        <section aria-label={t("Mise en place de l'organisation")} className="relative overflow-hidden rounded-xl bg-forest-darker p-space-lg text-on-primary xl:col-span-2">
          <div aria-hidden className="pointer-events-none absolute -top-24 -right-16 h-64 w-96 rounded-full bg-primary-container/60 blur-3xl" />
          <div className="relative flex flex-col gap-space-md md:flex-row md:items-center md:justify-between">
            <div className="min-w-0">
              <p className="text-mini font-bold tracking-wider text-primary-fixed-dim uppercase">{t("Mise en place de l'organisation")}</p>
              <div className="mt-1 flex flex-wrap items-center gap-space-sm">
                <p className="text-headline-sm tabular">
                  {onboarding.etapesFaites}/{onboarding.etapesTotal} {t("étapes")}
                </p>
                <span className={cn("rounded-lg px-2 py-0.5 text-mini font-bold", termine ? "bg-secondary-fixed text-on-secondary-fixed" : "bg-primary-fixed-dim/20 text-primary-fixed-dim")}>
                  {t(onboarding.statut)}
                </span>
              </div>
              <p className="mt-1 text-body-sm text-primary-fixed-dim">{onboarding.detail}</p>
            </div>
            <Link
              href="/plan-conformite"
              className="flex shrink-0 items-center gap-1 self-start rounded-lg bg-secondary-fixed px-space-md py-2 text-body-sm font-bold text-on-secondary-fixed transition-opacity hover:opacity-90 md:self-center"
            >
              <span>{t("Voir la checklist")}</span>
              <span className="material-symbols-outlined text-icon-sm">arrow_forward</span>
            </Link>
          </div>
          <div className="relative mt-space-md flex gap-1.5" aria-label={t("Avancement : {avancement} %", { avancement: onboarding.avancement })}>
            {Array.from({ length: onboarding.etapesTotal }, (_, i) => (
              <span key={i} className={cn("h-1.5 flex-1 rounded-full", i < onboarding.etapesFaites ? "bg-secondary-fixed" : "bg-on-primary/15")} />
            ))}
          </div>
        </section>

        <section aria-label={t("Membres")} className="flex flex-col justify-between gap-space-sm rounded-xl border border-line bg-surface-container-lowest p-space-lg shadow-hairline">
          <div className="flex items-center justify-between">
            <p className="text-mini font-bold tracking-wider text-on-surface-variant uppercase">{t("Membres")}</p>
            <span className="material-symbols-outlined text-icon-lg text-primary-container">group</span>
          </div>
          <p className="text-headline-lg text-primary tabular">{annuaire.totalMembres}</p>
          <div className="flex flex-wrap gap-x-space-md gap-y-1 text-caption text-on-surface-variant">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-secondary" />
              <span className="tabular">{actifs}</span> {t("actifs")}
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-primary-fixed-dim" />
              <span className="tabular">{invites}</span> {t("invités")}
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-error" />
              <span className="tabular">{suspendus}</span> {t("suspendus")}
            </span>
          </div>
        </section>
      </div>

      <AnnuaireUtilisateursVue annuaire={annuaire} />
    </>
  );
}

async function AnnuaireAttente() {
  const t = await getT();
  return (
    <div aria-busy="true" aria-label={t("Chargement de l’annuaire")} className="flex flex-col gap-space-xl">
      <div className="h-12 w-1/2 animate-pulse rounded-lg bg-surface-container" />
      <div className="h-28 animate-pulse rounded-lg bg-surface-container" />
      <div className="h-96 animate-pulse rounded-lg bg-surface-container" />
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<AnnuaireAttente />}>
      <Annuaire />
    </Suspense>
  );
}
