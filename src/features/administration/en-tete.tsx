import { Suspense } from "react";
import { getPolitiqueSecurite } from "@/lib/api/administration";
import { getIdentiteConnectee } from "@/lib/api/session";
import { getT } from "@/i18n/serveur";

/** Bouton secondaire des en-têtes d'administration. */
export const BOUTON_EN_TETE =
  "flex h-9 items-center gap-space-xs rounded border border-outline-variant/70 bg-surface-container-lowest px-space-md font-label-md text-label-sm font-medium text-on-surface shadow-xs transition-colors hover:bg-surface-container-low";

/** Bouton principal des en-têtes d'administration. */
export const BOUTON_EN_TETE_PRINCIPAL =
  "flex h-9 items-center gap-space-xs rounded bg-primary-container px-space-md font-label-md text-label-sm font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary";

/** En-tête commun aux écrans d'administration (posé par le layout) : fil d'Ariane, titre, zone, Édition et description. */
export async function EnTeteAdministration() {
  const tr = await getT();
  // La session est lue à la requête : l'en-tête attend derrière Suspense, sans bloquer la page.
  return (
    <Suspense fallback={<div aria-busy="true" aria-label={tr("Chargement de l’en-tête")} className="h-24 animate-pulse rounded-xl bg-surface-container" />}>
      <EnTeteContenu />
    </Suspense>
  );
}

async function EnTeteContenu() {
  const t = await getT();
  const moi = await getIdentiteConnectee();
  // Mode API : organisation, zone et Édition réelles ; le niveau d’assurance n’est pas décrit par l’API.
  const niveauAssurance = moi.reelle ? null : (await getPolitiqueSecurite()).niveauAssurance;
  const organisation = moi.organisation || "Organisation";
  const zone = moi.reelle ? moi.zone && `Zone ${moi.zone}` : "Multi-Tenant UEMOA";
  return (
    <header className="flex flex-col gap-space-sm">
      <nav aria-label={t("Fil d'Ariane")} className="flex flex-wrap items-center gap-space-xs text-caption text-on-surface-variant">
        <span>{t("Organisation")}</span>
        <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
        <span>{organisation}</span>
        <span className="material-symbols-outlined text-icon-xs">chevron_right</span>
        <span className="font-semibold text-on-surface">{t("Administration")}</span>
      </nav>
      <div className="flex flex-wrap items-center gap-x-space-sm gap-y-1">
        <h1 className="text-headline-lg tracking-tight text-primary">{t("Administration")}</h1>
        {zone && <span className="rounded-lg bg-forest-tint px-2.5 py-1 text-caption font-bold text-primary-container">{t(zone)}</span>}
        <span className="flex items-center gap-1 rounded-lg border border-line px-2.5 py-1 text-caption font-bold text-on-surface-variant">
          <span className="material-symbols-outlined text-icon-sm text-primary-container">verified</span>
          {niveauAssurance ? t("Niveau d'assurance : {niveauAssurance}", { niveauAssurance }) : t("Édition {v1}", { v1: moi.edition ?? "–" })}
        </span>
      </div>
      <p className="max-w-3xl text-body-md text-on-surface-variant">{t("Gérez qui accède à Govern One, avec quels droits et sous quelles règles de sécurité.")}</p>
    </header>
  );
}
