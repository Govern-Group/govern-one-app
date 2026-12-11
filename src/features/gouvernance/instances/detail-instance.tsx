"use client";

import Link from "next/link";
import { useState } from "react";
import { ProgressBar } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Administrateur, InstanceVue } from "@/types/gouvernance-instances";
import { formatPct } from "../anneau";
import { AGREMENTS, BOUTON_PETIT, formatNote, formatPart, QUALITES, STATUTS_CALENDRIER, STATUTS_RECOMMANDATION, tonAssiduite, tonEcheance } from "./commun";
import { ModaleComposition } from "./modales";
import { useT } from "@/i18n/client";

const CARTE = "flex flex-col gap-space-md rounded-xl bg-surface-container-lowest p-space-xl shadow-xs";
const TITRE_BLOC = "flex items-center gap-space-xs font-headline-sm text-body-lg font-semibold text-on-surface";
const ENTETE = "px-space-sm py-space-sm text-left font-caption text-caption font-semibold tracking-wider text-on-surface-variant uppercase";

/* ------------------------------------------------------------------ */
/* Composition détaillée                                               */
/* ------------------------------------------------------------------ */

/** En-tête de l'instance sélectionnée et tableau de composition. */
export function CompositionInstance({ instance, administrateurs }: { instance: InstanceVue; administrateurs: Administrateur[] }) {
  const trad = useT();
  const [modale, setModale] = useState(false);
  const synthese: [string, string][] = [
    ["Président", `${instance.president.administrateur.civilite} ${instance.president.administrateur.nom}`],
    ["Secrétaire", instance.secretaire],
    ["Quorum statutaire", `≥ ${instance.quorum.seuil} % · ${instance.quorum.reference}`],
    ["Règle de majorité", instance.majorite],
  ];

  return (
    <section aria-labelledby="instance-active" className={CARTE}>
      <div className="flex flex-col justify-between gap-space-md lg:flex-row lg:items-start">
        <div className="flex min-w-0 items-start gap-space-md">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary-container text-on-primary">
            <span className="material-symbols-outlined text-icon-xl">{instance.icone}</span>
          </span>
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-space-xs">
              <span className="rounded bg-secondary-fixed px-2 py-0.5 text-caption font-semibold text-on-secondary-fixed-variant">{instance.nature}</span>
              <span className="tabular rounded bg-surface-container px-2 py-0.5 text-caption font-medium text-on-surface-variant">{trad("Sigle : {sigle}", { sigle: instance.sigle })}</span>
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded px-2 py-0.5 text-caption font-semibold",
                  instance.conformeIndependance ? "bg-success-tint text-success" : "bg-danger-tint text-danger",
                )}
              >
                <span className="material-symbols-outlined text-icon-xs">{instance.conformeIndependance ? "verified" : "error"}</span>
                {instance.conformeIndependance ? trad("Composition conforme") : trad("Composition non conforme")}
              </span>
            </div>
            <h2 id="instance-active" className="font-headline-md text-headline-md tracking-tight text-primary">
              {instance.nom}
            </h2>
            <p className="font-caption text-caption text-on-surface-variant">{instance.fondement}</p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-space-xs">
          <Link href={instance.prochaine?.href ?? "/gouvernance/reunions"} className={BOUTON_PETIT}>
            <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">event_note</span>
            {trad("Séances de l'instance")}
          </Link>
          <button
            type="button"
            onClick={() => setModale(true)}
            className="flex h-8 items-center gap-1.5 rounded bg-primary-container px-space-md text-caption font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary"
          >
            <span className="material-symbols-outlined text-icon-sm">group_add</span>
            {trad("Modifier la composition")}
          </button>
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-space-sm rounded-lg bg-surface-container-low p-space-md sm:grid-cols-2 xl:grid-cols-4">
        {synthese.map(([libelle, valeur]) => (
          <div key={libelle} className="flex min-w-0 flex-col">
            <dt className="font-caption text-caption text-on-surface-variant">{libelle}</dt>
            <dd className="mt-0.5 text-label-sm font-semibold text-on-surface">{valeur}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-wrap items-baseline justify-between gap-space-sm">
        <h3 className={TITRE_BLOC}>
          <span className="material-symbols-outlined text-icon-md text-primary">groups</span>
          {trad("Composition")}
          <span className="tabular font-body-sm text-body-sm font-normal text-on-surface-variant">
            {trad("· {length} membres, {independants} indépendants ({formatPct} %)", {
              length: instance.membres.length,
              independants: instance.independants,
              formatPct: formatPct(instance.partIndependants * 100),
            })}
          </span>
        </h3>
        <span className="font-caption text-caption text-on-surface-variant">
          {trad("Exigence : {v1} (≥ {formatPart})", { v1: instance.exigenceIndependance.libelle.toLowerCase(), formatPart: formatPart(instance.exigenceIndependance.part) })}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-200 border-collapse text-body-sm">
          <thead>
            <tr className="border-b border-line bg-surface-container-low/60">
              <th scope="col" className={ENTETE}>
                {trad("Membre")}
              </th>
              <th scope="col" className={ENTETE}>
                {trad("Qualité")}
              </th>
              <th scope="col" className={ENTETE}>
                {trad("Rôle")}
              </th>
              <th scope="col" className={ENTETE}>
                {trad("Mandat d'administrateur")}
              </th>
              <th scope="col" className={ENTETE}>
                {trad("Assiduité")}
              </th>
              <th scope="col" className={ENTETE}>
                {trad("Compétences")}
              </th>
            </tr>
          </thead>
          <tbody>
            {instance.membres.map((m) => {
              const a = m.administrateur;
              const agrement = AGREMENTS[a.agrement];
              const ton = m.assiduite === null ? null : tonAssiduite(m.assiduite);
              return (
                <tr key={a.id} className="border-b border-line align-top last:border-b-0 hover:bg-surface-container-low/50">
                  <td className="px-space-sm py-space-sm">
                    <div className="flex items-start gap-space-sm">
                      <span
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-label-sm font-semibold",
                          m.role === "president" ? "bg-primary-container text-on-primary" : "bg-surface-container-high text-on-surface",
                        )}
                      >
                        {a.initiales}
                      </span>
                      <div className="flex min-w-0 flex-col">
                        <span className="font-semibold text-on-surface">
                          {a.civilite} {a.nom}
                        </span>
                        <span className="text-caption text-on-surface-variant">{a.fonction}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-space-sm py-space-sm">
                    <div className="flex flex-col items-start gap-1">
                      <span className={cn("rounded px-1.5 py-0.5 text-tiny font-semibold", QUALITES[a.qualite].classes)}>{trad(QUALITES[a.qualite].libelle)}</span>
                      <span className={cn("flex items-center gap-0.5 text-caption whitespace-nowrap", agrement.classes)}>
                        <span className="material-symbols-outlined text-icon-xs">{agrement.icone}</span>
                        {trad(agrement.libelle)}
                      </span>
                    </div>
                  </td>
                  <td className="px-space-sm py-space-sm">
                    <div className="flex flex-col">
                      <span className={cn("font-semibold", m.role === "president" ? "text-primary" : "text-on-surface")}>{m.role === "president" ? trad("Président(e)") : trad("Membre")}</span>
                      <span className="tabular text-caption whitespace-nowrap text-on-surface-variant">{trad("depuis le {designationTexte}", { designationTexte: m.designationTexte })}</span>
                    </div>
                  </td>
                  <td className="px-space-sm py-space-sm">
                    <div className="flex flex-col gap-0.5">
                      <span className="tabular text-caption whitespace-nowrap text-on-surface-variant">{trad("Nommé(e) le {nominationTexte}", { nominationTexte: m.nominationTexte })}</span>
                      <span className="flex flex-wrap items-center gap-1">
                        <span className="tabular font-semibold whitespace-nowrap text-on-surface">{trad("Fin : {finMandatTexte}", { finMandatTexte: m.finMandatTexte })}</span>
                        {m.joursAvantFin <= 365 && <span className={cn("tabular rounded px-1 py-0.5 text-tiny font-semibold", tonEcheance(m.joursAvantFin))}>J-{m.joursAvantFin}</span>}
                      </span>
                    </div>
                  </td>
                  <td className="px-space-sm py-space-sm">
                    {ton && m.assiduite !== null ? (
                      <div className="flex w-28 flex-col gap-1">
                        <div className="flex items-center justify-between text-caption">
                          <span className="tabular text-on-surface-variant">
                            {m.presences}/{m.convocations}
                          </span>
                          <span className={cn("tabular font-semibold", ton.texte)}>{formatPct(m.assiduite)} %</span>
                        </div>
                        <ProgressBar value={m.assiduite} size="xs" barClassName={ton.barre} label={trad("Assiduité {nom}", { nom: a.nom })} />
                      </div>
                    ) : (
                      <span className="text-caption text-on-surface-variant">{trad("Aucune séance")}</span>
                    )}
                  </td>
                  <td className="px-space-sm py-space-sm">
                    <div className="flex flex-wrap gap-1">
                      {a.competences.map((c) => (
                        <span key={c} className="rounded bg-surface-container px-1.5 py-0.5 text-tiny font-medium text-on-surface-variant">
                          {c}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center gap-x-space-md gap-y-1 rounded-lg bg-surface-container-low/60 px-space-md py-space-sm text-caption text-on-surface-variant">
        <span className="flex items-center gap-1 font-semibold text-on-surface">
          <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">record_voice_over</span>
          {trad("Invités permanents :")}
        </span>
        {instance.invites.map((i) => (
          <span key={i.nom}>
            <strong className="font-semibold text-on-surface">{i.nom}</strong> · {i.fonction}
          </span>
        ))}
      </div>

      <ModaleComposition instance={instance} administrateurs={administrateurs} ouverte={modale} onFermer={() => setModale(false)} />
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Attributions, calendrier, évaluation                                */
/* ------------------------------------------------------------------ */

/** Attributions et textes de référence, calendrier annuel et évaluation de l'instance sélectionnée. */
export function BlocsInstance({ instance }: { instance: InstanceVue }) {
  const trad = useT();
  const ev = instance.evaluation;
  return (
    <div className="grid grid-cols-1 items-start gap-space-xl lg:grid-cols-2 2xl:grid-cols-3">
      <section aria-labelledby="attributions" className={CARTE}>
        <h3 id="attributions" className={TITRE_BLOC}>
          <span className="material-symbols-outlined text-icon-md text-primary">gavel</span>
          {trad("Attributions")}
        </h3>
        <ol className="flex flex-col gap-space-sm">
          {instance.attributions.map((t, i) => (
            <li key={t} className="flex items-start gap-space-sm text-body-sm text-on-surface">
              <span className="tabular flex h-5 w-5 shrink-0 items-center justify-center rounded bg-surface-container text-tiny font-semibold text-on-surface-variant">{i + 1}</span>
              <span>{t}</span>
            </li>
          ))}
        </ol>
        <div className="flex flex-col gap-space-xs border-t border-line pt-space-md">
          <span className="font-caption text-caption font-semibold tracking-wider text-on-surface-variant uppercase">{trad("Textes de référence")}</span>
          {instance.referentiels.map((r, i) => (
            <Link key={r.code} href={r.href} className="group flex items-center gap-space-sm rounded-lg bg-surface-container-low px-space-sm py-1.5 transition-colors hover:bg-surface-container">
              <span className="material-symbols-outlined text-icon-sm text-primary">{i === 0 ? "menu_book" : "policy"}</span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-label-sm font-medium text-on-surface group-hover:text-primary">{trad(r.titre)}</span>
                <span className="tabular text-caption text-on-surface-variant">
                  {r.code} • {r.version} • {r.statut}
                  {i === 0 && trad(" • Charte de l'instance")}
                </span>
              </span>
              <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">arrow_forward</span>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="calendrier" className={CARTE}>
        <div className="flex items-center justify-between gap-space-sm">
          <h3 id="calendrier" className={TITRE_BLOC}>
            <span className="material-symbols-outlined text-icon-md text-primary">calendar_month</span>
            {trad("Calendrier 2025")}
          </h3>
          <span className="tabular font-caption text-caption text-on-surface-variant">
            {trad("{length} séances • min. {seancesMinimum}/an", { length: instance.calendrier.length, seancesMinimum: instance.seancesMinimum })}
          </span>
        </div>
        <ul className="flex flex-col gap-space-xs">
          {instance.calendrier.map((s) => {
            const statut = STATUTS_CALENDRIER[s.statut];
            return (
              <li key={s.reference}>
                <Link
                  href={s.href}
                  className={cn(
                    "group flex items-center gap-space-sm rounded-lg px-space-sm py-space-sm transition-colors hover:bg-surface-container",
                    s.statut === "en-cours" ? "bg-secondary-fixed/40" : "bg-surface-container-low",
                  )}
                >
                  <span className="flex w-12 shrink-0 flex-col items-center rounded bg-surface-container-lowest py-0.5 shadow-xs">
                    <span className="tabular text-label-sm leading-tight font-semibold text-primary">{s.dateCourte.split(" ")[0]}</span>
                    <span className="text-tiny text-on-surface-variant">{s.dateCourte.split(" ").slice(1).join(" ")}</span>
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-label-sm font-medium text-on-surface group-hover:text-primary">{trad(s.libelle)}</span>
                    <span className="tabular text-caption text-on-surface-variant">
                      {s.reference}
                      {s.nature === "extraordinaire" && trad(" • Extraordinaire")}
                      {s.seanceId && trad(" • Dossier instruit")}
                    </span>
                  </span>
                  <span className={cn("shrink-0 rounded px-1.5 py-0.5 text-tiny font-semibold", statut.classes)}>{trad(statut.libelle)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link href="/gouvernance/reunions" className="flex items-center gap-1 self-start text-caption font-semibold text-secondary hover:text-primary hover:underline">
          {trad("Ouvrir l'espace Réunions & Séances")}
          <span className="material-symbols-outlined text-icon-sm">arrow_forward</span>
        </Link>
      </section>

      <section aria-labelledby="evaluation" className={cn(CARTE, "lg:col-span-2 2xl:col-span-1")}>
        <div className="flex items-start justify-between gap-space-sm">
          <div className="flex flex-col">
            <h3 id="evaluation" className={TITRE_BLOC}>
              <span className="material-symbols-outlined text-icon-md text-primary">rate_review</span>
              {trad("Évaluation annuelle")}
            </h3>
            <span className="font-caption text-caption text-on-surface-variant">
              {trad("{exercice} • restituée le", { exercice: ev.exercice })} <span className="tabular">{ev.dateTexte}</span>
            </span>
          </div>
          <div className="flex shrink-0 items-baseline gap-0.5">
            <span className="tabular font-headline-md text-headline-md font-semibold text-primary">{formatNote(ev.moyenne)}</span>
            <span className="tabular text-caption text-on-surface-variant">/ 5</span>
          </div>
        </div>
        <p className="rounded-lg bg-surface-container-low px-space-sm py-1.5 text-caption text-on-surface-variant">
          {ev.methode} · {ev.evaluateur}
        </p>
        <ul className="flex flex-col gap-space-sm">
          {ev.criteres.map((c) => (
            <li key={c.libelle} className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-space-sm text-caption">
                <span className="text-on-surface">{trad(c.libelle)}</span>
                <span className="tabular font-semibold text-on-surface">{formatNote(c.note)}</span>
              </div>
              <ProgressBar value={(c.note / 5) * 100} size="xs" barClassName={c.note >= 3.5 ? "bg-secondary" : "bg-warning"} label={trad(c.libelle)} />
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-space-xs border-t border-line pt-space-md">
          <span className="font-caption text-caption font-semibold tracking-wider text-on-surface-variant uppercase">{trad("Plan d'amélioration")}</span>
          {ev.recommandations.map((r) => (
            <div key={r.texte} className="flex items-start justify-between gap-space-sm text-body-sm text-on-surface">
              <span>{trad(r.texte)}</span>
              <span className={cn("shrink-0 rounded px-1.5 py-0.5 text-tiny font-semibold", STATUTS_RECOMMANDATION[r.statut].classes)}>{trad(STATUTS_RECOMMANDATION[r.statut].libelle)}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-space-sm">
          <span className="font-caption text-caption text-on-surface-variant">{trad("Prochaine : {prochaine}", { prochaine: ev.prochaine })}</span>
          <Link href="/actions" className="flex items-center gap-1 text-caption font-semibold text-secondary hover:text-primary hover:underline">
            {trad("Suivre dans Mes actions")}
            <span className="material-symbols-outlined text-icon-sm">arrow_forward</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
