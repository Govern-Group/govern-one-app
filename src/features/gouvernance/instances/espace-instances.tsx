"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ProgressBar, ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { AlerteMandat, EspaceInstances, InstanceGouvernanceId, InstanceVue } from "@/types/gouvernance-instances";
import { formatPct } from "../anneau";
import { BOUTON_PETIT, formatPart, QUALITES, tonAssiduite, tonEcheance } from "./commun";
import { BlocsInstance, CompositionInstance } from "./detail-instance";
import { useT } from "@/i18n/client";

/* ------------------------------------------------------------------ */
/* Alertes : mandats arrivant à échéance                               */
/* ------------------------------------------------------------------ */

function AlertesMandats({ alertes, horizon, onSelect }: { alertes: AlerteMandat[]; horizon: number; onSelect: (id: InstanceGouvernanceId) => void }) {
  const t = useT();
  return (
    <section aria-labelledby="alertes-mandats" className="flex flex-col gap-space-md rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-space-sm">
        <div className="flex items-center gap-space-sm">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-warning-tint text-warning">
            <span className="material-symbols-outlined text-icon-md">notification_important</span>
          </span>
          <div className="flex flex-col">
            <h2 id="alertes-mandats" className="font-headline-sm text-body-lg font-semibold text-on-surface">
              {t("Mandats arrivant à échéance")}
            </h2>
            <span className="font-caption text-caption text-on-surface-variant">
              {t("Horizon de")} <span className="tabular">{Math.round(horizon / 30.4)}</span> {t("mois • renouvellements à préparer par le CRN avant l'AGO")}
            </span>
          </div>
        </div>
        <span className="tabular rounded bg-warning-tint px-2 py-0.5 text-caption font-semibold text-warning">
          {alertes.length} {alertes.length > 1 ? "mandats" : "mandat"}
        </span>
      </div>
      {alertes.length === 0 ? (
        <p className="rounded-lg bg-surface-container-low p-space-md text-center text-body-sm text-on-surface-variant">{t("Aucun mandat n'arrive à échéance sur l'horizon d'alerte.")}</p>
      ) : (
        <ul className="grid grid-cols-1 gap-space-sm xl:grid-cols-3">
          {alertes.map((alerte) => {
            const a = alerte.administrateur;
            return (
              <li key={a.id} className="flex flex-col gap-space-sm rounded-lg bg-surface-container-low p-space-md">
                <div className="flex items-start justify-between gap-space-sm">
                  <div className="flex min-w-0 items-center gap-space-sm">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-container text-label-sm font-semibold text-on-primary">{a.initiales}</span>
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-label-sm font-semibold text-on-surface">
                        {a.civilite} {a.nom}
                      </span>
                      <span className={cn("w-fit rounded px-1.5 py-0.5 text-tiny font-semibold", QUALITES[a.qualite].classes)}>{t(QUALITES[a.qualite].libelle)}</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-0.5">
                    <span className={cn("tabular rounded px-1.5 py-0.5 text-caption font-semibold", tonEcheance(alerte.joursAvantFin))}>J-{alerte.joursAvantFin}</span>
                    <span className="tabular text-caption text-on-surface-variant">{t("Fin : {finMandatTexte}", { finMandatTexte: alerte.finMandatTexte })}</span>
                  </div>
                </div>
                {a.mentionMandat && <p className="text-caption leading-relaxed text-on-surface-variant">{a.mentionMandat}</p>}
                <div className="mt-auto flex flex-wrap items-center justify-between gap-space-sm">
                  <div className="flex flex-wrap items-center gap-1" role="group" aria-label={t("Instances de {nom}", { nom: a.nom })}>
                    {alerte.instances.map((i) => (
                      <button
                        key={i.id}
                        type="button"
                        onClick={() => onSelect(i.id)}
                        title={t("Afficher la composition")}
                        className={cn(
                          "rounded px-1.5 py-0.5 text-tiny font-semibold transition-colors",
                          alerte.presidences.includes(i.sigle) ? "bg-primary-container text-on-primary hover:bg-primary" : "bg-surface-container-high text-on-surface hover:bg-surface-dim",
                        )}
                      >
                        {i.sigle}
                        {alerte.presidences.includes(i.sigle) && t(" • Prés.")}
                      </button>
                    ))}
                  </div>
                  <ToastButton
                    toast={t("Renouvellement inscrit au CRN")}
                    toastDescription={t("Dossier de {civilite} {nom} (honorabilité, compétence, agrément) transmis au Comité des Rémunérations & Nominations.", { civilite: a.civilite, nom: a.nom })}
                    className={cn(BOUTON_PETIT, "bg-surface-container-lowest shadow-xs")}
                  >
                    <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">autorenew</span>
                    {t("Préparer le renouvellement")}
                  </ToastButton>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Cartes d'instance                                                   */
/* ------------------------------------------------------------------ */

function Ligne({ libelle, children }: { libelle: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="font-caption text-caption text-on-surface-variant">{libelle}</dt>
      <dd className="text-label-sm font-semibold text-on-surface">{children}</dd>
    </div>
  );
}

function CarteInstance({ instance, active, onSelect }: { instance: InstanceVue; active: boolean; onSelect: () => void }) {
  const t = useT();
  const ton = tonAssiduite(instance.assiduite);
  const prochaine = instance.prochaine;
  return (
    <article
      onClick={onSelect}
      className={cn(
        "relative flex cursor-pointer flex-col gap-space-md overflow-hidden rounded-xl bg-surface-container-lowest p-space-xl shadow-xs transition-colors hover:bg-surface-container-low",
        active && "ring-2 ring-primary-container",
      )}
    >
      {active && <div className="absolute top-0 bottom-0 left-0 w-1.5 bg-primary-container" />}
      <header className="flex items-start gap-space-sm">
        <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg", active ? "bg-primary-container text-on-primary" : "bg-surface-container-low text-primary-container")}>
          <span className="material-symbols-outlined text-icon-lg">{instance.icone}</span>
        </span>
        <div className="flex min-w-0 flex-col">
          <div className="flex items-center gap-space-xs">
            <span className="tabular rounded bg-surface-container px-1.5 py-0.5 text-tiny font-semibold text-on-surface-variant">{instance.sigle}</span>
            <span className="truncate font-caption text-caption text-on-surface-variant">{instance.nature}</span>
          </div>
          <h3 className="mt-0.5 font-headline-sm text-regular leading-tight font-semibold text-primary">
            <button type="button" aria-pressed={active} onClick={onSelect} className="text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-container">
              {instance.nom}
            </button>
          </h3>
        </div>
      </header>

      <dl className="grid grid-cols-2 gap-x-space-md gap-y-space-sm">
        <Ligne libelle={t("Président")}>
          {instance.president.administrateur.civilite} {instance.president.administrateur.nom}
        </Ligne>
        <Ligne libelle={t("Secrétaire")}>{instance.secretaire}</Ligne>
        <Ligne libelle={t("Membres")}>
          <span className="tabular">{instance.membres.length}</span>{" "}
          <span className="font-normal text-on-surface-variant">
            dont <span className="tabular">{instance.independants}</span> {t("indép.")}
          </span>
        </Ligne>
        <Ligne libelle={t("Périodicité")}>{instance.periodicite}</Ligne>
        <Ligne libelle={t("Quorum statutaire")}>
          <span className="tabular">≥ {instance.quorum.seuil} %</span> <span className="font-normal text-on-surface-variant">{t("des membres")}</span>
        </Ligne>
        <Ligne libelle={t("Prochaine séance")}>
          {prochaine ? (
            <Link href={prochaine.href} onClick={(e) => e.stopPropagation()} className="tabular text-secondary underline-offset-2 hover:text-primary hover:underline">
              {prochaine.statut === "en-cours" ? t("En séance ce jour") : prochaine.dateLongue}
            </Link>
          ) : (
            <span className="font-normal text-on-surface-variant">{t("À planifier")}</span>
          )}
        </Ligne>
      </dl>

      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between font-caption text-caption">
          <span className="text-on-surface-variant">{t("Taux d'assiduité (12 mois)")}</span>
          <span className={cn("tabular font-semibold", ton.texte)}>{formatPct(instance.assiduite)} %</span>
        </div>
        <ProgressBar value={instance.assiduite} size="sm" barClassName={ton.barre} label={t("Assiduité {sigle}", { sigle: instance.sigle })} />
      </div>

      <footer className="-mx-space-xl mt-auto -mb-space-xl flex items-center justify-between gap-space-sm bg-surface-container-low/60 px-space-xl py-space-sm">
        <Link
          href={instance.charte.href}
          onClick={(e) => e.stopPropagation()}
          className="flex min-w-0 items-center gap-1 font-caption text-caption font-medium text-on-surface hover:text-primary"
          title={t(instance.charte.titre)}
        >
          <span className="material-symbols-outlined text-icon-sm text-primary">policy</span>
          <span className="tabular shrink-0">{instance.charte.code}</span>
          <span className="truncate text-on-surface-variant">{instance.charte.version}</span>
        </Link>
        <span
          className={cn(
            "shrink-0 rounded px-1.5 py-0.5 text-tiny font-semibold",
            instance.conformeIndependance ? "bg-secondary-fixed text-on-secondary-fixed-variant" : "bg-error-container text-on-error-container",
          )}
          title={t(instance.exigenceIndependance.libelle)}
        >
          {t("Indép. ≥ {formatPart}", { formatPart: formatPart(instance.exigenceIndependance.part) })}
        </span>
      </footer>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Espace                                                              */
/* ------------------------------------------------------------------ */

/** Alertes de mandats, cartes des instances et instance sélectionnée (composition, attributions, calendrier, évaluation). */
export function EspaceInstancesClient({ espace }: { espace: EspaceInstances }) {
  const t = useT();
  const [activeId, setActiveId] = useState<InstanceGouvernanceId>(espace.instanceActiveId);
  const detail = useRef<HTMLDivElement>(null);
  const active = espace.instances.find((i) => i.id === activeId) ?? espace.instances[0];

  const afficher = (id: InstanceGouvernanceId) => {
    setActiveId(id);
    detail.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <AlertesMandats alertes={espace.alertes} horizon={espace.horizonAlerteJours} onSelect={afficher} />

      <section aria-label={t("Instances statutaires")} className="grid grid-cols-1 gap-space-xl md:grid-cols-2 2xl:grid-cols-4">
        {espace.instances.map((instance) => (
          <CarteInstance key={instance.id} instance={instance} active={instance.id === active.id} onSelect={() => setActiveId(instance.id)} />
        ))}
      </section>

      <div ref={detail} className="flex scroll-mt-20 flex-col gap-space-xl">
        <CompositionInstance key={active.id} instance={active} administrateurs={espace.administrateurs} />
        <BlocsInstance instance={active} />
      </div>
    </>
  );
}
