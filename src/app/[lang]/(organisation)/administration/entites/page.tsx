import type { Metadata } from "next";
import { Suspense } from "react";
import { ToastButton } from "@/components/ui";
import { getEntitesGroupe } from "@/lib/api/administration-entites";
import { getJuridictions } from "@/lib/api/administration-entites-reels";
import { modeApi } from "@/lib/server/backend";
import { AjoutEntiteReelle } from "@/features/administration/entites/ajout-entite-reelle";
import { AjoutEntite } from "@/features/administration/entites/ajout-entite";
import { IndicateursEntites } from "@/features/administration/entites/indicateurs-entites";
import { VueEntites } from "@/features/administration/entites/vue-entites";
import { Restructurations } from "@/features/administration/entites/restructurations";
import { BOUTON_EN_TETE, BOUTON_EN_TETE_PRINCIPAL } from "@/features/administration/en-tete";
import { OngletsAdministration } from "@/features/administration/onglets";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Administration · entités & filiales") };
}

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
      <OngletsAdministration actif="entites" pastille={`${groupe.entites.length} entités`} actions={<ActionsEntites />} />
      <IndicateursEntites groupe={groupe} />
      <VueEntites groupe={groupe} />
    </>
  );
}

async function EntitesAttente() {
  const t = await getT();
  return (
    <div aria-busy="true" aria-label={t("Chargement des entités")} className="flex flex-col gap-space-xl">
      <div className="h-10 w-1/2 animate-pulse rounded-lg bg-surface-container" />
      <div className="h-28 animate-pulse rounded-lg bg-surface-container" />
      <div className="h-96 animate-pulse rounded-lg bg-surface-container" />
    </div>
  );
}

/** Actions de la rubrique : export de l’organigramme (maquette) et ajout d’une entité. */
async function ActionsEntites() {
  const tr = await getT();
  return (
    <>
      {!modeApi() && (
        <ToastButton toast={tr("Export de l'organigramme lancé")} toastDescription={tr("Organigramme juridique et périmètre de consolidation du Groupe Atlantique (PDF).")} className={BOUTON_EN_TETE}>
          <span className="material-symbols-outlined text-icon-md text-on-surface-variant">account_tree</span>
          <span>{tr("Exporter l'organigramme (PDF)")}</span>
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
  );
}

export default function Page() {
  return (
    <>
      <Suspense fallback={<EntitesAttente />}>
        <Entites />
      </Suspense>
      {modeApi() && (
        <Suspense fallback={null}>
          <Restructurations />
        </Suspense>
      )}
    </>
  );
}
