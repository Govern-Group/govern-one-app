import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { Button, PageHeader, ToastButton } from "@/components/ui";
import { getProfilCourant } from "@/lib/api/profil";
import { getProfilReel } from "@/lib/api/profil-reel";
import { modeApi } from "@/lib/server/backend";
import { ActiviteApi, IdentiteProfilApi, InformationsApi, SecuriteApi } from "@/features/profil/profil-api";
import { InformationsPersonnelles } from "@/features/profil/informations";
import { Preferences } from "@/features/profil/preferences";
import { ActiviteRecente, Delegations, Habilitations, IdentiteProfil, SecuriteCompte } from "@/features/profil/sections";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Mon profil") };
}

/** Maquette : profil de démonstration (informations, préférences, délégations, certificat eIDAS). */
async function PageMaquette() {
  const tr = await getT();
  const t = await getT();
  const profil = await getProfilCourant();
  const { utilisateur: u, compte, complement, filiale } = profil;
  return (
    <PageMain>
      <PageBody>
        <PageHeader
          breadcrumb={[{ label: "Accueil", href: "/accueil" }, { label: "Mon profil" }]}
          title={t("Mon profil")}
          description={t("Vos informations, vos habilitations, la sécurité de votre compte et vos préférences de notification.")}
          actions={
            <>
              <ToastButton
                toast={tr("Export de vos données personnelles")}
                toastDescription={tr("Archive JSON signée disponible sous 24 h (droit d'accès RGPD / CDP).")}
                toastTone="info"
                className="inline-flex h-9 items-center gap-space-xs rounded-lg border border-outline-variant bg-surface-container-lowest px-space-md text-body-sm font-semibold text-on-surface transition-colors hover:bg-surface-container-low"
              >
                {tr("Exporter mes données")}
              </ToastButton>
              <Button href="/actions" icon="task_alt">
                {tr("Mes actions")}
              </Button>
            </>
          }
        />
        <IdentiteProfil profil={profil} />
        <div className="grid grid-cols-1 items-start gap-space-xl lg:grid-cols-12">
          <div className="flex flex-col gap-space-xl lg:col-span-8">
            <InformationsPersonnelles
              identite={{ prenom: u.prenom, nom: u.nom, email: u.email, fonction: u.fonction, matricule: compte.matricule, entite: filiale?.nom ?? "" }}
              initial={{ telephone: complement.telephone, bureau: complement.bureau, biographie: complement.biographie }}
            />
            <Habilitations compte={compte} />
            <Preferences langue={complement.langue} fuseau={complement.fuseau} formatDate={complement.formatDate} notifications={complement.notifications} />
          </div>
          <div className="flex flex-col gap-space-xl lg:col-span-4">
            <SecuriteCompte profil={profil} />
            <Delegations profil={profil} />
            <ActiviteRecente profil={profil} />
          </div>
        </div>
      </PageBody>
    </PageMain>
  );
}

/** API réelle : identité et habilitations, double authentification, sessions et activité. */
async function ProfilApi() {
  const profil = await getProfilReel();
  return (
    <>
      <IdentiteProfilApi profil={profil} />
      <div className="grid grid-cols-1 items-start gap-space-xl lg:grid-cols-12">
        <div className="flex flex-col gap-space-xl lg:col-span-8">
          <InformationsApi profil={profil} />
          {profil.compte && <Habilitations compte={profil.compte} />}
        </div>
        <div className="flex flex-col gap-space-xl lg:col-span-4">
          <SecuriteApi profil={profil} />
          <ActiviteApi profil={profil} />
        </div>
      </div>
    </>
  );
}

export default async function Page() {
  const tr = await getT();
  const t = await getT();
  if (!modeApi()) return <PageMaquette />;
  return (
    <PageMain>
      <PageBody>
        <PageHeader
          breadcrumb={[{ label: "Accueil", href: "/accueil" }, { label: "Mon profil" }]}
          title={t("Mon profil")}
          description={t("Vos informations, vos habilitations et la sécurité de votre compte.")}
          actions={
            <Button href="/actions" icon="task_alt">
              {tr("Mes actions")}
            </Button>
          }
        />
        <Suspense fallback={<div aria-busy="true" aria-label={tr("Chargement du profil")} className="h-96 animate-pulse rounded-full bg-surface-container" />}>
          <ProfilApi />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}
