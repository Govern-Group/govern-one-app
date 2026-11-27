import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBody, PageMain } from "@/components/layout/page";
import { ToastButton } from "@/components/ui";
import { getEntitesGroupe } from "@/lib/api/administration-entites";
import { getJuridictions } from "@/lib/api/administration-entites-reels";
import { modeApi } from "@/lib/server/backend";
import { AjoutEntiteReelle } from "@/features/administration/entites/ajout-entite-reelle";
import { AjoutEntite } from "@/features/administration/entites/ajout-entite";
import { IndicateursEntites } from "@/features/administration/entites/indicateurs-entites";
import { VueEntites } from "@/features/administration/entites/vue-entites";
import { BOUTON_EN_TETE, BOUTON_EN_TETE_PRINCIPAL, EnTeteAdministration } from "@/features/administration/en-tete";
import { OngletsAdministration } from "@/features/administration/onglets";

export const metadata: Metadata = { title: "Administration — entités & filiales" };

/** Création réelle : parents possibles et pays du référentiel lus dans l'API. */
async function BoutonAjoutReel() {
  const [groupe, juridictions] = await Promise.all([getEntitesGroupe(), getJuridictions()]);
  const parents = groupe.entites.map((e) => ({ id: e.id, libelle: e.parent ? e.nom : `${e.nom} (organisation)` }));
  return <AjoutEntiteReelle className={BOUTON_EN_TETE_PRINCIPAL} parents={parents} juridictions={juridictions} />;
}

/** Onglets, indicateurs, organigramme et fiches : lus derrière Suspense. */
async function Entites() {
  const groupe = await getEntitesGroupe();
  return (
    <>
      <OngletsAdministration actif="entites" pastille={`${groupe.entites.length} entités`} />
      <IndicateursEntites groupe={groupe} />
      <VueEntites groupe={groupe} />
    </>
  );
}

function EntitesAttente() {
  return (
    <div aria-busy="true" aria-label="Chargement des entités" className="flex flex-col gap-space-xl">
      <div className="h-10 w-1/2 animate-pulse rounded-lg bg-surface-container" />
      <div className="h-28 animate-pulse rounded-lg bg-surface-container" />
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
              {!modeApi() && (
                <ToastButton toast="Export de l'organigramme lancé" toastDescription="Organigramme juridique et périmètre de consolidation du Groupe Atlantique (PDF)." className={BOUTON_EN_TETE}>
                  <span className="material-symbols-outlined text-icon-md text-on-surface-variant">account_tree</span>
                  <span>Exporter l&apos;organigramme (PDF)</span>
                </ToastButton>
              )}
              {modeApi() ? (
                <Suspense fallback={<div aria-hidden className="h-9 w-40 animate-pulse rounded bg-surface-container" />}>
                  <BoutonAjoutReel />
                </Suspense>
              ) : (
                <AjoutEntite className={BOUTON_EN_TETE_PRINCIPAL} />
              )}
            </>
          }
        />
        <Suspense fallback={<EntitesAttente />}>
          <Entites />
        </Suspense>
      </PageBody>
    </PageMain>
  );
}
