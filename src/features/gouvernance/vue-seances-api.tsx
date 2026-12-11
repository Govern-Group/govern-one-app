"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { BOUTON_PRINCIPAL, BOUTON_SECONDAIRE } from "@/features/risques/vue-commune";
import { CARTE_G, PremiersPas, PucesFiltre, TITRE_G } from "./elements-api";

import { Badge } from "@/components/ui";
import { type Brut, id as idDe, iso, liste, objet, premier, texte } from "@/lib/api/brut";
import type { SeancesApi } from "@/lib/api/gouvernance-reelle";
import { Carte, Statut, Tableau, Vide } from "@/features/commun/blocs-module";
import { Op, optionsPersonnes } from "@/features/commun/operation-champs";
import { Panneau, usePanneau } from "@/features/commun/panneau";
import { lirePv, lireSeance, operationGouvernance as action } from "./actions-gouvernance";
import { dateEtHeure, lib, MODES_SEANCE, nomDe, PRESENCES, TYPES_POINT } from "./options-api";
import { useT } from "@/i18n/client";

const LIEN = "flex h-8 items-center rounded bg-surface-container px-3 font-label-sm text-label-sm font-semibold text-primary-container";
const fichier = (type: string, p: Record<string, string>) => `/gouvernance/fichier?${new URLSearchParams({ type, ...p }).toString()}`;

const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const PV_RELECTURE = ["in-review", "review", "submitted", "reviewing", "pending"];
const PV_APPROUVE = ["approved", "frozen", "sealed", "signed", "final", "published"];
type FiltreSeance = "avenir" | "passees" | "toutes";

/** Bloc date d’une séance : jour, mois, heure (heure locale du navigateur). */
function BlocDate({ iso: valeur, aVenir }: { iso: string; aVenir: boolean }) {
  const d = valeur ? new Date(valeur) : null;
  return (
    <div className={cn("flex w-16 shrink-0 flex-col items-center rounded-xl py-space-xs", aVenir ? "bg-primary-container text-on-primary" : "bg-surface-container-high text-on-surface-variant")}>
      <span className="tabular text-headline-sm font-bold leading-tight">{d ? String(d.getDate()).padStart(2, "0") : "–"}</span>
      <span className="text-label-sm font-semibold uppercase">{d ? MOIS[d.getMonth()] : ""}</span>
      <span className="tabular text-label-sm opacity-80">{d ? d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : ""}</span>
    </div>
  );
}

/** Actions de l’onglet, posées dans le bandeau de la page (et dans la page d’accueil d’un onglet vide). */
export function ActionsSeancesApi() {
  const t = useT();
  const verifier = (
    <Op
      op="pv-verifier"
      titre={t("Vérifier un PV")}
      bouton={t("Vérifier un document")}
      icone="verified"
      description={t("Compare l’empreinte d’un fichier à celle des PV figés.")}
      action={action}
      champs={[{ nom: "fichier", label: t("Fichier PDF"), type: "fichier", requis: true }]}
      envoi={t("Vérifier")}
    />
  );
  const versInstances = (
    <Link href="/gouvernance/instances" className={BOUTON_PRINCIPAL}>
      <span className="material-symbols-outlined text-icon-md">account_balance</span>
      {t("Planifier depuis une instance")}
    </Link>
  );
  return (
    <>
      {verifier}
      {versInstances}
    </>
  );
}

export function SeancesGouvernanceApi({ donnees }: { donnees: SeancesApi }) {
  const t = useT();
  const actions = <ActionsSeancesApi />;
  const { seances, pv, aujourdhui } = donnees;
  const seance = usePanneau(lireSeance);
  const proces = usePanneau(lirePv);
  const [filtre, setFiltre] = useState<FiltreSeance>("avenir");
  const aVenir = (s: Brut) => iso(s.startAt) >= aujourdhui && !["cancelled", "closed", "held"].includes(texte(s.status));
  const nbAVenir = seances.filter(aVenir).length;
  const visibles = seances
    .filter((s) => (filtre === "avenir" ? aVenir(s) : filtre === "passees" ? !aVenir(s) : true))
    .sort((a, b) => (filtre === "avenir" ? texte(a.startAt).localeCompare(texte(b.startAt)) : texte(b.startAt).localeCompare(texte(a.startAt))));
  const statutPv = (x: Brut) => texte(x.status);
  const etapes = [
    { l: "En rédaction", n: pv.filter((x) => !PV_RELECTURE.includes(statutPv(x)) && !PV_APPROUVE.includes(statutPv(x))).length, c: "bg-warning-tint text-warning" },
    { l: "En relecture", n: pv.filter((x) => PV_RELECTURE.includes(statutPv(x))).length, c: "bg-info-tint text-info" },
    { l: "Approuvés", n: pv.filter((x) => PV_APPROUVE.includes(statutPv(x))).length, c: "bg-success-tint text-success" },
  ];

  if (!seances.length && !pv.length)
    return (
      <PremiersPas
        icone="event_note"
        titre="Aucune séance pour l’instant"
        texte="Une séance se planifie depuis la fiche d’une instance active. Le quorum est calculé en séance à partir des présences et des pouvoirs."
        etapes={[
          ["Planifier", "Date, modalité, ordre du jour et pièces."],
          ["Convoquer", "Dans le délai minimal de l’instance."],
          ["Tenir la séance", "Présences, quorum, votes."],
          ["Approuver le PV", "Relecture, approbation, scellement."],
        ]}
        action={actions}
      />
    );

  return (
    <>
      <div className="grid items-start gap-space-lg xl:grid-cols-[minmax(0,1fr)_380px]">
        <section className={cn(CARTE_G, "overflow-hidden")}>
          <div className="flex flex-wrap items-center gap-space-sm px-space-lg py-space-md">
            <h3 className={cn(TITRE_G, "flex-1")}>{t("Séances")}</h3>
            <PucesFiltre
              label={t("Filtrer les séances")}
              actif={filtre}
              choisir={setFiltre}
              options={[
                { id: "avenir", libelle: "À venir", n: nbAVenir },
                { id: "passees", libelle: "Passées", n: seances.length - nbAVenir },
                { id: "toutes", libelle: "Toutes", n: seances.length },
              ]}
            />
          </div>
          {visibles.length ? (
            <ul>
              {visibles.map((s) => {
                const futur = aVenir(s);
                const lieu = texte(premier(s, "location", "videoLink"));
                return (
                  <li key={idDe(s)} className="flex gap-space-lg border-t border-line px-space-lg py-space-md">
                    <BlocDate iso={texte(s.startAt)} aVenir={futur} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-space-sm">
                        <button type="button" onClick={() => seance.ouvrir(idDe(s), s)} className="text-left text-body-md font-semibold text-ink hover:underline">
                          {texte(s.title) || t("Séance")}
                        </button>
                        <Statut v={texte(s.status)} />
                      </div>
                      <p className="mt-0.5 text-body-sm text-on-surface-variant">{[texte(s.instanceNom), lib(MODES_SEANCE, texte(s.mode)), lieu].filter(Boolean).join(" · ")}</p>
                    </div>
                    <button type="button" onClick={() => seance.ouvrir(idDe(s), s)} className={cn(futur ? BOUTON_PRINCIPAL : BOUTON_SECONDAIRE, "self-center")}>
                      <span className="material-symbols-outlined text-icon-md">{futur ? "play_arrow" : "visibility"}</span>
                      {futur ? t("Préparer") : t("Ouvrir")}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="border-t border-line px-space-lg py-space-lg text-body-sm text-on-surface-variant">
              {filtre === "avenir" ? t("Aucune séance à venir : planifiez-en une depuis la fiche d’une instance.") : t("Aucune séance.")}
            </p>
          )}
        </section>
        <aside className="flex flex-col gap-space-lg">
          <section className={cn(CARTE_G, "p-space-lg")}>
            <h3 className={TITRE_G}>{t("Procès-verbaux")}</h3>
            <div className="mt-space-md grid grid-cols-3 gap-space-xs">
              {etapes.map((e) => (
                <div key={e.l} className={cn("rounded-xl px-space-sm py-space-sm", e.c)}>
                  <p className="tabular text-headline-sm font-bold">{e.n}</p>
                  <p className="text-label-sm text-on-surface">{t(e.l)}</p>
                </div>
              ))}
            </div>
            {pv.length ? (
              <ul className="mt-space-sm">
                {pv.map((x) => {
                  const st = statutPv(x);
                  const approuve = PV_APPROUVE.includes(st);
                  return (
                    <li key={idDe(x)}>
                      <button
                        type="button"
                        onClick={() => proces.ouvrir(idDe(x), x)}
                        className="flex w-full items-center gap-space-sm border-t border-line py-space-sm text-left hover:bg-surface-container-low"
                      >
                        <span className={cn("material-symbols-outlined text-icon-md", approuve ? "text-success" : PV_RELECTURE.includes(st) ? "text-info" : "text-warning")}>
                          {approuve ? "verified" : PV_RELECTURE.includes(st) ? "rate_review" : "edit_document"}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-body-sm font-semibold text-ink">{texte(premier(x, "title", "reference")) || idDe(x).slice(-6)}</span>
                          <span className="block truncate text-label-sm text-on-surface-variant">
                            {texte(premier(x, "meetingTitle", "meetingId"))}
                            {texte(premier(x, "sha256", "hash")) && ` · ${texte(premier(x, "sha256", "hash")).slice(0, 10)}…`}
                          </span>
                        </span>
                        <Statut v={st} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-space-sm text-body-sm text-on-surface-variant">{t("Aucun procès-verbal : il se génère depuis une séance tenue.")}</p>
            )}
          </section>
          <section className="rounded-2xl border border-success-line bg-success-tint p-space-lg">
            <div className="flex items-center gap-space-sm">
              <span className="material-symbols-outlined text-icon-md text-forest">lock</span>
              <h3 className="text-body-md font-semibold text-ink">{t("PV scellés")}</h3>
            </div>
            <p className="mt-space-xs text-body-sm text-on-surface-variant">
              {t("Un PV approuvé est figé et scellé. Une correction crée un erratum lié ; l’original reste vérifiable par son empreinte.")}
            </p>
          </section>
        </aside>
      </div>
      <Panneau panneau={seance} titre={texte(seance.ouvert?.ligne.title)} description={`${texte(seance.ouvert?.ligne.instanceNom)} · ${dateEtHeure(seance.ouvert?.ligne.startAt)}`}>
        {(d) => <DetailSeance id={seance.ouvert?.id ?? ""} d={d} donnees={donnees} ouvrirPv={(pid, l) => proces.ouvrir(pid, l)} />}
      </Panneau>
      <Panneau panneau={proces} titre={t("Procès-verbal {v1}", { v1: texte(premier(proces.ouvert?.ligne ?? {}, "title", "reference")) })}>
        {(d) => <DetailPv id={proces.ouvert?.id ?? ""} d={d} donnees={donnees} />}
      </Panneau>
    </>
  );
}

function DetailSeance({ id, d, donnees, ouvrirPv }: { id: string; d: Brut; donnees: SeancesApi; ouvrirPv: (id: string, ligne: Brut) => void }) {
  const tr = useT();
  const t = useT();
  const s = objet(d.detail);
  const points = liste(s.items ?? s.agenda);
  const presences = liste(s.attendance);
  const convocations = liste(d.convocations);
  const documents = liste(d.documents);
  const pv = objet(d.pv);
  const pvId = idDe(pv);
  const statut = texte(s.status);
  const caches = { id };
  const membres = optionsPersonnes(donnees.personnes);
  const optPoints = points.map((p) => ({ value: texte(premier(p, "id", "key")), label: texte(p.title) }));
  const quorum = objet(s.quorum);
  return (
    <>
      <div className="flex flex-wrap items-center gap-space-sm">
        <Statut v={statut} />
        {quorum.reached !== undefined && <Badge tone={quorum.reached === true ? "success" : "danger"}>{quorum.reached === true ? t("Quorum atteint") : t("Quorum non atteint")}</Badge>}
      </div>
      <div className="flex flex-wrap gap-space-sm">
        <Op
          op="seance-convoquer"
          titre={t("Convoquer les membres")}
          bouton={t("Convoquer")}
          icone="send"
          action={action}
          caches={caches}
          champs={[{ nom: "lateJustification", label: t("Justification d’une convocation tardive"), type: "zone", aide: t("Requise si le délai de convocation n’est pas respecté.") }]}
          envoi={t("Convoquer")}
        />
        <Op
          op="seance-repondre"
          titre={t("Répondre à la convocation")}
          envoi="Répondre à la convocation"
          bouton={t("Ma réponse")}
          icone="reply"
          action={action}
          caches={caches}
          champs={[
            {
              nom: "accept",
              label: t("Réponse"),
              type: "choix",
              options: [
                { value: "true", label: t("Je serai présent(e)") },
                { value: "false", label: t("Je serai absent(e)") },
              ],
            },
            { nom: "reason", label: t("Motif"), type: "zone" },
          ]}
        />
        <Op op="seance-ouvrir" titre={t("Ouvrir la séance")} bouton={t("Ouvrir")} icone="play_arrow" action={action} caches={caches} envoi={t("Ouvrir")} />
        <Op op="seance-clore" titre={t("Clore la séance")} bouton={t("Clore")} icone="stop" action={action} caches={caches} envoi={t("Clore")} />
        <Op
          op="seance-reporter"
          titre={t("Reporter la séance")}
          envoi="Reporter la séance"
          bouton={t("Reporter")}
          icone="event_repeat"
          action={action}
          caches={caches}
          champs={[
            { nom: "dueDate", label: t("Nouvelle date"), type: "date", requis: true },
            { nom: "reason", label: t("Motif"), type: "zone", motif: true, requis: true },
          ]}
        />
        <Op
          op="seance-annuler"
          titre={t("Annuler la séance")}
          envoi="Annuler la séance"
          bouton={t("Annuler")}
          icone="cancel"
          action={action}
          caches={caches}
          champs={[{ nom: "reason", label: t("Motif"), type: "zone", motif: true, requis: true }]}
        />
      </div>

      <Carte
        titre={t("Ordre du jour")}
        actions={
          <Op
            op="point-ajouter"
            titre={tr("Ajouter un point")}
            envoi="Ajouter un point"
            bouton={tr("Point")}
            icone="add"
            petit
            action={action}
            caches={caches}
            champs={[
              { nom: "title", label: tr("Intitulé"), requis: true },
              { nom: "type", label: tr("Nature"), type: "choix", options: TYPES_POINT },
              { nom: "rapporteurId", label: tr("Rapporteur"), type: "choix", options: membres },
            ]}
          />
        }
      >
        {points.length ? (
          <ol className="flex flex-col gap-space-sm">
            {points.map((p, i) => {
              const pid = texte(premier(p, "id", "key"));
              const decisions = liste(p.decisions);
              return (
                <li key={pid || i} className="flex flex-col gap-space-xs rounded-lg bg-surface-container-low p-space-sm">
                  <div className="flex flex-wrap items-center justify-between gap-space-sm">
                    <p className="text-body-sm">
                      <span className="tabular font-semibold">{i + 1}.</span> {texte(p.title)} <span className="text-on-surface-variant">· {lib(TYPES_POINT, texte(p.type))}</span>
                    </p>
                    <div className="flex flex-wrap gap-space-xs">
                      <Op op="point-deplacer" titre={t("Monter le point")} bouton="↑" petit action={action} caches={{ id, itemId: pid, direction: "up" }} envoi={t("Monter")} />
                      <Op op="point-deplacer" titre={t("Descendre le point")} bouton="↓" petit action={action} caches={{ id, itemId: pid, direction: "down" }} envoi={t("Descendre")} />
                      <Op op="point-ouvrir" titre={t("Ouvrir le point")} bouton={t("Ouvrir")} petit action={action} caches={{ id, itemId: pid }} envoi={t("Ouvrir")} />
                      {texte(p.type) !== "information" && (
                        <Op
                          op="decision-rediger"
                          titre={t("Rédiger le projet de décision")}
                          envoi="Rédiger le projet de décision"
                          bouton={t("Décision")}
                          petit
                          action={action}
                          caches={{ id, itemId: pid }}
                          champs={[
                            { nom: "title", label: t("Intitulé"), requis: true },
                            { nom: "text", label: t("Texte de la décision"), type: "zone", requis: true },
                            { nom: "objectKey", label: t("Objet lié"), aide: t("Clé d’un risque, d’une politique…") },
                            { nom: "rectifieId", label: t("Rectifie ou annule la décision"), aide: t("Identifiant de la décision visée.") },
                            {
                              nom: "rectifieType",
                              label: t("Nature"),
                              type: "choix",
                              options: [
                                { value: "rectifie", label: t("Rectifie") },
                                { value: "annule", label: t("Annule") },
                              ],
                            },
                            { nom: "rectifieMotif", label: t("Motif de la rectification"), type: "zone" },
                          ]}
                        />
                      )}
                    </div>
                  </div>
                  {decisions.map((dc) => (
                    <p key={idDe(dc)} className="text-body-sm text-on-surface-variant">
                      {t("Décision : {texte}", { texte: texte(dc.title) })} <Statut v={texte(dc.status)} />
                    </p>
                  ))}
                </li>
              );
            })}
          </ol>
        ) : (
          <Vide>{t("Ordre du jour vide.")}</Vide>
        )}
      </Carte>

      <Carte
        titre={t("Présences, pouvoirs et déports")}
        actions={
          <>
            <Op
              op="seance-presence"
              titre={tr("Enregistrer une présence")}
              envoi="Enregistrer une présence"
              bouton={tr("Présence")}
              petit
              action={action}
              caches={caches}
              champs={[
                { nom: "userId", label: tr("Membre"), type: "choix", options: membres, requis: true },
                { nom: "mode", label: tr("Présence"), type: "choix", options: PRESENCES },
              ]}
            />
            <Op
              op="seance-pouvoir"
              titre={tr("Enregistrer un pouvoir")}
              envoi="Enregistrer un pouvoir"
              bouton={tr("Pouvoir")}
              petit
              action={action}
              caches={caches}
              champs={[
                { nom: "from", label: tr("Mandant"), type: "choix", options: membres, requis: true },
                { nom: "to", label: tr("Mandataire"), type: "choix", options: membres, requis: true },
                { nom: "document", label: tr("Pièce (identifiant du document)") },
              ]}
            />
            <Op
              op="seance-deport"
              titre={tr("Enregistrer un déport")}
              envoi="Enregistrer un déport"
              bouton={tr("Déport")}
              petit
              action={action}
              caches={caches}
              champs={[
                { nom: "userId", label: tr("Membre"), type: "choix", options: membres, requis: true },
                { nom: "itemId", label: tr("Point"), type: "choix", options: optPoints, requis: true },
              ]}
            />
            <Op
              op="seance-invite"
              titre={tr("Inviter une personne extérieure")}
              envoi="Inviter une personne extérieure"
              bouton={tr("Invité")}
              petit
              action={action}
              caches={caches}
              champs={[
                { nom: "name", label: tr("Nom"), requis: true },
                { nom: "email", label: tr("E-mail"), requis: true },
              ]}
            />
          </>
        }
      >
        <Tableau
          colonnes={[t("Membre"), t("Présence")]}
          vide={t("Aucune présence enregistrée.")}
          lignes={presences.map((p, i) => ({ cle: String(i), cellules: [nomDe(premier(p, "user", "userName", "userId")), lib(PRESENCES, texte(p.mode))] }))}
        />
      </Carte>

      <Carte
        titre={t("Dossier de séance")}
        actions={
          <Op
            op="seance-document"
            titre={tr("Verser un document")}
            envoi="Verser un document"
            bouton={tr("Document")}
            icone="upload"
            petit
            action={action}
            caches={caches}
            champs={[
              { nom: "fichier", label: tr("Fichier (PDF, image, bureautique)"), type: "fichier", requis: true },
              { nom: "classification", label: tr("Classification"), aide: tr("Ex. : confidentiel.") },
              {
                nom: "level",
                label: tr("Accès"),
                type: "choix",
                options: [
                  { value: "session", label: tr("Participants à la séance") },
                  { value: "instance", label: tr("Membres de l’instance") },
                ],
              },
            ]}
          />
        }
      >
        <div className="flex flex-wrap gap-space-xs">
          <a href={fichier("convocation", { id })} className={LIEN}>
            {t("Convocation (PDF)")}
          </a>
          {convocations.map((c, i) => {
            const v = texte(premier(c, "version", "v")) || String(i + 1);
            return (
              <a key={v} href={fichier("ics", { id, version: v })} className={LIEN}>
                {t("Agenda v{v} (.ics)", { v })}
              </a>
            );
          })}
        </div>
        <Tableau
          colonnes={[t("Document"), t("Accès"), ""]}
          vide={t("Aucun document versé.")}
          lignes={documents.map((doc) => {
            const did = idDe(doc);
            return {
              cle: did,
              cellules: [
                <a key="n" href={fichier("document", { docId: did })} className="text-primary-container underline">
                  {texte(premier(doc, "name", "fileName", "title")) || did}
                </a>,
                texte(doc.level) === "instance" ? "Membres de l’instance" : "Participants",
                <Op
                  key="o"
                  op="document-niveau"
                  titre="Changer l’accès du document"
                  envoi="Changer l’accès du document"
                  bouton="Accès"
                  petit
                  action={action}
                  caches={{ docId: did }}
                  champs={[
                    {
                      nom: "level",
                      label: "Accès",
                      type: "choix",
                      options: [
                        { value: "session", label: "Participants à la séance" },
                        { value: "instance", label: "Membres de l’instance" },
                      ],
                    },
                    { nom: "reason", label: "Motif", type: "zone" },
                  ]}
                />,
              ],
            };
          })}
        />
      </Carte>

      <Carte
        titre={t("Procès-verbal")}
        actions={
          !pvId ? <Op op="pv-generer" titre={tr("Générer le projet de PV")} bouton={tr("Générer le PV")} icone="description" petit action={action} caches={caches} envoi={tr("Générer")} /> : undefined
        }
      >
        {pvId ? (
          <button type="button" onClick={() => ouvrirPv(pvId, pv)} className="self-start text-body-sm font-semibold text-primary-container underline">
            {t("Ouvrir le PV ({texte})", { texte: texte(pv.status) })}
          </button>
        ) : (
          <Vide>{t("Aucun PV : générez-le une fois la séance close.")}</Vide>
        )}
      </Carte>
    </>
  );
}

function DetailPv({ id, d, donnees }: { id: string; d: Brut; donnees: SeancesApi }) {
  const t = useT();
  const statut = texte(d.status);
  const sections = liste(d.sections);
  const errata = liste(d.errata);
  const caches = { id };
  const fige = statut === "frozen";
  return (
    <>
      <div className="flex flex-wrap items-center gap-space-sm">
        <Statut v={statut} />
        {texte(premier(d, "sha256", "hash")) && <code className="text-label-sm">{texte(premier(d, "sha256", "hash"))}</code>}
      </div>
      <div className="flex flex-wrap gap-space-sm">
        {!fige && (
          <>
            <Op
              op="pv-soumettre"
              titre={t("Soumettre le PV à la relecture")}
              envoi="Soumettre le PV à la relecture"
              bouton={t("Soumettre")}
              icone="send"
              action={action}
              caches={caches}
              champs={[{ nom: "reviewers", label: t("Relecteur"), type: "choix", options: optionsPersonnes(donnees.personnes), requis: true }]}
            />
            <Op op="pv-relu" titre={t("Marquer le PV comme relu")} bouton={t("Relu")} icone="done" action={action} caches={caches} envoi={t("Confirmer")} />
            <Op op="pv-approuver" titre={t("Approuver le PV")} bouton={t("Approuver")} icone="verified" action={action} caches={caches} envoi={t("Approuver")} />
            <Op
              op="pv-figer"
              titre={t("Figer le PV")}
              bouton={t("Figer")}
              icone="lock"
              description={t("PDF scellé et empreinte : le PV n’est plus modifiable, seuls des errata sont possibles.")}
              action={action}
              caches={caches}
              envoi={t("Figer")}
            />
            <Op op="pv-supprimer" titre={t("Supprimer le projet de PV")} bouton={t("Supprimer")} icone="delete" action={action} caches={caches} envoi={t("Supprimer")} />
          </>
        )}
        {fige && (
          <Op
            op="pv-erratum"
            titre={t("Rédiger un erratum")}
            envoi="Rédiger un erratum"
            bouton={t("Erratum")}
            icone="edit_note"
            action={action}
            caches={caches}
            champs={[
              { nom: "correction", label: t("Correction"), type: "zone", requis: true },
              { nom: "reason", label: t("Motif"), type: "zone", motif: true, requis: true },
            ]}
          />
        )}
        <Op
          op="pv-annexe"
          titre={t("Ajouter une annexe")}
          envoi="Ajouter une annexe"
          bouton={t("Annexe")}
          icone="attach_file"
          action={action}
          caches={caches}
          champs={[{ nom: "fichier", label: t("Fichier"), type: "fichier", requis: true }]}
        />
        <a href={fichier("pv-pdf", { id })} className={LIEN}>
          PDF
        </a>
        <a href={fichier("pv-docx", { id })} className={LIEN}>
          {t("Word")}
        </a>
      </div>
      {sections.map((s, i) => {
        // Sections calculées (présents, décisions, votes) verrouillées ; les sections libres se saisissent tant que le PV n’est ni approuvé ni figé.
        const calculee = s.computed === true || s.locked === true || texte(premier(s, "type", "kind")) === "computed";
        const modifiable = !calculee && !fige && statut !== "approved";
        const titre = texte(premier(s, "title", "key"));
        const corps = texte(premier(s, "body", "content", "text"));
        return (
          <section key={i} className="flex flex-col gap-space-xs">
            <div className="flex flex-wrap items-center justify-between gap-space-sm">
              <h3 className="font-label-md text-label-md">{titre}</h3>
              {calculee ? (
                <Badge tone="muted">{t("Calculée")}</Badge>
              ) : (
                modifiable && (
                  <Op
                    op="pv-sections-libres"
                    titre={t("Saisir la section « {titre} »", { titre })}
                    bouton={t("Saisir")}
                    petit
                    description={t("Section libre du PV : la personne qui la rédige ne pourra pas relire le PV (séparation des tâches).")}
                    action={action}
                    caches={{ id, key: texte(s.key), title: titre }}
                    champs={[{ nom: "body", label: t("Texte"), type: "zone", defaut: corps, requis: true }]}
                  />
                )
              )}
            </div>
            <p className="whitespace-pre-wrap text-body-sm">{corps}</p>
          </section>
        );
      })}
      {errata.length > 0 && (
        <Carte titre={t("Errata")}>
          <Tableau
            colonnes={["N°", t("Correction"), t("Statut"), ""]}
            vide=""
            lignes={errata.map((e, i) => {
              const n = texte(premier(e, "n", "number")) || String(i + 1);
              return {
                cle: n,
                cellules: [
                  <span key="n" className="tabular">
                    {n}
                  </span>,
                  texte(e.correction),
                  <Statut key="s" v={texte(e.status)} />,
                  texte(e.status) !== "frozen" && (
                    <div key="o" className="flex gap-space-xs">
                      <Op op="erratum-relu" titre="Erratum relu" bouton="Relu" petit action={action} caches={{ id, n }} envoi="Confirmer" />
                      <Op op="erratum-approuver" titre="Approuver l’erratum" bouton="Approuver" petit action={action} caches={{ id, n }} envoi="Approuver" />
                      <Op op="erratum-figer" titre="Figer l’erratum" bouton="Figer" petit action={action} caches={{ id, n }} envoi="Figer" />
                    </div>
                  ),
                ],
              };
            })}
          />
        </Carte>
      )}
    </>
  );
}
