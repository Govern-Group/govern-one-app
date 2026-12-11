"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { BOUTON_SECONDAIRE } from "@/features/risques/vue-commune";
import { Avatar, Badge } from "@/components/ui";
import { Barre, CARTE_G, Indicateur, initiales, PremiersPas, PucesFiltre, TITRE_G } from "./elements-api";

import { type Brut, id as idDe, iso, jour, liste, nombre, objet, premier, texte } from "@/lib/api/brut";
import type { DecisionsApi, DelegationsApi } from "@/lib/api/gouvernance-reelle";
import { Carte, Statut, Tableau, Vide } from "@/features/commun/blocs-module";
import { Op, optionsPersonnes } from "@/features/commun/operation-champs";
import { Panneau, usePanneau } from "@/features/commun/panneau";
import { FicheBrute } from "@/features/commun/fiche-brute";
import { lireDecision, lireDelegation, operationGouvernance as action } from "./actions-gouvernance";
import { nomDe } from "./options-api";
import { useT } from "@/i18n/client";

const TYPES_LIEN = [
  { value: "risk", label: "Risque" },
  { value: "control", label: "Contrôle" },
  { value: "policy", label: "Politique" },
  { value: "obligation", label: "Obligation" },
];

/* ---------------------------------------------------------------- Décisions */

type FiltreDecision = "toutes" | "aexecuter" | "executees" | "projets" | "rejetees";
const executee = (x: Brut) => texte(x.status) === "executed" || Boolean(premier(x, "executedAt", "execution"));
const rejetee = (x: Brut) => ["rejected", "cancelled"].includes(texte(x.status));
const adoptee = (x: Brut) => texte(x.status) === "adopted" && !executee(x);
const projet = (x: Brut) => !executee(x) && !rejetee(x) && !adoptee(x);

/** Résultat du vote, s’il figure dans la liste : barre pour / contre / abstention. */
function Vote({ x }: { x: Brut }) {
  const t = useT();
  const r = objet(x.result ?? x.tally);
  const pour = nombre(r.for) ?? 0;
  const contre = nombre(r.against) ?? 0;
  const abst = nombre(r.abstain) ?? 0;
  const total = pour + contre + abst;
  if (!total) return <span className="text-body-sm text-outline">–</span>;
  return (
    <div className="w-32">
      <div className="flex h-1.5 overflow-hidden rounded-full bg-surface-container-high">
        <span className="bg-forest-secondary" style={{ width: `${(pour / total) * 100}%` }} />
        <span className="bg-danger" style={{ width: `${(contre / total) * 100}%` }} />
        <span className="bg-outline-variant" style={{ width: `${(abst / total) * 100}%` }} />
      </div>
      <p className="mt-1 text-label-sm tabular text-on-surface-variant">{t("{p} pour · {c} contre · {a} abst.", { p: pour, c: contre, a: abst })}</p>
    </div>
  );
}

/** Actions de l’onglet, posées dans le bandeau de la page (et dans la page d’accueil d’un onglet vide). */
export function ActionsDecisionsApi() {
  const t = useT();
  const versSeances = (
    <Link href="/gouvernance/reunions" className={BOUTON_SECONDAIRE}>
      <span className="material-symbols-outlined text-icon-md">event_note</span>
      {t("Ouvrir les séances")}
    </Link>
  );
  return <>{versSeances}</>;
}

export function DecisionsGouvernanceApi({ donnees }: { donnees: DecisionsApi }) {
  const t = useT();
  const actions = <ActionsDecisionsApi />;
  const { decisions, instances } = donnees;
  const panneau = usePanneau(lireDecision);
  const [filtre, setFiltre] = useState<FiltreDecision>("toutes");
  const [recherche, setRecherche] = useState("");
  const instance = (x: Brut) => instances.find((i) => i.id === texte(x.instanceId))?.nom ?? texte(premier(x, "instanceName", "instanceId"));
  const ref = (x: Brut) => texte(premier(x, "reference", "originalReference")) || idDe(x).slice(-6);

  if (!decisions.length)
    return (
      <PremiersPas
        icone="gavel"
        titre="Le registre est vide"
        texte="Les décisions se rédigent sur un point d’ordre du jour pendant la séance. Elles sont numérotées à l’adoption et suivies jusqu’à leur exécution."
        etapes={[
          ["Rédiger", "Sur un point de l’ordre du jour."],
          ["Voter", "L’adoption suit la règle de la catégorie."],
          ["Exécuter", "Constater l’exécution avec un motif."],
          ["Relier", "Aux risques, contrôles et politiques."],
        ]}
        action={actions}
      />
    );

  const nb = { aexecuter: decisions.filter(adoptee).length, executees: decisions.filter(executee).length, projets: decisions.filter(projet).length, rejetees: decisions.filter(rejetee).length };
  const test = { toutes: () => true, aexecuter: adoptee, executees: executee, projets: projet, rejetees: rejetee }[filtre];
  const q = recherche.trim().toLowerCase();
  const visibles = decisions.filter((x) => test(x) && (!q || `${ref(x)} ${texte(x.title)} ${instance(x)}`.toLowerCase().includes(q)));

  return (
    <>
      <div className="grid gap-space-lg sm:grid-cols-2 xl:grid-cols-4">
        <Indicateur icone="gavel" valeur={decisions.length} libelle="Décisions au registre" ton="forest" />
        <Indicateur icone="pending_actions" valeur={nb.aexecuter} libelle="Adoptées, à exécuter" ton="info" />
        <Indicateur icone="task_alt" valeur={nb.executees} libelle="Exécutées" ton="success" />
        <Indicateur icone="block" valeur={nb.rejetees} libelle="Rejetées ou annulées" ton="danger" />
      </div>
      <section className={cn(CARTE_G, "overflow-hidden")}>
        <div className="flex flex-wrap items-center gap-space-sm border-b border-line px-space-lg py-space-md">
          <PucesFiltre
            label={t("Filtrer les décisions")}
            actif={filtre}
            choisir={setFiltre}
            options={[
              { id: "toutes", libelle: "Toutes", n: decisions.length },
              { id: "aexecuter", libelle: "À exécuter", n: nb.aexecuter },
              { id: "executees", libelle: "Exécutées", n: nb.executees },
              { id: "projets", libelle: "Projets", n: nb.projets },
              { id: "rejetees", libelle: "Rejetées", n: nb.rejetees },
            ]}
          />
          <span className="flex-1" />
          <label className="flex h-9 w-64 items-center gap-space-xs rounded-lg bg-surface-container-low px-space-sm">
            <span className="material-symbols-outlined text-icon-md text-outline">search</span>
            <input
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder={t("Rechercher une décision")}
              aria-label={t("Rechercher une décision")}
              className="min-w-0 flex-1 bg-transparent text-body-sm outline-none"
            />
          </label>
        </div>
        {visibles.length ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-surface-container-low text-left text-label-sm uppercase tracking-wide text-on-surface-variant">
                  <th className="px-space-lg py-space-sm font-semibold">{t("N°")}</th>
                  <th className="px-space-sm py-space-sm font-semibold">{t("Décision")}</th>
                  <th className="px-space-sm py-space-sm font-semibold">{t("Vote")}</th>
                  <th className="px-space-sm py-space-sm font-semibold">{t("Statut")}</th>
                  <th className="px-space-lg py-space-sm" />
                </tr>
              </thead>
              <tbody>
                {visibles.map((x) => (
                  <tr key={idDe(x)} onClick={() => panneau.ouvrir(idDe(x), x)} className="cursor-pointer border-t border-line hover:bg-surface-container-low">
                    <td className="whitespace-nowrap px-space-lg py-space-sm font-mono text-label-sm text-on-surface-variant">{ref(x)}</td>
                    <td className="px-space-sm py-space-sm">
                      <p className="text-body-sm font-semibold text-ink">{texte(x.title)}</p>
                      <p className="text-label-sm text-on-surface-variant">{[instance(x), jour(premier(x, "sessionDate", "meetingDate", "createdAt"))].filter(Boolean).join(" · ")}</p>
                    </td>
                    <td className="px-space-sm py-space-sm">
                      <Vote x={x} />
                    </td>
                    <td className="px-space-sm py-space-sm">
                      <Statut v={executee(x) ? "executed" : texte(x.status)} />
                    </td>
                    <td className="px-space-lg py-space-sm text-right">
                      <span className="material-symbols-outlined text-icon-md text-outline">chevron_right</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="px-space-lg py-space-lg text-body-sm text-on-surface-variant">{t("Aucune décision ne correspond à ces filtres.")}</p>
        )}
        <p className="border-t border-line px-space-lg py-space-sm text-label-sm text-on-surface-variant">
          {t("L’adoption est calculée par la règle de la catégorie. Une décision numérotée ne se modifie pas : elle s’annule avec un motif.")}
        </p>
      </section>
      <Panneau panneau={panneau} titre={texte(panneau.ouvert?.ligne.title)} description={texte(premier(panneau.ouvert?.ligne ?? {}, "reference"))}>
        {(d) => <DetailDecision id={panneau.ouvert?.id ?? ""} d={d} />}
      </Panneau>
    </>
  );
}

function DetailDecision({ id, d }: { id: string; d: Brut }) {
  const tr = useT();
  const x = objet(d.detail);
  const complet = objet(d.complet);
  const texteComplet = texte(premier(complet, "text", "fullText", "content", "body"));
  const votes = liste(d.votes);
  const liens = liste(x.links);
  const statut = texte(x.status);
  const resultat = objet(x.result ?? x.tally);
  const caches = { id };
  return (
    <>
      <div className="flex flex-wrap items-center gap-space-sm">
        <Statut v={statut} />
      </div>
      <p className="whitespace-pre-wrap rounded-lg bg-surface-container-low p-space-md text-body-sm">{texteComplet || texte(x.text)}</p>
      <div className="flex flex-wrap gap-space-sm">
        {(statut === "draft" || !statut) && (
          <Op
            op="decision-modifier"
            titre={tr("Modifier le projet de décision")}
            envoi="Modifier le projet de décision"
            bouton={tr("Modifier")}
            icone="edit"
            action={action}
            caches={caches}
            champs={[
              { nom: "title", label: tr("Intitulé"), defaut: texte(x.title) },
              { nom: "text", label: tr("Texte"), type: "zone", defaut: texte(x.text) },
            ]}
          />
        )}
        <Op
          op="decision-voter"
          titre={tr("Enregistrer le vote")}
          envoi="Enregistrer le vote"
          bouton={tr("Vote")}
          icone="how_to_vote"
          description={tr("Totaux du scrutin ; le quorum et la majorité de la règle de la catégorie sont appliqués.")}
          action={action}
          caches={caches}
          champs={[
            { nom: "for", label: tr("Pour"), type: "nombre", requis: true },
            { nom: "against", label: tr("Contre"), type: "nombre", requis: true },
            { nom: "abstain", label: tr("Abstentions"), type: "nombre", defaut: "0" },
            {
              nom: "presidentVote",
              label: tr("Voix du président (en cas d’égalité)"),
              type: "choix",
              options: [
                { value: "", label: "–" },
                { value: "for", label: tr("Pour") },
                { value: "against", label: tr("Contre") },
              ],
            },
          ]}
        />
        <Op
          op="decision-executer"
          titre={tr("Constater l’exécution")}
          envoi="Constater l’exécution"
          bouton={tr("Exécutée")}
          icone="task_alt"
          action={action}
          caches={caches}
          champs={[{ nom: "reason", label: tr("Comment la décision a été exécutée"), type: "zone", motif: true, requis: true }]}
        />
        <Op
          op="decision-lier"
          titre={tr("Lier la décision")}
          envoi="Lier la décision"
          bouton={tr("Lier")}
          icone="link"
          action={action}
          caches={caches}
          champs={[
            { nom: "type", label: tr("Objet"), type: "choix", options: TYPES_LIEN },
            { nom: "id", label: tr("Identifiant ou clé"), requis: true },
            { nom: "remove", label: tr("Retirer ce lien"), type: "case" },
            { nom: "reason", label: tr("Motif"), type: "zone" },
          ]}
        />
        <Op
          op="decision-annuler"
          titre={tr("Annuler la décision")}
          envoi="Annuler la décision"
          bouton={tr("Annuler")}
          icone="cancel"
          action={action}
          caches={caches}
          champs={[{ nom: "reason", label: tr("Motif"), type: "zone", motif: true, requis: true }]}
        />
      </div>
      {Object.keys(resultat).length > 0 && (
        <p className="text-body-sm tabular">
          {tr("Pour {texte} · Contre {texte_} · Abstentions {texte__}", { texte: texte(resultat.for), texte_: texte(resultat.against), texte__: texte(resultat.abstain) })}
        </p>
      )}
      <Carte titre={tr("Votes nominatifs")}>
        <Tableau
          colonnes={[tr("Votant"), tr("Vote"), tr("Pour le compte de")]}
          vide={tr("Pas de vote nominatif.")}
          lignes={votes.map((v, i) => ({ cle: String(i), cellules: [nomDe(premier(v, "user", "userId")), texte(v.vote), nomDe(v.onBehalfOf) || "–"] }))}
        />
      </Carte>
      <Carte titre={tr("Liens")}>
        {liens.length ? (
          <ul className="text-body-sm">
            {liens.map((l, i) => (
              <li key={i}>
                {TYPES_LIEN.find((t) => t.value === texte(l.type))?.label ?? texte(l.type)} : {texte(l.id)}
              </li>
            ))}
          </ul>
        ) : (
          <Vide>{tr("Aucun lien.")}</Vide>
        )}
      </Carte>
    </>
  );
}

/* ---------------------------------------------------------------- Délégations */

type FiltreDelegation = "encours" | "attente" | "terminees" | "toutes";
const terminee = (x: Brut) => ["revoked", "expired", "ended"].includes(texte(x.status)) || Boolean(x.revoked);
const enAttente = (x: Brut) => !terminee(x) && (!x.confirmedAt || !x.acceptedAt);
const jours = (de: string, a: string) => Math.round((Date.parse(a) - Date.parse(de)) / 86_400_000);

/** Actions de l’onglet, posées dans le bandeau de la page (et dans la page d’accueil d’un onglet vide). */
export function ActionsDelegationsApi({ donnees }: { donnees: DelegationsApi }) {
  const t = useT();
  const { catalogue, personnes, entites } = donnees;
  const opPersonnes = optionsPersonnes(personnes);
  const actes = catalogue.map((a) => ({ value: texte(premier(a, "key", "id", "code")), label: texte(premier(a, "label", "title", "name", "key")) }));
  const creer = (
    <Op
      op="delegation-creer"
      titre={t("Créer une délégation")}
      envoi="Créer une délégation"
      bouton={t("Nouvelle délégation")}
      icone="add"
      principal
      action={action}
      etapes={[
        {
          id: "parties",
          label: "Parties",
          description: "Qui délègue, et à qui.",
          champs: [
            {
              nom: "kind",
              label: t("Nature"),
              type: "choix",
              options: [
                { value: "delegation", label: t("Délégation") },
                { value: "substitution", label: t("Subdélégation (substitution)") },
              ],
            },
            { nom: "delegatorId", label: t("Délégant"), type: "choix", options: opPersonnes, requis: true },
            { nom: "delegateId", label: t("Délégataire"), type: "choix", options: opPersonnes, requis: true },
          ],
        },
        {
          id: "perimetre",
          label: "Périmètre",
          description: "Acte délégué, entité et plafond éventuel.",
          champs: [
            actes.length
              ? { nom: "acts", label: t("Acte délégué"), type: "choix", options: actes, requis: true }
              : { nom: "acts", label: t("Actes délégués"), requis: true, aide: t("Clés séparées par des virgules.") },
            { nom: "entityIds", label: t("Entité"), type: "choix", options: entites.map((e) => ({ value: e.id, label: e.nom })), requis: true },
            { nom: "threshold", label: t("Plafond (montant)"), type: "nombre" },
          ],
        },
        {
          id: "periode",
          label: "Période et motif",
          champs: [
            { nom: "startDate", label: t("Début"), type: "date", requis: true },
            { nom: "endDate", label: t("Fin"), type: "date", requis: true },
            { nom: "reason", label: t("Motif"), type: "zone", motif: true, requis: true },
          ],
        },
      ]}
    />
  );
  const importer = (
    <Op
      op="delegations-importer"
      titre={t("Importer des délégations")}
      envoi="Importer des délégations"
      bouton={t("Importer")}
      icone="upload"
      action={action}
      champs={[{ nom: "items", label: t("Délégations (JSON)"), type: "zone", requis: true, aide: t("[{ reference, delegatorId, delegateId, acts, entityIds, threshold?, startDate, endDate? }]") }]}
    />
  );
  return (
    <>
      {importer}
      {creer}
    </>
  );
}

export function DelegationsGouvernanceApi({ donnees }: { donnees: DelegationsApi }) {
  const t = useT();
  const actions = <ActionsDelegationsApi donnees={donnees} />;
  const { delegations, catalogue, personnes, entites, moi, aujourdhui } = donnees;
  const actes = catalogue.map((a) => ({ value: texte(premier(a, "key", "id", "code")), label: texte(premier(a, "label", "title", "name", "key")) }));
  const libActe = (a: unknown) => actes.find((o) => o.value === texte(a))?.label ?? texte(a);
  const nom = (pid: unknown) => personnes.find((p) => p.id === texte(pid))?.nom ?? nomDe(pid);
  const panneau = usePanneau(lireDelegation);
  const [filtre, setFiltre] = useState<FiltreDelegation>("encours");

  const confirmer = (did: string) => (
    <Op op="delegation-confirmer" titre={t("Confirmer la délégation (délégant)")} bouton={t("Confirmer")} petit action={action} caches={{ id: did }} envoi={t("Confirmer")} />
  );
  const accepter = (did: string) => (
    <Op op="delegation-accepter" titre={t("Accepter la délégation (délégataire)")} bouton={t("Accepter")} petit action={action} caches={{ id: did }} envoi={t("Accepter")} />
  );

  if (!delegations.length)
    return (
      <PremiersPas
        icone="swap_horiz"
        titre="Aucune délégation enregistrée"
        texte="Déléguez un pouvoir ou une signature pour une période donnée, avec un plafond si l’acte en prévoit un. Le délégant confirme, le délégataire accepte, puis la délégation expire d’elle-même."
        etapes={[
          ["Définir", "Acte, entité, plafond et période."],
          ["Confirmer", "Par le délégant."],
          ["Accepter", "Par le délégataire."],
          ["Suivre", "Expiration ou révocation motivée."],
        ]}
        action={actions}
      />
    );

  const pourMoi = delegations.filter((x) => !terminee(x) && ((texte(x.delegateId) === moi && x.confirmedAt && !x.acceptedAt) || (texte(x.delegatorId) === moi && !x.confirmedAt)));
  const nb = { encours: delegations.filter((x) => !terminee(x)).length, attente: delegations.filter(enAttente).length, terminees: delegations.filter(terminee).length };
  const visibles = delegations.filter((x) => (filtre === "encours" ? !terminee(x) : filtre === "attente" ? enAttente(x) : filtre === "terminees" ? terminee(x) : true));

  return (
    <>
      {pourMoi.map((x) => {
        const did = idDe(x);
        const aConfirmer = texte(x.delegatorId) === moi && !x.confirmedAt;
        return (
          <div key={did} className="flex flex-wrap items-center gap-space-md rounded-2xl border border-warning-line bg-warning-tint px-space-lg py-space-md">
            <span className="material-symbols-outlined text-icon-md text-warning">how_to_reg</span>
            <div className="min-w-0 flex-1">
              <p className="text-body-md font-semibold text-ink">{aConfirmer ? t("Une délégation attend votre confirmation") : t("Une délégation attend votre acceptation")}</p>
              <p className="text-body-sm text-on-surface-variant">
                {t("{de} → {a} : {actes}, du {debut} au {fin}.", {
                  de: nom(x.delegatorId),
                  a: nom(x.delegateId),
                  actes: liste(x.acts).map(libActe).join(", "),
                  debut: jour(x.startDate),
                  fin: jour(x.endDate),
                })}
              </p>
            </div>
            {aConfirmer ? confirmer(did) : accepter(did)}
          </div>
        );
      })}
      <div className="grid items-start gap-space-lg xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-space-md">
          <PucesFiltre
            label={t("Filtrer les délégations")}
            actif={filtre}
            choisir={setFiltre}
            options={[
              { id: "encours", libelle: "En cours", n: nb.encours },
              { id: "attente", libelle: "En attente", n: nb.attente },
              { id: "terminees", libelle: "Terminées", n: nb.terminees },
              { id: "toutes", libelle: "Toutes", n: delegations.length },
            ]}
          />
          {visibles.length ? (
            visibles.map((x) => {
              const did = idDe(x);
              const fini = terminee(x);
              const debut = iso(premier(x, "startDate", "startsAt"));
              const fin = iso(premier(x, "endDate", "endsAt"));
              const duree = debut && fin ? Math.max(1, jours(debut, fin)) : 0;
              const ecoule = duree ? (jours(debut, aujourdhui) / duree) * 100 : 0;
              const reste = fin ? jours(aujourdhui, fin) : null;
              const restant =
                fini || reste === null
                  ? ""
                  : aujourdhui < debut
                    ? t("Démarre le {date}", { date: jour(debut) })
                    : reste < 0
                      ? t("Échue")
                      : reste === 0
                        ? t("Expire aujourd’hui")
                        : t("Expire dans {n} j", { n: reste });
              const seuil = nombre(x.threshold);
              return (
                <article key={did} className={cn(CARTE_G, "p-space-lg", fini && "opacity-70")}>
                  <div className="flex flex-wrap items-center gap-space-md">
                    <button type="button" onClick={() => panneau.ouvrir(did, x)} className="flex min-w-0 flex-1 items-center gap-space-sm text-left">
                      <Avatar initiales={initiales(nom(x.delegatorId))} size="lg" tone="secondary" />
                      <span className="min-w-0">
                        <span className="block truncate text-body-sm font-semibold text-ink">{nom(x.delegatorId)}</span>
                        <span className="block text-label-sm text-on-surface-variant">{t("Délégant")}</span>
                      </span>
                      <span className="flex w-20 shrink-0 items-center text-outline">
                        <span className="flex-1 border-t border-dashed border-outline" />
                        <span className="material-symbols-outlined text-icon-md">arrow_forward</span>
                      </span>
                      <Avatar initiales={initiales(nom(x.delegateId))} size="lg" />
                      <span className="min-w-0">
                        <span className="block truncate text-body-sm font-semibold text-ink">{nom(x.delegateId)}</span>
                        <span className="block text-label-sm text-on-surface-variant">{texte(x.kind) === "substitution" ? t("Subdélégataire") : t("Délégataire")}</span>
                      </span>
                    </button>
                    {!fini && !x.confirmedAt ? (
                      <Badge tone="warning">{t("À confirmer")}</Badge>
                    ) : !fini && !x.acceptedAt ? (
                      <Badge tone="info">{t("À accepter")}</Badge>
                    ) : (
                      <Statut v={texte(x.status)} />
                    )}
                  </div>
                  <div className="mt-space-md flex flex-wrap items-center gap-space-xs">
                    {liste(x.acts).map((a) => (
                      <span key={texte(a)} className="rounded-lg bg-surface-container-low px-space-sm py-1 text-label-sm text-on-surface">
                        {libActe(a)}
                      </span>
                    ))}
                    {seuil !== null && (
                      <span className="rounded-lg bg-success-tint px-space-sm py-1 text-label-sm font-semibold tabular text-success">
                        {t("≤ {montant}", { montant: seuil.toLocaleString("fr-FR") })}
                      </span>
                    )}
                    {liste(x.entityIds).map((e) => (
                      <span key={texte(e)} className="rounded-lg border border-line px-space-sm py-1 text-label-sm text-on-surface-variant">
                        {entites.find((n) => n.id === texte(e))?.nom ?? texte(e)}
                      </span>
                    ))}
                  </div>
                  <div className="mt-space-md flex items-center gap-space-sm">
                    <span className="text-label-sm tabular text-on-surface-variant">{jour(debut)}</span>
                    <Barre pct={fini ? 100 : ecoule} ton={fini ? "muted" : reste !== null && reste <= 7 ? "warning" : "forest"} className="flex-1" />
                    <span className="text-label-sm tabular text-on-surface-variant">{jour(fin) || t("sans terme")}</span>
                    <span className={cn("w-36 text-right text-label-sm font-semibold", reste !== null && reste <= 7 && !fini ? "text-warning" : "text-on-surface-variant")}>{restant}</span>
                  </div>
                  {!fini && (
                    <div className="mt-space-md flex flex-wrap justify-end gap-space-xs border-t border-line pt-space-sm">
                      {!x.confirmedAt && confirmer(did)}
                      {Boolean(x.confirmedAt) && !x.acceptedAt && accepter(did)}
                      <Op
                        op="delegation-revoquer"
                        titre={t("Révoquer la délégation")}
                        envoi="Révoquer la délégation"
                        bouton={t("Révoquer")}
                        petit
                        action={action}
                        caches={{ id: did }}
                        champs={[{ nom: "reason", label: t("Motif"), type: "zone", motif: true, requis: true }]}
                      />
                    </div>
                  )}
                </article>
              );
            })
          ) : (
            <p className={cn(CARTE_G, "p-space-lg text-body-sm text-on-surface-variant")}>{t("Aucune délégation dans ce filtre.")}</p>
          )}
        </div>
        <aside className="flex flex-col gap-space-lg">
          <section className={cn(CARTE_G, "p-space-lg")}>
            <h3 className={TITRE_G}>{t("Actes délégables")}</h3>
            <p className="text-label-sm text-on-surface-variant">{t("Catalogue des actes qu’une délégation peut couvrir.")}</p>
            <ul className="mt-space-sm">
              {catalogue.map((a) => (
                <li key={texte(premier(a, "key", "id"))} className="flex items-center gap-space-sm border-t border-line py-space-sm first:border-t-0">
                  <span className="material-symbols-outlined text-icon-md text-forest-secondary">verified_user</span>
                  <span className="min-w-0 flex-1 text-body-sm text-ink">{texte(premier(a, "label", "title", "name", "key"))}</span>
                  {a.thresholded === true && <Badge tone="info">{t("Avec plafond")}</Badge>}
                </li>
              ))}
            </ul>
          </section>
          <section className={cn(CARTE_G, "p-space-lg")}>
            <h3 className={TITRE_G}>{t("Bon à savoir")}</h3>
            <ul className="mt-space-xs list-disc space-y-1 pl-5 text-body-sm text-on-surface-variant">
              <li>{t("Une délégation s’applique une fois confirmée par le délégant et acceptée par le délégataire.")}</li>
              <li>{t("Elle expire d’elle-même à sa date de fin ; une révocation anticipée demande un motif.")}</li>
              <li>{t("L’administrateur de l’organisation n’est jamais approbateur d’une demande.")}</li>
            </ul>
          </section>
        </aside>
      </div>
      <Panneau panneau={panneau} titre={`${nom(panneau.ouvert?.ligne.delegatorId)} → ${nom(panneau.ouvert?.ligne.delegateId)}`} description={texte(premier(panneau.ouvert?.ligne ?? {}, "reference"))}>
        {(d) => (
          <>
            <div className="flex flex-wrap items-center gap-space-sm">
              <Statut v={texte(d.status)} />
            </div>
            <FicheBrute
              objet={{
                ...d,
                kind: t(texte(d.kind) === "substitution" ? "Subdélégation (substitution)" : "Délégation"),
                delegatorId: nom(d.delegatorId),
                delegateId: nom(d.delegateId),
                acts: liste(d.acts).map(libActe),
                entityIds: liste(d.entityIds).map((e) => entites.find((x) => x.id === texte(e))?.nom ?? texte(e)),
              }}
              sauf={["status"]}
            />
          </>
        )}
      </Panneau>
    </>
  );
}
