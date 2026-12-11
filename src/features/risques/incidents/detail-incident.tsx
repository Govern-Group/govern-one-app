"use client";

import Link from "next/link";
import { Badge } from "@/components/ui";
import { PageBand, PageBody } from "@/components/layout/page";
import { cn } from "@/lib/cn";
import { formatMillionsFcfa } from "@/lib/format";
import type { ActionIncident } from "@/lib/api/risques-incidents-reels";
import type { IncidentDetaille, RegistreIncidents, StatutIncident } from "@/types/risques-incidents";
import { FilAriane } from "../commun";
import { BarreOnglets, FicheAOnglets, type OngletFiche, PanneauOnglet } from "../onglets-fiche";
import { BOUTON_SECONDAIRE } from "../vue-commune";
import { GRAVITE, STATUT_INCIDENT } from "./commun";
import { ClotureIncident, DeclarationsIncident, PiecesIncident, QualifierIncident, RattacherActionIncident, TraiterIncident } from "./incident-api";
import { useT } from "@/i18n/client";

const CARTE = "rounded-2xl border border-line bg-surface-container-lowest p-space-lg";
const TITRE = "text-body-lg font-semibold text-ink";
const LIEN = "inline-flex items-center gap-0.5 text-body-sm font-semibold text-primary-container hover:underline";

type Props = {
  incident: IncidentDetaille;
  suivi: RegistreIncidents["suivi"] | null;
  actions: ActionIncident[];
  /** Onglet ouvert au chargement (`?onglet=`). */
  initial: string;
};

const ETAPES: StatutIncident[] = ["declare", "analyse", "remediation", "clos"];

/** Page d’un incident : vue d’ensemble, actions correctives et pièces jointes. */
export function PageIncident({ incident, suivi, actions, initial }: Props) {
  const t = useT();
  const a = incident.api;
  const terminees = actions.filter((x) => x.terminee).length;
  const onglets: OngletFiche[] = [
    { id: "ensemble", libelle: "Vue d’ensemble", icone: "dashboard" },
    { id: "actions", libelle: "Actions correctives", icone: "task_alt", compte: a ? (actions.length ? `${terminees}/${actions.length}` : "0") : String(incident.mesures.length) },
    { id: "pieces", libelle: "Pièces jointes", icone: "attach_file", compte: a ? String(a.pieces.length) : undefined },
  ];
  const st = STATUT_INCIDENT[incident.statut];
  return (
    <FicheAOnglets initial={initial}>
      <PageBand className="border-b border-line bg-surface-container-lowest pt-space-lg lg:px-space-3xl">
        <div className="flex flex-col gap-space-md">
          <FilAriane courant={incident.id} liens={[{ libelle: "Incidents et pertes", href: "/risques/incidents" }]} />
          <div className="flex flex-col gap-space-md lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0 space-y-space-xs">
              <div className="flex flex-wrap items-center gap-space-sm">
                <span className="font-mono text-caption text-outline">{incident.id}</span>
                <Badge tone={GRAVITE[incident.gravite].ton} size="sm">
                  {t("Gravité :")} {a ? a.graviteLibelle : t(GRAVITE[incident.gravite].libelle)}
                </Badge>
                <Badge tone={st.ton} icon={st.icone} size="sm">
                  {a?.statutApi === "closure-proposed" ? t("Clôture proposée") : t(st.libelle)}
                </Badge>
                {a?.sensible && (
                  <Badge tone="muted" icon="lock" size="sm">
                    {t("Sensible")}
                  </Badge>
                )}
                {a?.donneesPersonnelles && (
                  <Badge tone="info" icon="person" size="sm">
                    {t("Données personnelles")}
                  </Badge>
                )}
              </div>
              <h1 className="text-headline-lg font-bold tracking-tight text-forest-darker">{t(incident.titre)}</h1>
              <p className="text-body-sm text-on-surface-variant">
                {[t(incident.categorieLibelle), incident.entiteLibelle, t("survenu le {d}", { d: incident.survenance })].filter(Boolean).join(" · ")}
              </p>
            </div>
            {incident.risqueId && (
              <div className="flex shrink-0 flex-wrap items-center gap-space-sm">
                <Link href={`/risques/${incident.risqueId}`} className={BOUTON_SECONDAIRE}>
                  <span className="material-symbols-outlined text-icon-md text-secondary">open_in_new</span>
                  <span>
                    {t("Fiche du risque")} {incident.risqueReference ?? incident.risqueId}
                  </span>
                </Link>
              </div>
            )}
          </div>
          <BarreOnglets onglets={onglets} />
        </div>
      </PageBand>

      <PageBody className="gap-space-lg lg:px-space-3xl">
        <PanneauOnglet id="ensemble">
          <VueEnsemble incident={incident} suivi={suivi} actions={actions} />
        </PanneauOnglet>
        <PanneauOnglet id="actions">
          <Actions incident={incident} suivi={suivi} actions={actions} />
        </PanneauOnglet>
        <PanneauOnglet id="pieces">
          <Pieces incident={incident} />
        </PanneauOnglet>
      </PageBody>
    </FicheAOnglets>
  );
}

/** Frise des quatre étapes, datée quand c’est possible. */
function Frise({ incident, actions }: { incident: IncidentDetaille; actions: ActionIncident[] }) {
  const t = useT();
  const rang = ETAPES.indexOf(incident.statut);
  const c = incident.api?.cloture;
  const details = [
    t("Survenu le {s}, détecté le {d}", { s: incident.survenance, d: incident.detection }),
    incident.causes ? t("Gravité et causes qualifiées") : t("Gravité et causes à qualifier"),
    actions.length || incident.api?.actions.length ? t("{n} action(s) corrective(s)", { n: actions.length || incident.api?.actions.length || 0 }) : t("Actions correctives à engager"),
    c?.valideePar
      ? t("Clôture validée par {p}", { p: c.valideePar })
      : c
        ? t("Proposée par {p}, à valider par une autre personne", { p: c.proposePar })
        : t("Validée par une autre personne que le qualificateur"),
  ];
  return (
    <ol className={cn(CARTE, "grid grid-cols-1 gap-space-md sm:grid-cols-4")}>
      {ETAPES.map((e, k) => {
        const fait = k < rang || incident.statut === "clos";
        const courant = k === rang && incident.statut !== "clos";
        return (
          <li key={e} className="flex flex-col gap-space-xs">
            <div className="flex items-center gap-space-xs">
              <span
                aria-hidden
                className={cn("material-symbols-outlined text-icon-lg", fait || courant ? "text-primary-container" : "text-outline-variant")}
                style={fait ? { fontVariationSettings: "'FILL' 1" } : undefined}
              >
                {fait ? "check_circle" : courant ? "radio_button_checked" : "radio_button_unchecked"}
              </span>
              <span className={cn("h-0.5 flex-1 rounded-full", fait ? "bg-primary-container" : "bg-surface-container-high")} />
            </div>
            <p className={cn("text-body-sm", courant ? "font-semibold text-ink" : fait ? "text-ink" : "text-on-surface-variant")}>{t(STATUT_INCIDENT[e].libelle)}</p>
            <p className="text-caption text-on-surface-variant">{fait || courant ? details[k] : "—"}</p>
          </li>
        );
      })}
    </ol>
  );
}

function VueEnsemble({ incident, suivi, actions }: { incident: IncidentDetaille; suivi: RegistreIncidents["suivi"] | null; actions: ActionIncident[] }) {
  const t = useT();
  const a = incident.api;
  const causes = incident.causes
    .split(" ; ")
    .map((x) => x.trim())
    .filter(Boolean);
  const infos: [string, string][] = [
    [t("Survenance"), incident.survenance],
    [t("Détection"), incident.detection],
    [a ? t("Processus") : t("Ligne métier"), (a ? a.processus : incident.ligneMetier) || "—"],
    [t("Entité"), incident.entiteLibelle || "—"],
    [t("Catégorie"), t(incident.categorieLibelle) || "—"],
    [t("Déclaré par"), incident.declarant.nom],
  ];
  return (
    <>
      <Frise incident={incident} actions={actions} />
      <div className="grid grid-cols-1 items-start gap-space-lg xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex flex-col gap-space-lg">
          {a && suivi && a.statutApi === "declared" && <QualifierIncident incidentId={a.id} gravites={suivi.gravites[incident.entite] ?? []} risques={suivi.risques} />}
          {a && a.statutApi === "qualified" && <TraiterIncident incidentId={a.id} />}

          <section className={CARTE}>
            <h2 className={TITRE}>{t("Ce qui s’est passé")}</h2>
            <p className="mt-space-sm text-body-md whitespace-pre-line text-on-surface">{t(incident.description) || "—"}</p>
          </section>

          <section className={CARTE}>
            <h2 className={TITRE}>{t("Qualification")}</h2>
            <dl className="mt-space-sm grid grid-cols-1 gap-space-md sm:grid-cols-2">
              <div>
                <dt className="text-caption text-outline">{t("Gravité")}</dt>
                <dd className="mt-0.5 text-body-sm font-semibold text-ink">{a ? a.graviteLibelle : t(GRAVITE[incident.gravite].libelle)}</dd>
              </div>
              <div>
                <dt className="text-caption text-outline">{t("Risque lié")}</dt>
                <dd className="mt-0.5 text-body-sm">
                  {incident.risqueId ? (
                    <Link href={`/risques/${incident.risqueId}`} className="font-semibold text-primary-container hover:underline">
                      {incident.risqueReference ?? incident.risqueId}
                      {incident.risqueLibelle && ` · ${incident.risqueLibelle}`}
                    </Link>
                  ) : (
                    <span className="text-on-surface-variant">{t("Aucun risque lié")}</span>
                  )}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-caption text-outline">{t("Causes")}</dt>
                {causes.length ? (
                  <dd className="mt-0.5">
                    <ul className="list-disc space-y-0.5 pl-space-md text-body-sm text-on-surface">
                      {causes.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </dd>
                ) : (
                  <dd className="mt-0.5 text-body-sm text-on-surface-variant">{t("Non qualifié : causes à documenter.")}</dd>
                )}
              </div>
            </dl>
          </section>

          <section className={CARTE}>
            <h2 className={TITRE}>{t("Pertes")}</h2>
            {incident.perteBrute > 0 ? (
              <dl className="mt-space-sm grid grid-cols-3 gap-space-md">
                {(
                  [
                    [t("Brute"), incident.perteBrute, "text-ink"],
                    [t("Récupérée"), incident.recuperation, "text-secondary"],
                    [t("Nette"), incident.perteNette, "text-ink"],
                  ] as const
                ).map(([libelle, montant, couleur]) => (
                  <div key={libelle}>
                    <dt className="text-caption text-outline">{libelle}</dt>
                    <dd className={cn("text-body-lg font-bold tabular", couleur)}>{formatMillionsFcfa(montant)}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-space-xs text-body-sm text-on-surface-variant">{t("Aucune perte chiffrée pour cet incident.")}</p>
            )}
          </section>

          {a && <ClotureIncident incident={a} />}
        </div>

        <div className="flex flex-col gap-space-lg">
          {a ? (
            <DeclarationsIncident incident={a} />
          ) : (
            incident.declarationRegulateur && (
              <section className="flex items-start gap-space-sm rounded-2xl border border-error/30 bg-error-container/30 p-space-lg text-body-sm text-ink">
                <span aria-hidden className="material-symbols-outlined text-icon-md text-error">
                  account_balance
                </span>
                {incident.declarationRegulateur}
              </section>
            )
          )}
          <section className={CARTE}>
            <h2 className={TITRE}>{t("Informations")}</h2>
            <dl className="mt-space-sm flex flex-col gap-space-sm">
              {infos.map(([terme, valeur]) => (
                <div key={terme} className="flex items-baseline justify-between gap-space-md">
                  <dt className="text-caption text-outline">{terme}</dt>
                  <dd className="text-right text-body-sm text-ink tabular">{valeur}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </>
  );
}

const TON_ACTION = (x: ActionIncident) => (x.terminee ? "success" : x.statut === "Bloquée" ? "danger" : x.statut === "Annulée" ? "muted" : "info");

function Actions({ incident, suivi, actions }: { incident: IncidentDetaille; suivi: RegistreIncidents["suivi"] | null; actions: ActionIncident[] }) {
  const t = useT();
  const a = incident.api;
  const peutRattacher = a?.statutApi === "treating";
  const terminees = actions.filter((x) => x.terminee).length;
  return (
    <div className="grid grid-cols-1 items-start gap-space-lg xl:grid-cols-[minmax(0,1fr)_24rem]">
      <section className="overflow-hidden rounded-2xl border border-line bg-surface-container-lowest">
        <div className="flex flex-wrap items-center gap-space-sm border-b border-surface-container px-space-lg py-space-md">
          <h2 className={cn(TITRE, "flex-1")}>
            {a ? (actions.length ? t("{n} action(s) sur {total} terminée(s)", { n: terminees, total: actions.length }) : t("Actions correctives")) : t("Mesures correctives")}
          </h2>
          {a && peutRattacher && suivi && (
            <RattacherActionIncident
              incident={a}
              actions={suivi.actions}
              declencheur={(o) => (
                <button type="button" className={BOUTON_SECONDAIRE} onClick={o}>
                  <span className="material-symbols-outlined text-icon-md text-secondary">add_link</span>
                  <span>{t("Rattacher une action")}</span>
                </button>
              )}
            />
          )}
        </div>
        {a ? (
          actions.length ? (
            <ul className="divide-y divide-surface-container">
              {actions.map((x) => (
                <li key={x.id} className="grid grid-cols-1 items-center gap-space-sm px-space-lg py-space-md text-body-sm sm:grid-cols-[minmax(0,1fr)_10rem_7rem_9rem_auto]">
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">{x.titre}</p>
                    <p className="font-mono text-caption text-outline">
                      {x.reference}
                      {x.priorite && <span className="font-sans"> · {t("priorité {p}", { p: t(x.priorite) })}</span>}
                    </p>
                  </div>
                  <span className="text-on-surface-variant">{x.responsable}</span>
                  <span className="text-on-surface-variant tabular">{x.echeance || "—"}</span>
                  <div>
                    <div className="flex justify-between text-caption text-on-surface-variant">
                      <span>{t("Avancement")}</span>
                      <span className="font-semibold text-ink tabular">{x.avancement} %</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-container">
                      <span className="block h-1.5 rounded-full bg-primary-container" style={{ width: `${x.avancement}%` }} />
                    </div>
                  </div>
                  <span className="justify-self-start sm:justify-self-end">
                    <Badge tone={TON_ACTION(x)} size="sm">
                      {t(x.statut)}
                    </Badge>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center gap-space-xs px-space-lg py-space-xl text-center text-body-sm text-on-surface-variant">
              <span aria-hidden className="material-symbols-outlined text-icon-xl text-outline">
                task_alt
              </span>
              {peutRattacher
                ? t("Aucune action rattachée pour l’instant.")
                : a.statutApi === "declared" || a.statutApi === "qualified"
                  ? t("Les actions se rattachent une fois l’incident qualifié et passé En traitement.")
                  : t("Aucune action rattachée.")}
            </div>
          )
        ) : incident.mesures.length ? (
          <ul className="divide-y divide-surface-container">
            {incident.mesures.map((m) => (
              <li key={m} className="flex items-start gap-space-sm px-space-lg py-space-md text-body-sm text-on-surface">
                <span aria-hidden className="material-symbols-outlined text-icon-md text-secondary">
                  check_small
                </span>
                {m}
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-space-lg py-space-xl text-center text-body-sm text-on-surface-variant">{t("Aucune mesure corrective.")}</p>
        )}
      </section>
      <section className={CARTE}>
        <h2 className="text-body-md font-semibold text-ink">{t("Bon à savoir")}</h2>
        <ul className="mt-space-sm list-disc space-y-space-xs pl-space-md text-body-sm text-on-surface-variant">
          <li>{t("Une action se suit dans Mes actions : son responsable y met à jour l’avancement.")}</li>
          <li>{t("Une même action peut corriger plusieurs incidents.")}</li>
          <li>{t("Proposez la clôture quand les actions sont terminées, avec la cause racine et le retour d’expérience.")}</li>
        </ul>
        <Link href="/actions" className={cn(LIEN, "mt-space-md")}>
          {t("Ouvrir Mes actions")}
          <span aria-hidden className="material-symbols-outlined text-icon-sm">
            arrow_forward
          </span>
        </Link>
      </section>
    </div>
  );
}

function Pieces({ incident }: { incident: IncidentDetaille }) {
  const t = useT();
  return (
    <div className="grid grid-cols-1 items-start gap-space-lg xl:grid-cols-[minmax(0,1fr)_24rem]">
      {incident.api ? (
        <PiecesIncident incident={incident.api} />
      ) : (
        <section className={CARTE}>
          <h2 className={TITRE}>{t("Pièces jointes")}</h2>
          <p className="mt-space-xs text-body-sm text-on-surface-variant">{t("Aucune pièce jointe.")}</p>
        </section>
      )}
      <section className={CARTE}>
        <h2 className="text-body-md font-semibold text-ink">{t("Bon à savoir")}</h2>
        <ul className="mt-space-sm list-disc space-y-space-xs pl-space-md text-body-sm text-on-surface-variant">
          <li>{t("Une pièce jointe ne peut plus être supprimée : elle fait partie du dossier de preuve.")}</li>
          <li>{t("Incident sensible : seules les personnes autorisées voient et téléchargent les pièces.")}</li>
          <li>{t("Évitez d’y mettre des données personnelles qui ne sont pas nécessaires.")}</li>
        </ul>
      </section>
    </div>
  );
}
