"use client";

import { useState } from "react";
import { ToastButton, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { PointOrdreDuJour, Seance, TonAvatar, TonBadgeGouvernance } from "@/types/gouvernance";
import { Anneau, formatPct } from "./anneau";
import { useT } from "@/i18n/client";

const AVATARS: Record<TonAvatar, string> = {
  primaire: "bg-primary-container text-on-primary",
  teinte: "bg-surface-tint text-on-primary",
  neutre: "bg-surface-container-high text-on-surface-variant",
  secondaire: "bg-secondary text-on-primary",
  fort: "bg-surface-container-highest text-on-surface",
  attenue: "bg-surface-dim text-on-surface-variant",
};

const BADGES: Record<TonBadgeGouvernance, string> = {
  fixe: "bg-secondary-fixed text-on-secondary-fixed-variant",
  conteneur: "bg-secondary-container text-on-secondary-container",
  neutre: "bg-surface-container text-on-surface-variant",
};

const BOUTON_SECONDAIRE = "flex h-8 items-center gap-1 rounded bg-surface-container-low px-space-sm text-caption font-medium text-on-surface transition-colors hover:bg-surface-container";

function Point({ point }: { point: PointOrdreDuJour }) {
  const t = useT();
  const toast = useToast();
  const avecRapporteur = Boolean(point.rapporteur);
  return (
    <div className={cn("flex flex-col rounded-lg bg-surface-container-low p-space-md", avecRapporteur ? "gap-space-md" : "gap-space-sm")}>
      <div className="flex items-start justify-between gap-space-sm">
        <div className={cn("flex gap-space-sm", avecRapporteur ? "items-start" : "items-center")}>
          <span className={cn("tabular flex h-6 w-6 shrink-0 items-center justify-center rounded bg-primary-container text-caption font-semibold text-on-primary", avecRapporteur && "mt-0.5")}>
            {point.numero}
          </span>
          {point.rapporteur ? (
            <div className="flex flex-col">
              <h4 className="font-headline-sm text-body-lg leading-tight font-semibold text-on-surface">{t(point.titre)}</h4>
              <span className="mt-0.5 text-caption text-on-surface-variant">
                {t("Rapporteur :")} <strong className="font-semibold text-on-surface">{point.rapporteur.nom}</strong> • {point.rapporteur.complement}
              </span>
            </div>
          ) : (
            <h4 className="font-headline-sm text-body-lg font-semibold text-on-surface">{t(point.titre)}</h4>
          )}
        </div>
        <span className={cn("shrink-0 rounded px-2 py-0.5 text-mini font-semibold", BADGES[point.statutTon])}>{point.statut}</span>
      </div>

      {(point.document || point.vote) && (
        <div className="flex flex-wrap items-center gap-space-md pl-8 text-caption text-on-surface-variant">
          {point.document && (
            <div className="flex items-center gap-1">
              <span className="material-symbols-outlined text-icon-sm text-primary">description</span>
              <button
                type="button"
                className="font-medium text-on-surface underline hover:text-primary"
                onClick={() => toast({ title: "Ouverture du document", description: point.document?.nom, tone: "info" })}
              >
                {point.document.nom}
              </button>
              <span className="text-on-surface-variant">{point.document.mention}</span>
            </div>
          )}
          {point.vote && (
            <div className="flex items-center gap-1 font-medium text-secondary">
              <span className="material-symbols-outlined text-icon-sm">how_to_vote</span>
              <span>{point.vote}</span>
            </div>
          )}
        </div>
      )}

      {point.pieces.length > 0 && (
        <div className="flex flex-wrap items-center gap-space-sm pl-8">
          {point.pieces.map((f) => (
            <button
              key={f.nom}
              type="button"
              onClick={() => toast({ title: "Téléchargement de la pièce", description: `${f.nom} (${f.taille})`, tone: "info" })}
              className="flex items-center gap-1.5 rounded bg-surface-container-lowest px-2.5 py-1 text-caption text-on-surface shadow-xs"
            >
              <span className="material-symbols-outlined text-icon-sm text-primary">{f.icone}</span>
              <span>{f.nom}</span>
              <span className="text-tiny text-on-surface-variant">{f.taille}</span>
            </button>
          ))}
        </div>
      )}

      {point.decision && (
        <div className="ml-8 flex flex-col gap-space-sm rounded-lg bg-surface-container-lowest p-space-md shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-space-xs">
              <span className="rounded bg-primary px-1.5 py-0.5 text-tiny font-bold text-on-primary uppercase">{t("Décision {reference}", { reference: point.decision.reference })}</span>
              <span className="text-label-sm font-semibold text-primary">{t(point.decision.titre)}</span>
            </div>
            <span className="flex items-center gap-1 text-caption font-semibold text-secondary">
              <span className="material-symbols-outlined text-icon-sm">{point.decision.voteIcone}</span>
              {point.decision.vote}
            </span>
          </div>
          <p className="text-body-sm leading-normal text-on-surface">{t(point.decision.texte)}</p>
          <div className="grid grid-cols-1 gap-2 rounded bg-surface-container-low/50 p-2 pt-2 text-caption md:grid-cols-3">
            <div>
              <span className="text-on-surface-variant">{t("Porteur d'action :")}</span>
              <span className="ml-1 font-semibold text-on-surface">{point.decision.porteur}</span>
            </div>
            <div>
              <span className="text-on-surface-variant">{t("Échéance d'exécution :")}</span>
              <span className={cn("ml-1 font-semibold", point.decision.echeanceAlerte ? "text-error" : "text-on-surface")}>{point.decision.echeance}</span>
            </div>
            <div>
              <span className="text-on-surface-variant">{t("Statut d'application :")}</span>
              <span className="ml-1 font-semibold text-secondary">{point.decision.statutApplication}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Séance ouverte : en-tête, quorum, feuille de présence et ordre du jour. */
export function DetailSeance({ seance }: { seance: Seance }) {
  const t = useT();
  const [deroule, setDeroule] = useState(false);
  const quorum = seance.quorum.total ? (seance.quorum.presents / seance.quorum.total) * 100 : 0;
  const quorumAtteint = quorum >= seance.quorum.seuil;
  const premiers = seance.points.slice(0, seance.pointsVisibles);
  const suivants = seance.points.slice(seance.pointsVisibles);
  const debut = seance.pointsVisibles + 1;

  return (
    <div className="flex flex-col gap-space-lg rounded-lg bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="flex flex-col gap-space-md">
        <div className="flex flex-wrap items-center justify-between gap-space-sm">
          <div className="flex items-center gap-space-xs">
            <span className="rounded bg-secondary-fixed px-2 py-0.5 text-caption font-semibold text-on-secondary-fixed-variant">{seance.nature}</span>
            <span className="tabular rounded bg-surface-container px-2 py-0.5 text-caption font-medium text-on-surface-variant">{t("Réf : {reference}", { reference: seance.reference })}</span>
          </div>
          <div className="flex flex-wrap items-center gap-space-xs">
            <ToastButton toast={t("Téléchargement du dossier préparatoire")} toastDescription={seance.dossier} toastTone="info" className={BOUTON_SECONDAIRE}>
              <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">file_download</span>
              <span>{seance.dossier}</span>
            </ToastButton>
            <ToastButton toast={t("Procès-verbal généré")} toastDescription={t("Projet de PV {reference} prêt pour relecture.", { reference: seance.reference })} className={BOUTON_SECONDAIRE}>
              <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">history_edu</span>
              <span>{t("Générer le PV")}</span>
            </ToastButton>
            <ToastButton
              toast={t("PV figé et scellé")}
              toastDescription={t("Signature électronique qualifiée eIDAS et horodatage appliqués.")}
              className="flex h-8 items-center gap-1.5 rounded bg-primary-container px-space-md text-caption font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary"
            >
              <span className="material-symbols-outlined text-icon-sm">lock</span>
              <span>{t("Figer & sceller le PV (eIDAS)")}</span>
            </ToastButton>
          </div>
        </div>
        <h2 className="font-headline-md text-headline-md tracking-tight text-primary">{t(seance.titre)}</h2>
        <div className="grid grid-cols-2 gap-space-sm rounded-lg bg-surface-container-low p-space-md md:grid-cols-4">
          {[
            [t("Date & Plage horaire"), seance.plageHoraire, false],
            [t("Lieu & Dispositif"), seance.lieu, true],
            [t("Président de Séance"), seance.president, false],
            [t("Secrétaire de Séance"), seance.secretaire, false],
          ].map(([libelle, valeur, tronque]) => (
            <div key={String(libelle)} className="flex flex-col">
              <span className="font-caption text-caption text-on-surface-variant">{libelle}</span>
              <span className={cn("mt-0.5 font-label-md text-label-sm font-semibold text-on-surface", Boolean(tronque) && "truncate")}>{valeur}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-col justify-between gap-space-md rounded-lg bg-surface-container-lowest bg-linear-to-r from-surface-container-lowest via-surface-container-low/40 to-surface-container-lowest p-space-md shadow-xs md:flex-row md:items-center">
          <div className="flex items-center gap-space-md">
            <Anneau valeur={quorum} className="h-12 w-12" libelleClassName="font-label-md text-caption font-semibold text-primary" />
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-headline-sm text-body-lg font-semibold text-on-surface">
                  {quorumAtteint ? t("Quorum Statutaire Atteint : {v1} %", { v1: formatPct(quorum) }) : t("Quorum Statutaire : {v1} %", { v1: formatPct(quorum) })}
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded px-2 py-0.5 text-mini font-semibold",
                    quorumAtteint ? "bg-secondary-fixed text-on-secondary-fixed-variant" : "bg-surface-container-high text-on-surface",
                  )}
                >
                  <span className="material-symbols-outlined text-icon-xs">{quorumAtteint ? "verified" : "schedule"}</span>
                  {quorumAtteint ? t("Valide") : t("En attente")}
                </span>
              </div>
              <span className="font-caption text-caption text-on-surface-variant">
                {t("{presents} administrateurs sur {total} présents ou valablement représentés (Seuil statutaire requis : {seuil} %)", {
                  presents: seance.quorum.presents,
                  total: seance.quorum.total,
                  seuil: seance.quorum.seuil,
                })}
              </span>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-space-xs rounded bg-surface-container px-space-md py-1.5 font-caption text-caption text-on-surface-variant">
            <span className="material-symbols-outlined text-icon-sm text-primary">gavel</span>
            <span>{seance.quorum.reference}</span>
          </div>
        </div>
      </div>

      {seance.participants.length > 0 && (
        <div className="flex flex-col gap-space-sm pt-space-xs">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 font-label-md text-label-md font-semibold tracking-wider text-primary uppercase">
              <span className="material-symbols-outlined text-icon-md">how_to_reg</span>
              <span>{t("Feuille de présence & Émargement électronique ({length} inscrits)", { length: seance.participants.length })}</span>
            </h3>
            <span className="font-caption text-caption text-on-surface-variant">{t("Horodatage eIDAS qualifié")}</span>
          </div>
          <div className="grid grid-cols-1 gap-space-sm md:grid-cols-2 lg:grid-cols-3">
            {seance.participants.map((p) => (
              <div key={p.nom} className="flex items-start gap-space-sm rounded-lg bg-surface-container-low p-space-sm">
                <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-caption font-semibold", AVATARS[p.avatar])}>{p.initiales}</div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-label-sm font-semibold text-on-surface">{p.nom}</span>
                  <span className="truncate text-caption text-on-surface-variant">{p.role}</span>
                  <div className={cn("mt-1 flex items-center gap-1 text-mini font-medium", p.emargement.ton === "secondaire" ? "text-secondary" : "text-on-surface-variant")}>
                    <span className={cn("material-symbols-outlined text-icon-xs", p.emargement.iconePrimaire && "text-primary")}>{p.emargement.icone}</span>
                    <span>{t(p.emargement.texte)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-space-md pt-space-xs">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 font-label-md text-label-md font-semibold tracking-wider text-primary uppercase">
            <span className="material-symbols-outlined text-icon-md">format_list_numbered</span>
            <span>{t("Ordre du jour, Délibérations & Décisions actées ({length} points)", { length: seance.points.length })}</span>
          </h3>
          <ToastButton
            toast={t("Point incident ajouté")}
            toastDescription={t("Le point sera soumis au vote d'inscription en séance.")}
            className="flex items-center gap-1 text-label-sm font-medium text-secondary hover:text-primary"
          >
            <span className="material-symbols-outlined text-icon-sm">add</span>
            <span>{t("Ajouter un point incident")}</span>
          </ToastButton>
        </div>
        <div className="flex flex-col gap-space-md">
          {premiers.map((p) => (
            <Point key={p.numero} point={p} />
          ))}
          {deroule && suivants.map((p) => <Point key={p.numero} point={p} />)}
          {suivants.length > 0 && (
            <div className="flex items-center justify-between py-2 pl-8 text-body-sm text-on-surface-variant">
              <span className="text-caption font-medium italic">{deroule ? "" : `${suivants.length} autres points inscrits : ${suivants.map((p) => p.titre).join(", ")}.`}</span>
              <button type="button" aria-expanded={deroule} onClick={() => setDeroule((d) => !d)} className="flex items-center gap-0.5 text-caption font-semibold text-primary hover:underline">
                <span>
                  {deroule ? t("Replier") : t("Dérouler")} {t("les points {debut} à {length}", { debut, length: seance.points.length })}
                </span>
                <span className="material-symbols-outlined text-icon-sm">{deroule ? "expand_less" : "expand_more"}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
