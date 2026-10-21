import type { Metadata } from "next";
import { PageBody, PageMain } from "@/components/layout/page";
import { ToastButton } from "@/components/ui";
import { getEntitesGroupe } from "@/lib/api/administration-entites";
import { AjoutEntite } from "@/features/administration/entites/ajout-entite";
import { IndicateursEntites } from "@/features/administration/entites/indicateurs-entites";
import { VueEntites } from "@/features/administration/entites/vue-entites";
import { BOUTON_EN_TETE, BOUTON_EN_TETE_PRINCIPAL, EnTeteAdministration } from "@/features/administration/en-tete";
import { OngletsAdministration } from "@/features/administration/onglets";

export const metadata: Metadata = { title: "Administration — entités & filiales" };

export default async function Page() {
  const groupe = await getEntitesGroupe();
  return (
    <PageMain>
      <PageBody>
        <EnTeteAdministration
          actions={
            <>
              <ToastButton
                toast="Export de l'organigramme lancé"
                toastDescription="Organigramme juridique et périmètre de consolidation du Groupe Atlantique (PDF)."
                className={BOUTON_EN_TETE}
              >
                <span className="material-symbols-outlined text-icon-md text-on-surface-variant">account_tree</span>
                <span>Exporter l&apos;organigramme (PDF)</span>
              </ToastButton>
              <AjoutEntite className={BOUTON_EN_TETE_PRINCIPAL} />
            </>
          }
        />
        <OngletsAdministration actif="entites" pastille={`${groupe.entites.length} entités`} />
        <IndicateursEntites groupe={groupe} />
        <VueEntites groupe={groupe} />
      </PageBody>
    </PageMain>
  );
}
