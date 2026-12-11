"use client";

import { useState, useTransition } from "react";
import { Avatar, Badge, Select, Textarea } from "@/components/ui";
import { cn } from "@/lib/cn";
import { type Brut, id as idDe, iso, jour, liste, nombre, objet, premier, texte } from "@/lib/api/brut";
import type { InstancesApi } from "@/lib/api/gouvernance-reelle";
import { Carte, Statut, Tableau, Vide } from "@/features/commun/blocs-module";
import { Op, optionsPersonnes } from "@/features/commun/operation-champs";
import { Panneau, usePanneau } from "@/features/commun/panneau";
import { BOUTON_OPERATION } from "@/features/risques/operation";
import { comparerRegles, lireHistoriqueMandat, lireInstance, operationGouvernance as action, simulerRegle } from "./actions-gouvernance";
import { dateEtHeure, FONCTIONS, lib, MODES_SEANCE, nomDe, OUI_NON, PERIODICITES, TYPES_INSTANCE } from "./options-api";
import { CARTE_G, initiales, LIEN_G, PileAvatars, PremiersPas, TITRE_G } from "./elements-api";
import { useT } from "@/i18n/client";

const EXEMPLE_REGLE = JSON.stringify({ quorum: { type: "ratio", value: 0.5 }, majority: { type: "simple" }, presidentCastingVote: true }, null, 2);
const EXEMPLE_SIMULATION = JSON.stringify(
  {
    voters: [
      { weight: 1, present: true, vote: "for", president: true },
      { weight: 1, present: true, vote: "against" },
      { weight: 1, present: false },
    ],
  },
  null,
  2,
);

const ICONES_TYPE: Record<string, string> = { board: "account_balance", committee: "groups", assembly: "how_to_vote", other: "diversity_3" };
const TEINTES = ["bg-forest-tint text-forest", "bg-info-tint text-info", "bg-warning-tint text-warning", "bg-danger-tint text-danger"];
const ecartJours = (de: string, a: string) => Math.round((Date.parse(a) - Date.parse(de)) / 86_400_000);

/** Actions de l’onglet, posées dans le bandeau de la page (et dans la page d’accueil d’un onglet vide). */
export function ActionsInstancesApi({ donnees }: { donnees: InstancesApi }) {
  const t = useT();
  const optEntites = donnees.entites.map((e) => ({ value: e.id, label: e.nom }));
  const creer = (
    <Op
      op="instance-creer"
      titre={t("Créer une instance")}
      envoi="Créer une instance"
      bouton={t("Nouvelle instance")}
      icone="add"
      principal
      action={action}
      etapes={[
        {
          id: "identite",
          label: "Identité",
          description: "Nom, code et entité de l’instance.",
          champs: [
            { nom: "name", label: t("Nom"), requis: true },
            { nom: "code", label: t("Code"), requis: true, aide: t("Ex. : CA, COMEX, CAR.") },
            { nom: "entityId", label: t("Entité"), type: "choix", options: optEntites, requis: true },
          ],
        },
        {
          id: "fonctionnement",
          label: "Fonctionnement",
          description: "Type, périodicité et texte fondateur.",
          champs: [
            { nom: "type", label: t("Type"), type: "choix", options: TYPES_INSTANCE },
            { nom: "periodicity", label: t("Périodicité"), type: "choix", options: PERIODICITES, defaut: "quarterly" },
            { nom: "origin", label: t("Texte fondateur"), aide: t("Statuts, règlement intérieur…") },
          ],
        },
      ]}
    />
  );
  return <>{creer}</>;
}

export function InstancesGouvernanceApi({ donnees }: { donnees: InstancesApi }) {
  const t = useT();
  const actions = <ActionsInstancesApi donnees={donnees} />;
  const { liste: instances, invitesAnciens, invitesSansConvocation, personnes, aujourdhui } = donnees;
  const panneau = usePanneau(lireInstance);
  const nomMembre = (m: Brut) => personnes.find((p) => p.id === texte(m.userId))?.nom ?? nomDe(premier(m, "user", "userName", "guest", "guestName", "userId"));
  const ouvrir = (i: Brut) => panneau.ouvrir(idDe(i), i);

  // Mandats qui arrivent à échéance sous 90 jours, toutes instances confondues.
  const mandats = instances
    .flatMap((i) => liste(i.membres).map((m) => ({ m, instance: texte(i.name), fin: iso(m.endDate) })))
    .filter((x) => x.fin && ecartJours(aujourdhui, x.fin) <= 90 && ecartJours(aujourdhui, x.fin) >= -30)
    .sort((a, b) => a.fin.localeCompare(b.fin));
  const invites = [
    ...invitesAnciens.map((g) => ({
      nom: nomDe(premier(g, "guest", "name", "email")),
      instance: texte(premier(g, "instanceName", "instanceId")),
      info: t("Accès non revu depuis le {date}", { date: jour(premier(g, "since", "startDate", "createdAt")) || "–" }),
    })),
    ...invitesSansConvocation.map((g) => ({
      nom: nomDe(premier(g, "name", "displayName", "email", "guestName", "guestEmail") ?? premier(objet(g.guest), "name", "email")),
      instance: texte(premier(g, "instanceName", "instance", "instanceId")),
      info: t("Sans convocation depuis 30 jours"),
    })),
  ];

  if (!instances.length)
    return (
      <PremiersPas
        icone="account_balance"
        titre="Créez votre première instance"
        texte="Conseil d’administration, comités spécialisés ou assemblée : chaque instance porte ses membres, ses mandats et ses règles de décision."
        etapes={[
          ["Créer l’instance", "Nom, type, périodicité et texte fondateur."],
          ["Ajouter les membres", "Fonctions, dates de mandat, droits de vote."],
          ["Fixer les règles", "Quorum, majorité, délai de convocation."],
          ["Planifier une séance", "Depuis la fiche de l’instance."],
        ]}
        action={actions}
      />
    );

  return (
    <>
      <div className="grid items-start gap-space-lg xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="grid gap-space-lg md:grid-cols-2">
          {instances.map((i, k) => {
            const membres = liste(i.membres);
            const statut = texte(i.status);
            const prochaine = liste(i.seances)
              .filter((s) => iso(s.startAt) >= aujourdhui)
              .sort((a, b) => texte(a.startAt).localeCompare(texte(b.startAt)))[0];
            const echeances = membres.filter((m) => iso(m.endDate) && ecartJours(aujourdhui, iso(m.endDate)) <= 90).length;
            const delai = nombre(i.noticeHours);
            return (
              <article key={idDe(i)} className={cn(CARTE_G, "flex flex-col gap-space-md p-space-lg transition-shadow hover:shadow-sm")}>
                <button type="button" onClick={() => ouvrir(i)} className="flex items-start gap-space-md text-left">
                  <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", TEINTES[k % TEINTES.length])}>
                    <span className="material-symbols-outlined text-icon-md">{ICONES_TYPE[texte(i.type)] ?? "diversity_3"}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-body-md font-semibold text-ink">{texte(i.name)}</span>
                    <span className="block text-label-sm text-on-surface-variant">
                      {[texte(i.code), lib(TYPES_INSTANCE, texte(i.type)), lib(PERIODICITES, texte(i.periodicity))].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  <Statut v={statut} />
                </button>
                <div className="flex items-center gap-space-sm">
                  {membres.length ? <PileAvatars noms={membres.map(nomMembre)} /> : <span className="material-symbols-outlined text-icon-md text-outline">group_off</span>}
                  <span className="text-body-sm text-on-surface-variant">{membres.length ? t("{n} membre(s)", { n: membres.length }) : t("Aucun membre")}</span>
                  <span className="flex-1" />
                  {echeances > 0 && (
                    <Badge tone="warning" icon="schedule">
                      {t("{n} mandat(s) à renouveler", { n: echeances })}
                    </Badge>
                  )}
                </div>
                <dl className="grid grid-cols-3 gap-space-xs">
                  {[
                    [t("Convocation"), delai !== null ? t("{n} h avant", { n: delai }) : t("Non fixée")],
                    [t("Pouvoirs"), i.proxyCounts === false ? t("Non comptés") : t("{n} par membre", { n: nombre(i.maxProxies) ?? 1 })],
                    [t("Séances"), String(liste(i.seances).length)],
                  ].map(([l, v]) => (
                    <div key={l} className="rounded-lg bg-surface-container-low px-space-sm py-space-xs">
                      <dt className="text-label-sm text-on-surface-variant">{l}</dt>
                      <dd className="text-body-sm font-semibold text-ink">{v}</dd>
                    </div>
                  ))}
                </dl>
                <div className="flex items-center gap-space-sm border-t border-line pt-space-sm">
                  <span className="material-symbols-outlined text-icon-md text-forest-secondary">event</span>
                  <span className="text-body-sm text-on-surface-variant">
                    {prochaine
                      ? t("Prochaine séance le {date}", { date: dateEtHeure(prochaine.startAt) })
                      : statut === "draft"
                        ? t("Activez l’instance pour planifier une séance")
                        : t("Aucune séance planifiée")}
                  </span>
                  <span className="flex-1" />
                  <button type="button" onClick={() => ouvrir(i)} className={LIEN_G}>
                    {t("Ouvrir")}
                    <span className="material-symbols-outlined text-icon-sm">arrow_forward</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        <aside className="flex flex-col gap-space-lg">
          <section className={cn(CARTE_G, "p-space-lg")}>
            <div className="flex items-center gap-space-sm">
              <h3 className={cn(TITRE_G, "flex-1")}>{t("Mandats à renouveler")}</h3>
              {mandats.length > 0 && <Badge tone="warning">{t("{n} sous 90 jours", { n: mandats.length })}</Badge>}
            </div>
            {mandats.length ? (
              <ul className="mt-space-sm">
                {mandats.map(({ m, instance, fin }, k) => {
                  const j = ecartJours(aujourdhui, fin);
                  return (
                    <li key={`${idDe(m)}-${k}`} className="flex items-center gap-space-sm border-t border-line py-space-sm first:border-t-0">
                      <Avatar initiales={initiales(nomMembre(m))} size="md" tone="secondary" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-body-sm font-semibold text-ink">{nomMembre(m)}</p>
                        <p className="truncate text-label-sm text-on-surface-variant">
                          {lib(FONCTIONS, texte(m.function))} · {instance}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge tone={j < 0 ? "danger" : j <= 30 ? "danger" : "warning"}>{j < 0 ? t("Échu") : `J-${j}`}</Badge>
                        <p className="mt-0.5 text-label-sm tabular text-on-surface-variant">{jour(fin)}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-space-xs text-body-sm text-on-surface-variant">{t("Aucun mandat n’arrive à échéance dans les 90 prochains jours.")}</p>
            )}
          </section>
          {invites.length > 0 && (
            <section className={cn(CARTE_G, "p-space-lg")}>
              <h3 className={TITRE_G}>{t("Invités à revoir")}</h3>
              <p className="text-label-sm text-on-surface-variant">{t("Signalement seulement : aucun accès n’est suspendu automatiquement.")}</p>
              <ul className="mt-space-sm">
                {invites.map((g, k) => (
                  <li key={k} className="flex items-center gap-space-sm border-t border-line py-space-sm first:border-t-0">
                    <Avatar initiales={initiales(g.nom)} size="md" />
                    <div className="min-w-0">
                      <p className="truncate text-body-sm font-semibold text-ink">{g.nom}</p>
                      <p className="truncate text-label-sm text-on-surface-variant">
                        {g.instance} · {g.info}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section className={cn(CARTE_G, "p-space-lg")}>
            <h3 className={TITRE_G}>{t("Bon à savoir")}</h3>
            <ul className="mt-space-xs list-disc space-y-1 pl-5 text-body-sm text-on-surface-variant">
              <li>{t("Une instance siège une fois active : membres, catégorie de décision et règle approuvée.")}</li>
              <li>{t("Le quorum et la majorité suivent la règle de la catégorie de chaque décision.")}</li>
              <li>{t("Un mandat se renouvelle ou se modifie avec un motif ; l’historique reste consultable.")}</li>
            </ul>
          </section>
        </aside>
      </div>
      <Panneau panneau={panneau} titre={texte(panneau.ouvert?.ligne.name)} description={texte(panneau.ouvert?.ligne.code)}>
        {(d) => <DetailInstance id={panneau.ouvert?.id ?? ""} d={d} donnees={donnees} />}
      </Panneau>
    </>
  );
}

function DetailInstance({ id, d, donnees }: { id: string; d: Brut; donnees: InstancesApi }) {
  const tr = useT();
  const t = useT();
  const detail = objet(d.detail);
  const reglages = objet(detail.settings);
  const composition = liste(d.composition);
  const categories = liste(d.categories);
  const preparation = objet(d.preparation);
  const manques = liste(preparation.missing ?? preparation.blockers).map((x) => texte(x) || texte(objet(x).label));
  const modeles = liste(d.modeles);
  const seances = liste(d.seances);
  const statut = texte(detail.status);
  const caches = { id };
  return (
    <>
      <div className="flex flex-wrap items-center gap-space-sm">
        <Statut v={statut} />
        {preparation.ready === true && <Badge tone="success">{t("Prête à siéger")}</Badge>}
        {statut === "draft" && <Op op="instance-activer" titre={t("Activer l’instance")} bouton={t("Activer")} icone="play_arrow" action={action} caches={caches} envoi={t("Activer")} />}
        <Op
          op="instance-reglages"
          titre={t("Paramètres de l’instance")}
          envoi="Paramètres de l’instance"
          bouton={t("Paramètres")}
          icone="tune"
          action={action}
          caches={caches}
          champs={[
            { nom: "noticeHours", label: t("Délai de convocation (heures)"), type: "nombre", defaut: texte(reglages.noticeHours) },
            { nom: "proxyCounts", label: t("Les pouvoirs comptent dans le quorum"), type: "case", defaut: String(reglages.proxyCounts === true) },
            { nom: "maxProxies", label: t("Pouvoirs par membre au plus"), type: "nombre", defaut: texte(reglages.maxProxies) },
            {
              nom: "defaultCategoryId",
              label: t("Catégorie de décision par défaut"),
              type: "choix",
              options: [{ value: "", label: "–" }, ...categories.map((c) => ({ value: idDe(c), label: texte(c.name) }))],
              defaut: texte(reglages.defaultCategoryId),
            },
          ]}
        />
        {statut === "draft" ? (
          <Op op="instance-supprimer" titre={t("Supprimer le brouillon d’instance")} bouton={t("Supprimer")} icone="delete" action={action} caches={caches} envoi={t("Supprimer")} />
        ) : (
          <Op
            op="instance-archiver"
            titre={t("Archiver l’instance")}
            envoi="Archiver l’instance"
            bouton={t("Archiver")}
            icone="archive"
            action={action}
            caches={caches}
            champs={[{ nom: "reason", label: t("Motif"), type: "zone", motif: true, requis: true }]}
          />
        )}
      </div>
      {manques.length > 0 && <Vide>{t("Avant de siéger : {v1}.", { v1: manques.join(" ; ") })}</Vide>}

      <Carte
        titre={t("Composition")}
        sous={`${composition.length} mandat(s)`}
        actions={
          <Op
            op="membre-ajouter"
            titre={tr("Ajouter un mandat")}
            envoi="Ajouter un mandat"
            bouton={tr("Ajouter")}
            icone="person_add"
            petit
            action={action}
            caches={caches}
            etapes={[
              {
                id: "membre",
                label: "Membre",
                description: "Un membre de l’organisation ou un invité extérieur.",
                champs: [
                  { nom: "userId", label: tr("Membre"), type: "choix", options: optionsPersonnes(donnees.personnes, tr("Invité extérieur")) },
                  { nom: "invite", label: tr("Invité extérieur : nom"), aide: tr("Seulement sans membre choisi.") },
                  { nom: "emailInvite", label: tr("Invité extérieur : e-mail") },
                ],
              },
              {
                id: "role",
                label: "Rôle et vote",
                champs: [
                  { nom: "function", label: tr("Fonction"), type: "choix", options: FONCTIONS },
                  { nom: "votingRight", label: tr("Droit de vote"), type: "case", defaut: "true" },
                  { nom: "weight", label: tr("Poids du vote"), type: "nombre", defaut: "1" },
                ],
              },
              {
                id: "mandat",
                label: "Mandat",
                description: "Durée du mandat ; un mandat sans terme se justifie.",
                champs: [
                  { nom: "startDate", label: tr("Début du mandat"), type: "date", requis: true },
                  { nom: "endDate", label: tr("Fin du mandat"), type: "date" },
                  { nom: "indefiniteJustification", label: tr("Justification d’un mandat sans terme"), type: "zone" },
                ],
              },
            ]}
          />
        }
      >
        <Tableau
          colonnes={[t("Membre"), t("Fonction"), t("Vote"), t("Mandat"), ""]}
          vide={t("Composition vide.")}
          lignes={composition.map((m) => {
            const mid = idDe(m);
            return {
              cle: mid,
              cellules: [
                nomDe(premier(m, "user", "userName", "guest", "userId")),
                lib(FONCTIONS, texte(m.function)),
                m.votingRight === false ? "Sans" : `Oui${m.weight && m.weight !== 1 ? ` (×${texte(m.weight)})` : ""}`,
                <span key="d" className="tabular">
                  {jour(m.startDate)} → {jour(m.endDate) || "sans terme"}
                </span>,
                <div key="o" className="flex flex-wrap justify-end gap-space-xs">
                  <Op
                    op="mandat-modifier"
                    titre="Modifier le mandat"
                    envoi="Modifier le mandat"
                    bouton="Modifier"
                    petit
                    action={action}
                    caches={{ id: mid }}
                    champs={[
                      { nom: "function", label: "Fonction", type: "choix", options: FONCTIONS, defaut: texte(m.function) },
                      { nom: "votingRight", label: "Droit de vote", type: "choix", options: OUI_NON, defaut: String(m.votingRight !== false) },
                      { nom: "weight", label: "Poids", type: "nombre", defaut: texte(m.weight) },
                      { nom: "endDate", label: "Fin du mandat", type: "date", defaut: texte(m.endDate).slice(0, 10) },
                      { nom: "reason", label: "Motif", type: "zone", motif: true, requis: true },
                    ]}
                  />
                  <Op
                    op="mandat-renouveler"
                    titre="Renouveler le mandat"
                    envoi="Renouveler le mandat"
                    bouton="Renouveler"
                    petit
                    action={action}
                    caches={{ id: mid }}
                    champs={[
                      { nom: "startDate", label: "Début", type: "date", requis: true },
                      { nom: "endDate", label: "Fin", type: "date" },
                      { nom: "justification", label: "Justification", type: "zone", motif: true, requis: true },
                    ]}
                  />
                  <HistoriqueMandat id={mid} />
                </div>,
              ],
            };
          })}
        />
      </Carte>

      <Carte
        titre={t("Catégories et règles de décision")}
        actions={
          <Op
            op="categorie-creer"
            titre={tr("Créer une catégorie de décision")}
            envoi="Créer une catégorie de décision"
            bouton={tr("Catégorie")}
            icone="add"
            petit
            action={action}
            caches={{ instanceId: id }}
            champs={[{ nom: "name", label: tr("Nom"), requis: true, aide: tr("Ex. : décisions ordinaires, opérations stratégiques.") }]}
          />
        }
      >
        {categories.length ? (
          <ul className="flex flex-col gap-space-md">
            {categories.map((c) => {
              const cid = idDe(c);
              const regles = liste(c.regles);
              return (
                <li key={cid} className="flex flex-col gap-space-sm rounded-lg bg-surface-container-low p-space-md">
                  <div className="flex flex-wrap items-center justify-between gap-space-sm">
                    <p className="font-semibold text-body-md">{texte(c.name)}</p>
                    <div className="flex flex-wrap gap-space-xs">
                      <Op
                        op="regle-creer"
                        titre={t("Rédiger une règle de décision")}
                        envoi="Rédiger une règle de décision"
                        bouton={t("Nouvelle règle")}
                        petit
                        description={t("Quorum, majorité, voix prépondérante : au format JSON, ou le modèle « recette ».")}
                        action={action}
                        caches={{ categoryId: cid }}
                        champs={[
                          {
                            nom: "preset",
                            label: t("Modèle"),
                            type: "choix",
                            options: [
                              { value: "", label: t("Règle saisie") },
                              { value: "recette", label: t("Modèle « recette »") },
                            ],
                          },
                          { nom: "rule", label: t("Règle (JSON)"), type: "zone", defaut: EXEMPLE_REGLE },
                        ]}
                      />
                      <Simulation categorie={cid} />
                      {regles.length > 1 && <Comparaison categorie={cid} versions={regles.map((r) => texte(premier(r, "version", "number"))).filter(Boolean)} />}
                    </div>
                  </div>
                  <Tableau
                    colonnes={[t("Version"), t("Règle"), t("Statut"), ""]}
                    vide={t("Aucune règle.")}
                    lignes={regles.map((r) => {
                      const rid = idDe(r);
                      const st = texte(r.status);
                      return {
                        cle: rid,
                        cellules: [
                          <span key="v" className="tabular">
                            v{texte(premier(r, "version", "number"))}
                          </span>,
                          <code key="r" className="text-label-sm">
                            {JSON.stringify(r.rule ?? {}).slice(0, 120)}
                          </code>,
                          <Statut key="s" v={st} />,
                          st !== "active" && st !== "approved" && (
                            <div key="o" className="flex gap-space-xs">
                              <Op
                                op="regle-modifier"
                                titre="Modifier la règle"
                                envoi="Modifier la règle"
                                bouton="Modifier"
                                petit
                                action={action}
                                caches={{ ruleId: rid }}
                                champs={[{ nom: "rule", label: "Règle (JSON)", type: "zone", defaut: JSON.stringify(r.rule ?? {}, null, 2), requis: true }]}
                              />
                              <Op op="regle-approuver" titre="Approuver la règle" bouton="Approuver" petit action={action} caches={{ ruleId: rid, expectedHash: texte(r.hash) }} envoi="Approuver" />
                            </div>
                          ),
                        ],
                      };
                    })}
                  />
                </li>
              );
            })}
          </ul>
        ) : (
          <Vide>{t("Aucune catégorie : chaque décision relève d’une catégorie et de sa règle.")}</Vide>
        )}
      </Carte>

      <Carte
        titre={t("Séances")}
        sous={t("{length} séance(s)", { length: seances.length })}
        actions={
          <Op
            op="seance-creer"
            titre={tr("Planifier une séance")}
            envoi="Planifier une séance"
            bouton={tr("Séance")}
            icone="event"
            petit
            action={action}
            caches={caches}
            etapes={[
              {
                id: "date",
                label: "Date",
                description: "Intitulé, date et durée de la séance.",
                champs: [
                  { nom: "title", label: tr("Intitulé"), requis: true },
                  { nom: "startAt", label: tr("Début"), requis: true, aide: tr("Date et heure, ex. : 2026-12-15T14:00") },
                  { nom: "durationMinutes", label: tr("Durée (minutes)"), type: "nombre", defaut: "120", requis: true },
                  { nom: "backdatedReason", label: tr("Justification d’une séance passée"), type: "zone" },
                ],
              },
              {
                id: "lieu",
                label: "Lieu",
                description: "Présentiel, visioconférence ou hybride.",
                champs: [
                  { nom: "mode", label: tr("Modalité"), type: "choix", options: MODES_SEANCE },
                  { nom: "location", label: tr("Lieu") },
                  { nom: "videoLink", label: tr("Lien de visioconférence") },
                ],
              },
            ]}
          />
        }
      >
        <Tableau
          colonnes={[t("Séance"), t("Date"), t("Statut")]}
          vide={t("Aucune séance.")}
          lignes={seances.map((s) => ({ cle: idDe(s), cellules: [texte(s.title), jour(s.startAt), <Statut key="s" v={texte(s.status)} />] }))}
        />
        <p className="text-body-sm text-on-surface-variant">{t("Le déroulé des séances se pilote depuis l’onglet Séances et PV.")}</p>
      </Carte>

      <Carte
        titre={t("Modèles de procès-verbal")}
        actions={
          <>
            <Op
              op="modele-pv-creer"
              titre={tr("Rédiger un modèle de PV")}
              envoi="Rédiger un modèle de PV"
              bouton={tr("Modèle")}
              icone="add"
              petit
              action={action}
              caches={caches}
              champs={[
                { nom: "key", label: tr("Clé"), requis: true },
                { nom: "title", label: tr("Intitulé"), requis: true },
                {
                  nom: "kind",
                  label: tr("Nature"),
                  type: "choix",
                  options: [
                    { value: "board", label: tr("Conseil") },
                    { value: "management", label: tr("Direction") },
                    { value: "compliance", label: tr("Conformité") },
                    { value: "audit-synthesis", label: tr("Synthèse d’audit") },
                  ],
                },
                { nom: "sections", label: tr("Sections"), type: "zone", requis: true, aide: tr("Une section par ligne.") },
              ]}
            />
            <Op
              op="pv-importer"
              titre={tr("Importer des PV historiques")}
              envoi="Importer des PV historiques"
              bouton={tr("Importer des PV")}
              petit
              action={action}
              caches={caches}
              champs={[{ nom: "items", label: tr("PV (JSON)"), type: "zone", requis: true, aide: tr("[{ reference, sessionDate, fileBase64, originalStatus }]") }]}
            />
            <Op
              op="decisions-importer"
              titre={tr("Importer des décisions historiques")}
              envoi="Importer des décisions historiques"
              bouton={tr("Importer des décisions")}
              petit
              action={action}
              caches={caches}
              champs={[{ nom: "items", label: tr("Décisions (JSON)"), type: "zone", requis: true, aide: tr("[{ originalReference, title, text, sessionDate }]") }]}
            />
          </>
        }
      >
        <Tableau
          colonnes={[t("Modèle"), t("Version"), t("Statut"), ""]}
          vide={t("Aucun modèle.")}
          lignes={modeles.map((m, i) => ({
            cle: `${texte(m.key)}-${i}`,
            cellules: [
              texte(m.title),
              <span key="v" className="tabular">
                {texte(premier(m, "version", "v"))}
              </span>,
              <Statut key="s" v={texte(m.status)} />,
              texte(m.status) !== "approved" && (
                <Op key="a" op="modele-pv-approuver" titre="Approuver le modèle" bouton="Approuver" petit action={action} caches={{ id, v: texte(premier(m, "version", "v")) }} envoi="Approuver" />
              ),
            ],
          }))}
        />
      </Carte>
    </>
  );
}

function HistoriqueMandat({ id }: { id: string }) {
  const t = useT();
  const [h, setH] = useState<unknown[] | null>(null);
  const [enCours, lire] = useTransition();
  if (h)
    return (
      <ul className="w-full text-label-sm text-on-surface-variant">
        {h.map((x, i) => {
          const o = objet(x);
          return (
            <li key={i}>
              {jour(premier(o, "at", "date"))} · {texte(premier(o, "action", "type"))} {texte(o.reason)}
            </li>
          );
        })}
        {!h.length && <li>{t("Aucun historique.")}</li>}
      </ul>
    );
  return (
    <button type="button" disabled={enCours} onClick={() => lire(async () => setH(liste((await lireHistoriqueMandat(id)).donnees)))} className="text-label-sm font-semibold text-primary-container">
      {t("Historique")}
    </button>
  );
}

function Simulation({ categorie }: { categorie: string }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const [corps, setCorps] = useState(EXEMPLE_SIMULATION);
  const [res, setRes] = useState<{ donnees?: unknown; erreur?: string } | null>(null);
  const [enCours, lancer] = useTransition();
  if (!ouvert)
    return (
      <button type="button" onClick={() => setOuvert(true)} className="flex h-8 items-center rounded bg-surface-container px-3 font-label-sm text-label-sm font-semibold text-primary-container">
        {t("Simuler")}
      </button>
    );
  return (
    <div className="flex w-full flex-col gap-space-sm">
      <Textarea aria-label={t("Votants (JSON)")} value={corps} onChange={(e) => setCorps(e.target.value)} rows={8} />
      <button type="button" disabled={enCours} onClick={() => lancer(async () => setRes(await simulerRegle(categorie, corps)))} className={`${BOUTON_OPERATION} self-start`}>
        {enCours ? t("Simulation…") : t("Lancer la simulation")}
      </button>
      {res?.erreur && <Vide>{res.erreur}</Vide>}
      {res?.donnees !== undefined && <pre className="overflow-x-auto rounded bg-surface-container p-space-sm text-label-sm">{JSON.stringify(res.donnees, null, 2)}</pre>}
    </div>
  );
}

/** Un écart entre deux versions : champ, valeur avant, valeur après (forme tolérante). */
function ecarts(d: unknown): { champ: string; avant: unknown; apres: unknown }[] {
  const o = objet(d);
  const brut = Array.isArray(d) ? d : premier(o, "changes", "differences", "diff", "fields");
  if (Array.isArray(brut))
    return brut.map((x) => {
      const e = objet(x);
      return { champ: texte(premier(e, "field", "path", "key", "name")), avant: premier(e, "from", "before", "old", "left"), apres: premier(e, "to", "after", "new", "right") };
    });
  if (brut && typeof brut === "object")
    return Object.entries(brut as Record<string, unknown>).map(([champ, v]) => {
      const e = objet(v);
      return { champ, avant: premier(e, "from", "before", "old"), apres: premier(e, "to", "after", "new") };
    });
  return [];
}

const valeur = (v: unknown) => (v === undefined || v === null ? "–" : typeof v === "object" ? JSON.stringify(v) : String(v));

/** Comparaison de deux versions de la règle d’une catégorie, champ par champ. */
function Comparaison({ categorie, versions }: { categorie: string; versions: string[] }) {
  const t = useT();
  const tri = [...new Set(versions)].sort((a, b) => Number(a) - Number(b));
  const [ouvert, setOuvert] = useState(false);
  const [de, setDe] = useState(tri.at(-2) ?? "");
  const [a, setA] = useState(tri.at(-1) ?? "");
  const [res, setRes] = useState<{ donnees?: unknown; erreur?: string } | null>(null);
  const [enCours, lancer] = useTransition();
  if (!ouvert)
    return (
      <button type="button" onClick={() => setOuvert(true)} className="flex h-8 items-center rounded bg-surface-container px-3 font-label-sm text-label-sm font-semibold text-primary-container">
        {t("Comparer")}
      </button>
    );
  const options = tri.map((v) => ({ value: v, label: `v${v}` }));
  const liste = res?.donnees !== undefined ? ecarts(res.donnees) : [];
  return (
    <div className="flex w-full flex-col gap-space-sm">
      <div className="flex flex-wrap items-center gap-space-sm">
        <Select aria-label={t("Version de départ")} value={de} onChange={(e) => setDe(e.target.value)} options={options} className="w-28" />
        <span className="text-label-sm text-on-surface-variant">→</span>
        <Select aria-label={t("Version d’arrivée")} value={a} onChange={(e) => setA(e.target.value)} options={options} className="w-28" />
        <button type="button" disabled={enCours || !de || !a || de === a} onClick={() => lancer(async () => setRes(await comparerRegles(categorie, de, a)))} className={BOUTON_OPERATION}>
          {enCours ? t("Comparaison…") : t("Comparer")}
        </button>
      </div>
      {res?.erreur && <Vide>{res.erreur}</Vide>}
      {res?.donnees !== undefined &&
        (liste.length ? (
          <Tableau
            colonnes={[t("Champ"), `v${de}`, `v${a}`]}
            vide=""
            lignes={liste.map((e, i) => ({
              cle: String(i),
              cellules: [
                <code key="c" className="text-label-sm">
                  {e.champ}
                </code>,
                <code key="d" className="text-label-sm">
                  {valeur(e.avant)}
                </code>,
                <code key="a" className="text-label-sm">
                  {valeur(e.apres)}
                </code>,
              ],
            }))}
          />
        ) : Array.isArray(res.donnees) || Array.isArray(premier(objet(res.donnees), "changes", "differences", "diff")) ? (
          <Vide>{t("Aucune différence entre ces deux versions.")}</Vide>
        ) : (
          <pre className="overflow-x-auto rounded bg-surface-container p-space-sm text-label-sm">{JSON.stringify(res.donnees, null, 2)}</pre>
        ))}
    </div>
  );
}
