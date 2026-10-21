import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { Button, PageHeader, ToastButton } from "@/components/ui";
import { getProfilCourant } from "@/lib/api/profil";
import { InformationsPersonnelles } from "@/features/profil/informations";
import { Preferences } from "@/features/profil/preferences";
import { ActiviteRecente, Delegations, Habilitations, IdentiteProfil, SecuriteCompte } from "@/features/profil/sections";

export const metadata: Metadata = { title: "Mon profil" };

export default async function Page() {
  const profil = await getProfilCourant();
  const { utilisateur: u, compte, complement, filiale } = profil;
  return (
    <PageMain>
      <PageBody>
        <PageHeader
          breadcrumb={[{ label: "Accueil", href: "/accueil" }, { label: "Mon profil" }]}
          title="Mon profil"
          description="Vos informations, vos habilitations, la sécurité de votre compte et vos préférences de notification."
          actions={
            <>
              <ToastButton
                toast="Export de vos données personnelles"
                toastDescription="Archive JSON signée disponible sous 24 h (droit d'accès RGPD / CDP)."
                toastTone="info"
                className="inline-flex h-9 items-center gap-space-xs rounded-lg border border-outline-variant bg-surface-container-lowest px-space-md text-body-sm font-semibold text-on-surface transition-colors hover:bg-surface-container-low"
              >
                Exporter mes données
              </ToastButton>
              <Button href="/actions" icon="task_alt">
                Mes actions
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
