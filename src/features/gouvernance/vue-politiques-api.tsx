"use client";

import { useState, useTransition } from "react";
import { Badge, Select } from "@/components/ui";
import { FicheBrute } from "@/features/commun/fiche-brute";
import { type Brut, id as idDe, iso, jour, liste, nombre, objet, premier, texte } from "@/lib/api/brut";
import { cn } from "@/lib/cn";
import { CARTE_G, Indicateur, PremiersPas, TITRE_G } from "./elements-api";
import type { PolitiquesApi } from "@/lib/api/gouvernance-reelle";
import { Carte, Statut, Tableau, Vide } from "@/features/commun/blocs-module";
import { Op, optionsPersonnes } from "@/features/commun/operation-champs";
import { Panneau, usePanneau } from "@/features/commun/panneau";
import { BOUTON_OPERATION } from "@/features/risques/operation";
import { comparerPolitique, lireDetailDiffusion, lireDiffusion, lirePolitique, lireVersionPolitique, operationGouvernance as action } from "./actions-gouvernance";
import { nomDe } from "./options-api";
import { useT } from "@/i18n/client";

const NIVEAUX = [
  { value: "internal", label: "Interne (direction)" },
  { value: "instance", label: "Instance (conseil)" },
];
const fichier = (type: string, p: Record<string, string>) => `/gouvernance/fichier?${new URLSearchParams({ type, ...p }).toString()}`;
const versionDe = (x: Brut) => texte(premier(objet(x.currentVersion ?? x.latestVersion), "version", "number") ?? premier(x, "currentVersion", "version", "latestVersion"));

type Colonne = "brouillon" | "relecture" | "approbation" | "publiee";
const COLONNES: { id: Colonne; libelle: string; point: string }[] = [
  { id: "brouillon", libelle: "Brouillons", point: "bg-outline" },
  { id: "relecture", libelle: "En relecture", point: "bg-info" },
  { id: "approbation", libelle: "En approbation", point: "bg-warning" },
  { id: "publiee", libelle: "Publiées", point: "bg-forest-secondary" },
];
/** Dernière version d’une politique (la plus haute). */
const derniere = (x: Brut) => liste(x.versions).reduce<Brut | null>((m, v) => (!m || (nombre(v.version) ?? 0) > (nombre(m.version) ?? 0) ? v : m), null);
/** Colonne du cycle de vie, d’après la version en vigueur et le statut de la dernière version. */
function colonne(x: Brut): Colonne {
  const st = texte(derniere(x)?.status ?? x.status);
  if (["in-review", "review", "reviewing", "submitted-for-review"].includes(st)) return "relecture";
  if (["pending-approval", "submitted", "approval", "approved", "awaiting-approval"].includes(st)) return "approbation";
  if (["published", "in-force", "effective", "active"].includes(st) || x.inForceVersion) return "publiee";
  return "brouillon";
}

/** Actions de l’onglet, posées dans le bandeau de la page (et dans la page d’accueil d’un onglet vide). */
export function ActionsPolitiquesApi({ donnees }: { donnees: PolitiquesApi }) {
  const t = useT();
  const optEntites = donnees.entites.map((e) => ({ value: e.id, label: e.nom }));
  const opPersonnes = optionsPersonnes(donnees.personnes);
  const creer = (
    <Op
      op="politique-creer"
      titre={t("Rédiger une politique")}
      envoi="Rédiger une politique"
      bouton={t("Nouvelle politique")}
      icone="add"
      principal
      action={action}
      etapes={[
        {
          id: "identification",
          label: "Identification",
          description: "Intitulé, entité, propriétaire et niveau d’approbation.",
          champs: [
            { nom: "title", label: t("Intitulé"), requis: true },
            { nom: "entityId", label: t("Entité"), type: "choix", options: optEntites, requis: true },
            { nom: "ownerId", label: t("Propriétaire"), type: "choix", options: opPersonnes, requis: true },
            { nom: "level", label: t("Niveau d’approbation"), type: "choix", options: NIVEAUX },
          ],
        },
        {
          id: "application",
          label: "Champ d’application",
          champs: [
            { nom: "appliesTo", label: t("S’applique à"), type: "choix", options: optEntites },
            { nom: "includeChildren", label: t("Inclure les entités filles"), type: "case", defaut: "true" },
          ],
        },
        {
          id: "contenu",
          label: "Contenu",
          description: "Première section ; le texte se complète ensuite.",
          champs: [
            { nom: "titreSection", label: t("Titre de la première section"), defaut: t("Dispositions") },
            { nom: "contenu", label: t("Contenu"), type: "zone" },
          ],
        },
      ]}
    />
  );
  const importer = (
    <Op
      op="politiques-importer"
      titre={t("Importer des politiques")}
      envoi="Importer des politiques"
      bouton={t("Importer")}
      icone="upload"
      action={action}
      champs={[{ nom: "items", label: t("Politiques (JSON)"), type: "zone", requis: true, aide: t("[{ reference, title, entityId, ownerId, level, effectiveDate, sections, originalStatus }]") }]}
    />
  );
  return (
    <>
      {importer}
      {creer}
    </>
  );
}

export function PolitiquesGouvernanceApi({ donnees }: { donnees: PolitiquesApi }) {
  const t = useT();
  const actions = <ActionsPolitiquesApi donnees={donnees} />;
  const { politiques, enVigueur, aLire, groupes, personnes, entites, aujourdhui } = donnees;
  const panneau = usePanneau(lirePolitique);
  const optEntites = entites.map((e) => ({ value: e.id, label: e.nom }));
  const proprietaire = (x: Brut) => personnes.find((p) => p.id === texte(x.ownerId))?.nom ?? nomDe(premier(x, "owner", "ownerId"));
  const actives = politiques.filter((x) => !x.archived);

  const groupe = (
    <Op
      op="groupe-creer"
      titre={t("Créer un groupe de diffusion")}
      envoi="Créer un groupe de diffusion"
      bouton={t("Groupe")}
      icone="group_add"
      petit
      action={action}
      champs={[
        { nom: "name", label: t("Nom"), requis: true },
        { nom: "entityId", label: t("Entité"), type: "choix", options: optEntites, requis: true },
        { nom: "memberIds", label: t("Membres"), aide: t("Identifiants séparés par des virgules.") },
      ]}
    />
  );
  const aLireBloc = aLire.length > 0 && (
    <section className="rounded-2xl border border-info-line bg-info-tint p-space-lg">
      <div className="flex items-center gap-space-sm">
        <span className="material-symbols-outlined text-icon-md text-info">menu_book</span>
        <h3 className="text-body-md font-semibold text-ink">{t("{n} politique(s) à lire et attester", { n: aLire.length })}</h3>
      </div>
      <ul className="mt-space-sm flex flex-col gap-space-xs">
        {aLire.map((x) => (
          <li key={idDe(x) || texte(x.distributionId)} className="flex flex-wrap items-center gap-space-sm rounded-xl bg-surface-container-lowest px-space-md py-space-sm">
            <span className="min-w-0 flex-1 text-body-sm font-semibold text-ink">{texte(premier(x, "title", "policyTitle"))}</span>
            {jour(x.dueDate) && (
              <span className={cn("text-label-sm tabular", iso(x.dueDate) < aujourdhui ? "text-danger" : "text-on-surface-variant")}>{t("Avant le {date}", { date: jour(x.dueDate) })}</span>
            )}
            <Attester distribution={texte(premier(x, "distributionId", "id", "_id"))} />
          </li>
        ))}
      </ul>
    </section>
  );

  if (!actives.length)
    return (
      <>
        {aLireBloc}
        <PremiersPas
          icone="description"
          titre="Rédigez votre première politique"
          texte="Partez d’un document existant ou d’une page blanche. La politique passe en relecture puis en approbation, avant sa publication et sa diffusion avec attestation de lecture."
          etapes={[
            ["Rédiger", "Intitulé, propriétaire, sections."],
            ["Faire relire", "Par les relecteurs désignés."],
            ["Approuver", "Par la direction ou l’instance."],
            ["Diffuser", "À une population, avec attestation."],
          ]}
          action={actions}
        />
      </>
    );

  const echues = actives.filter((x) => objet(x.markers).reviewOverdue === true).length;
  const aRevoir = actives.filter((x) => objet(x.markers).toReview === true).length;
  return (
    <>
      <div className="grid gap-space-lg sm:grid-cols-2 xl:grid-cols-4">
        <Indicateur icone="verified" valeur={enVigueur.length} libelle="En vigueur" ton="success" />
        <Indicateur icone="edit_document" valeur={actives.filter((x) => colonne(x) !== "publiee").length} libelle="En préparation" ton="info" />
        <Indicateur icone="event_busy" valeur={echues} libelle="Revues échues" ton="danger" />
        <Indicateur icone="sync_problem" valeur={aRevoir} libelle="À revoir (obligation modifiée)" ton="warning" />
      </div>
      {aLireBloc}
      <div className="grid gap-space-md md:grid-cols-2 xl:grid-cols-4">
        {COLONNES.map((c) => {
          const items = actives.filter((x) => colonne(x) === c.id);
          return (
            <section key={c.id} aria-label={t(c.libelle)} className="rounded-2xl bg-surface-container-low p-space-sm">
              <div className="flex items-center gap-space-xs px-space-xs pb-space-sm pt-space-xs">
                <span className={cn("h-2 w-2 rounded-full", c.point)} />
                <h3 className="flex-1 text-body-sm font-semibold text-ink">{t(c.libelle)}</h3>
                <span className="text-label-sm tabular text-on-surface-variant">{items.length}</span>
              </div>
              <div className="flex flex-col gap-space-xs">
                {items.map((x) => {
                  const v = derniere(x);
                  const m = objet(x.markers);
                  const revue = iso(premier(x, "nextReviewDate") ?? v?.nextReviewDate);
                  const info = m.reviewOverdue
                    ? { icone: "error", texte: t("Revue échue"), c: "text-danger" }
                    : m.toReview
                      ? { icone: "sync_problem", texte: t("À revoir"), c: "text-warning" }
                      : c.id === "publiee" && revue
                        ? { icone: "event", texte: t("Revue le {date}", { date: jour(revue) }), c: "text-success" }
                        : c.id === "relecture"
                          ? { icone: "rate_review", texte: t("{n} relecture(s)", { n: liste(v?.reviews).length }), c: "text-info" }
                          : jour(premier(x, "updatedAt", "createdAt"))
                            ? { icone: "edit", texte: t("Modifiée le {date}", { date: jour(premier(x, "updatedAt", "createdAt")) }), c: "text-on-surface-variant" }
                            : { icone: "edit", texte: t("Rédaction en cours"), c: "text-on-surface-variant" };
                  return (
                    <button
                      key={idDe(x)}
                      type="button"
                      onClick={() => panneau.ouvrir(idDe(x), x)}
                      className="rounded-xl border border-line bg-surface-container-lowest px-space-md py-space-sm text-left transition-shadow hover:shadow-sm"
                    >
                      <span className="block text-body-sm font-semibold leading-snug text-ink">{texte(x.title)}</span>
                      <span className="mt-space-xs block text-label-sm text-on-surface-variant">
                        <span className="font-mono">v{texte(v?.version ?? versionDe(x)) || "1"}</span> · {proprietaire(x)}
                      </span>
                      <span className={cn("mt-1 flex items-center gap-1 text-label-sm", info.c)}>
                        <span className="material-symbols-outlined text-icon-sm">{info.icone}</span>
                        {info.texte}
                      </span>
                    </button>
                  );
                })}
                {!items.length && <p className="px-space-xs pb-space-xs text-label-sm text-outline">{t("Aucune politique")}</p>}
              </div>
            </section>
          );
        })}
      </div>
      <section className={cn(CARTE_G, "p-space-lg")}>
        <div className="flex items-center gap-space-sm">
          <div className="flex-1">
            <h3 className={TITRE_G}>{t("Groupes de diffusion")}</h3>
            <p className="text-label-sm text-on-surface-variant">{t("Populations ciblées lors de la diffusion d’une politique publiée.")}</p>
          </div>
          {groupe}
        </div>
        {groupes.length ? (
          <ul className="mt-space-sm flex flex-wrap gap-space-sm">
            {groupes.map((g) => (
              <li key={idDe(g)} className="flex items-center gap-space-sm rounded-xl border border-line px-space-md py-space-sm">
                <span className="material-symbols-outlined text-icon-md text-forest-secondary">groups</span>
                <span className="text-body-sm font-semibold text-ink">{texte(g.name)}</span>
                <span className="text-label-sm tabular text-on-surface-variant">{t("{n} membre(s)", { n: liste(g.memberIds).length })}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-space-xs text-body-sm text-on-surface-variant">{t("Aucun groupe : créez-en un avant la première diffusion.")}</p>
        )}
      </section>
      <Panneau panneau={panneau} titre={texte(panneau.ouvert?.ligne.title)}>
        {(d) => <DetailPolitique id={panneau.ouvert?.id ?? ""} d={d} donnees={donnees} />}
      </Panneau>
    </>
  );
}

function DetailPolitique({ id, d, donnees }: { id: string; d: Brut; donnees: PolitiquesApi }) {
  const tr = useT();
  const p = objet(d.detail);
  const versions = liste(p.versions);
  const derniere = versions.length ? versions[versions.length - 1] : objet(p.currentVersion ?? p.latestVersion);
  const v = texte(premier(derniere, "version", "number")) || versionDe(p);
  const statutV = texte(derniere.status);
  // Texte complet de la version (`GET /policies/{id}/versions/{v}`) quand il est lisible, sinon l’aperçu du détail.
  const complete = objet(objet(d.version).version ?? d.version);
  const sections = liste(complete.sections).length ? liste(complete.sections) : liste(derniere.sections);
  const annexes = liste(complete.annexes).length ? liste(complete.annexes) : liste(derniere.annexes);
  const diffusions = liste(d.diffusions);
  const cv = { id, v };
  const opPersonnes = optionsPersonnes(donnees.personnes);
  const optEntites = donnees.entites.map((e) => ({ value: e.id, label: e.nom }));
  return (
    <>
      <div className="flex flex-wrap items-center gap-space-sm">
        <Statut v={texte(p.status)} />
        {v && <Badge tone="muted">{tr("Version {v}", { v })}</Badge>}
        {statutV && <Statut v={statutV} />}
      </div>
      <div className="flex flex-wrap gap-space-sm">
        {(statutV === "draft" || statutV === "returned") && (
          <>
            <Op
              op="politique-version-modifier"
              titre={tr("Modifier le brouillon")}
              envoi="Modifier le brouillon"
              bouton={tr("Modifier")}
              icone="edit"
              action={action}
              caches={cv}
              champs={[
                { nom: "title", label: tr("Intitulé"), defaut: texte(derniere.title ?? p.title) },
                { nom: "titreSection", label: tr("Titre de section"), defaut: texte(objet(sections[0]).title) || tr("Dispositions") },
                { nom: "contenu", label: tr("Contenu"), type: "zone", defaut: texte(objet(sections[0]).body) },
              ]}
            />
            <Op
              op="politique-soumettre"
              titre={tr("Soumettre à la relecture")}
              envoi="Soumettre à la relecture"
              bouton={tr("Soumettre")}
              icone="send"
              action={action}
              caches={cv}
              champs={[
                { nom: "reviewers", label: tr("Relecteur"), type: "choix", options: opPersonnes, requis: true },
                { nom: "dueDate", label: tr("Échéance de relecture"), type: "date" },
              ]}
            />
            <Op
              op="politique-annexe"
              titre={tr("Ajouter une annexe")}
              envoi="Ajouter une annexe"
              bouton={tr("Annexe")}
              icone="attach_file"
              action={action}
              caches={cv}
              champs={[{ nom: "fichier", label: tr("Fichier"), type: "fichier", requis: true }]}
            />
            <Op op="politique-version-supprimer" titre={tr("Supprimer le brouillon")} bouton={tr("Supprimer")} icone="delete" action={action} caches={cv} envoi={tr("Supprimer")} />
          </>
        )}
        {statutV === "in-review" || statutV === "submitted" ? (
          <>
            <Op
              op="politique-commenter"
              titre={tr("Commenter la version")}
              envoi="Commenter la version"
              bouton={tr("Commenter")}
              icone="comment"
              action={action}
              caches={cv}
              champs={[{ nom: "text", label: tr("Commentaire"), type: "zone", requis: true }]}
            />
            <Op op="politique-relue" titre={tr("Marquer comme relue")} bouton={tr("Relue")} icone="done" action={action} caches={cv} envoi={tr("Confirmer")} />
            <Op
              op="politique-renvoyer"
              titre={tr("Renvoyer à l’auteur")}
              envoi="Renvoyer à l’auteur"
              bouton={tr("Renvoyer")}
              icone="undo"
              action={action}
              caches={cv}
              champs={[{ nom: "reason", label: tr("Motif"), type: "zone", motif: true, requis: true }]}
            />
            <Op
              op="politique-approuver"
              titre={tr("Approuver la version")}
              envoi="Approuver la version"
              bouton={tr("Approuver")}
              icone="verified"
              action={action}
              caches={cv}
              champs={[{ nom: "decisionReference", label: tr("Référence de la décision d’instance"), aide: tr("Requise pour une politique de niveau instance.") }]}
            />
          </>
        ) : null}
        {statutV === "approved" && (
          <Op
            op="politique-publier"
            titre={tr("Publier la version")}
            envoi="Publier la version"
            bouton={tr("Publier")}
            icone="publish"
            action={action}
            caches={cv}
            champs={[
              { nom: "effectiveDate", label: tr("Date d’effet"), type: "date" },
              { nom: "nextReviewDate", label: tr("Prochaine revue"), type: "date" },
              { nom: "retroactiveReason", label: tr("Justification d’une date d’effet passée"), type: "zone" },
            ]}
          />
        )}
        {(statutV === "published" || texte(p.status) === "in-force" || texte(p.status) === "active") && (
          <>
            <Op op="politique-nouvelle-version" titre={tr("Ouvrir une nouvelle version")} bouton={tr("Nouvelle version")} icone="add" action={action} caches={{ id }} envoi={tr("Ouvrir")} />
            <Op
              op="politique-revue"
              titre={tr("Revue périodique sans changement")}
              envoi="Revue périodique sans changement"
              bouton={tr("Revue")}
              icone="event_available"
              action={action}
              caches={{ id }}
              champs={[
                { nom: "justification", label: tr("Justification"), type: "zone", motif: true, requis: true },
                { nom: "nextReviewDate", label: tr("Prochaine revue"), type: "date", requis: true },
              ]}
            />
            <Op op="politique-revue-confirmer" titre={tr("Confirmer la revue périodique")} bouton={tr("Confirmer la revue")} icone="done_all" action={action} caches={{ id }} envoi={tr("Confirmer")} />
            <Op
              op="diffusion-creer"
              titre={tr("Diffuser la politique")}
              envoi="Diffuser la politique"
              bouton={tr("Diffuser")}
              icone="campaign"
              action={action}
              caches={{ policyId: id }}
              champs={[
                { nom: "entites", label: tr("Entité destinataire"), type: "choix", options: [{ value: "", label: "–" }, ...optEntites] },
                { nom: "includeChildren", label: tr("Inclure les entités filles"), type: "case", defaut: "true" },
                { nom: "groupes", label: tr("Groupe destinataire"), type: "choix", options: [{ value: "", label: "–" }, ...donnees.groupes.map((g) => ({ value: idDe(g), label: texte(g.name) }))] },
                { nom: "dueDate", label: tr("Échéance d’attestation"), type: "date", requis: true },
              ]}
            />
          </>
        )}
        <Op
          op="politique-archiver"
          titre={tr("Archiver la politique")}
          envoi="Archiver la politique"
          bouton={tr("Archiver")}
          icone="archive"
          action={action}
          caches={{ id }}
          champs={[{ nom: "reason", label: tr("Motif"), type: "zone", motif: true, requis: true }]}
        />
        {texte(p.status) === "draft" && (
          <Op op="politique-supprimer" titre={tr("Supprimer la politique")} bouton={tr("Supprimer la politique")} icone="delete_forever" action={action} caches={{ id }} envoi={tr("Supprimer")} />
        )}
      </div>
      {sections.map((s, i) => (
        <section key={i} className="flex flex-col gap-space-xs">
          <h3 className="font-label-md text-label-md">{texte(objet(s).title)}</h3>
          <p className="whitespace-pre-wrap text-body-sm">{texte(objet(s).body)}</p>
        </section>
      ))}
      {annexes.length > 0 && (
        <div className="flex flex-wrap gap-space-xs">
          {annexes.map((a, i) => (
            <a key={i} href={fichier("politique-annexe", { id, v, n: texte(premier(a, "n", "number")) || String(i + 1) })} className="text-body-sm text-primary-container underline">
              {texte(premier(a, "name", "fileName")) || tr("Annexe {v1}", { v1: i + 1 })}
            </a>
          ))}
        </div>
      )}
      {d.taux != null && (
        <Carte titre={tr("Taux d’attestation de la version {v}", { v })} sous={tr("Toutes diffusions confondues ; une attestation d’une version ne vaut jamais pour une autre.")}>
          <Taux t={objet(d.taux)} />
        </Carte>
      )}
      {versions.length > 1 && <AutreVersion id={id} versions={versions.map((x) => texte(premier(x, "version", "number"))).filter((x) => x && x !== v)} />}
      {versions.length > 1 && <Comparaison id={id} versions={versions.map((x) => texte(premier(x, "version", "number")))} />}
      <Carte titre={tr("Diffusions et attestations")}>
        <Tableau
          colonnes={[tr("Diffusion"), tr("Échéance"), tr("Taux d’attestation"), ""]}
          vide={tr("Aucune diffusion.")}
          lignes={diffusions.map((x) => {
            const did = idDe(x);
            const taux = nombre(premier(x, "rate", "attestationRate"));
            return {
              cle: did,
              cellules: [
                jour(premier(x, "createdAt", "startDate")),
                jour(x.dueDate),
                <span key="t" className="tabular">
                  {taux !== null ? `${Math.round(taux * (taux <= 1 ? 100 : 1))} %` : "–"}
                </span>,
                <div key="o" className="flex flex-wrap justify-end gap-space-xs">
                  <DetailDiffusion id={did} />
                  <Op
                    op="diffusion-completer"
                    titre="Compléter la diffusion"
                    bouton="Compléter"
                    petit
                    description="Ajoute les nouveaux arrivants du périmètre."
                    action={action}
                    caches={{ id: did }}
                    envoi="Compléter"
                  />
                  <a
                    href={fichier("diffusion-export", { id: did })}
                    className="flex h-8 items-center rounded bg-surface-container px-3 font-label-sm text-label-sm font-semibold text-primary-container"
                  >
                    Export
                  </a>
                </div>,
              ],
            };
          })}
        />
      </Carte>
    </>
  );
}

function Comparaison({ id, versions }: { id: string; versions: string[] }) {
  const tr = useT();
  const [res, setRes] = useState<{ donnees?: unknown; erreur?: string } | null>(null);
  const [enCours, lancer] = useTransition();
  const a = versions[versions.length - 2];
  const b = versions[versions.length - 1];
  return (
    <div className="flex flex-col gap-space-sm">
      <button type="button" disabled={enCours} onClick={() => lancer(async () => setRes(await comparerPolitique(id, a, b)))} className={`${BOUTON_OPERATION} self-start`}>
        {tr("Comparer v{a} et v{b}", { a, b })}
      </button>
      {res?.erreur && <Vide>{res.erreur}</Vide>}
      {res?.donnees !== undefined && <pre className="max-h-80 overflow-auto rounded bg-surface-container p-space-sm text-label-sm">{JSON.stringify(res.donnees, null, 2)}</pre>}
    </div>
  );
}

/** Lecture puis attestation d’une politique diffusée. */
function Attester({ distribution }: { distribution: string }) {
  const tr = useT();
  const [lu, setLu] = useState<{ donnees?: Brut; erreur?: string } | null>(null);
  const [enCours, lire] = useTransition();
  if (!lu)
    return (
      <button type="button" disabled={enCours} onClick={() => lire(async () => setLu(await lireDiffusion(distribution)))} className={BOUTON_OPERATION}>
        {tr("Lire")}
      </button>
    );
  if (lu.erreur) return <Vide>{lu.erreur}</Vide>;
  const sections = liste(objet(lu.donnees).sections ?? objet(objet(lu.donnees).version).sections);
  return (
    <div className="flex flex-col gap-space-sm">
      {sections.map((s, i) => (
        <p key={i} className="whitespace-pre-wrap text-body-sm">
          <strong>{texte(objet(s).title)}</strong> · {texte(objet(s).body)}
        </p>
      ))}
      <Op op="diffusion-attester" titre={tr("Attester la lecture")} bouton={tr("J’atteste avoir lu")} icone="draw" action={action} caches={{ id: distribution }} envoi={tr("Attester")} />
    </div>
  );
}

/** Taux rendu en fraction (0,875) ou en pourcentage (87,5) : affiché à une décimale. */
const pourcent = (r: number) => `${(r > 0 && r < 1 ? r * 100 : r).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %`;

/** Taux d’attestation : numérateur / dénominateur, taux à une décimale, règle de calcul et ventilations. */
function Taux({ t }: { t: Brut }) {
  const tr = useT();
  const taux = nombre(premier(t, "rate", "percentage", "value"));
  const num = texte(premier(t, "numerator", "attested", "count"));
  const den = texte(premier(t, "denominator", "total", "recipients"));
  const ventilations = (["byEntity", "byRole", "byGroup"] as const).map((k) => [k, liste(t[k])] as const).filter(([, l]) => l.length);
  const LIB = { byEntity: "Par entité", byRole: "Par rôle", byGroup: "Par groupe" };
  return (
    <div className="flex flex-col gap-space-sm">
      <p className="text-body-md">
        <span className="font-semibold tabular">{taux !== null ? pourcent(taux) : "–"}</span>
        {num && den && <span className="text-on-surface-variant tabular"> {tr("· {num} attestation(s) sur {den}", { num, den })}</span>}
      </p>
      {texte(premier(t, "rule", "formula", "method")) && <p className="text-label-sm text-on-surface-variant">{tr("Règle : {texte}", { texte: texte(premier(t, "rule", "formula", "method")) })}</p>}
      {ventilations.map(([k, l]) => (
        <div key={k} className="flex flex-col gap-space-xs">
          <p className="font-label-md text-label-md">{tr(LIB[k])}</p>
          <Tableau
            colonnes={["", tr("Attestations"), tr("Taux")]}
            vide=""
            lignes={l.map((x, i) => {
              const r = nombre(premier(x, "rate", "percentage"));
              return {
                cle: String(i),
                cellules: [
                  texte(premier(x, "name", "label", "key", "id")),
                  <span key="n" className="tabular">
                    {texte(premier(x, "numerator", "attested"))} / {texte(premier(x, "denominator", "total"))}
                  </span>,
                  <span key="t" className="tabular">
                    {r !== null ? pourcent(r) : "–"}
                  </span>,
                ],
              };
            })}
          />
        </div>
      ))}
      {texte(premier(t, "excludedDeactivated", "deactivated")) && (
        <p className="text-label-sm text-on-surface-variant">{tr("Comptes désactivés sortis du calcul : {texte}", { texte: texte(premier(t, "excludedDeactivated", "deactivated")) })}</p>
      )}
    </div>
  );
}

/** Lecture du texte complet d’une version antérieure. */
function AutreVersion({ id, versions }: { id: string; versions: string[] }) {
  const tr = useT();
  const [choix, setChoix] = useState(versions.at(-1) ?? "");
  const [res, setRes] = useState<{ donnees?: Brut; erreur?: string } | null>(null);
  const [enCours, lancer] = useTransition();
  if (!versions.length) return null;
  const v = objet(objet(res?.donnees).version ?? res?.donnees);
  return (
    <div className="flex flex-col gap-space-sm">
      <div className="flex flex-wrap items-center gap-space-sm">
        <Select
          aria-label={tr("Version à lire")}
          value={choix}
          onChange={(e) => setChoix(e.target.value)}
          options={versions.map((x) => ({ value: x, label: tr("Version {x}", { x }) }))}
          className="w-36"
        />
        <button type="button" disabled={enCours || !choix} onClick={() => lancer(async () => setRes(await lireVersionPolitique(id, choix)))} className={BOUTON_OPERATION}>
          {enCours ? tr("Lecture…") : tr("Lire cette version")}
        </button>
      </div>
      {res?.erreur && <Vide>{res.erreur}</Vide>}
      {res?.donnees && (
        <div className="flex flex-col gap-space-sm rounded-lg bg-surface-container-low p-space-md">
          <div className="flex flex-wrap items-center gap-space-sm">
            <Badge tone="muted">
              {tr("Version")} {texte(premier(v, "version", "number")) || choix}
            </Badge>
            {texte(v.status) && <Statut v={texte(v.status)} />}
            {texte(premier(v, "effectiveDate", "publishedAt")) && (
              <span className="text-label-sm text-on-surface-variant">{tr("en vigueur le {jour}", { jour: jour(premier(v, "effectiveDate", "publishedAt")) })}</span>
            )}
          </div>
          {liste(v.sections).map((s, i) => (
            <section key={i} className="flex flex-col gap-space-xs">
              <h3 className="font-label-md text-label-md">{texte(objet(s).title)}</h3>
              <p className="whitespace-pre-wrap text-body-sm">{texte(objet(s).body)}</p>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

/** Détail d’une diffusion : liste figée des destinataires, exclus et taux ventilé. */
function DetailDiffusion({ id }: { id: string }) {
  const tr = useT();
  const [res, setRes] = useState<{ donnees?: Brut; erreur?: string } | null>(null);
  const [ouvert, setOuvert] = useState(false);
  const [enCours, lancer] = useTransition();
  const bouton = (
    <button
      type="button"
      disabled={enCours}
      onClick={() => {
        if (ouvert) return setOuvert(false);
        setOuvert(true);
        if (!res) lancer(async () => setRes(await lireDetailDiffusion(id)));
      }}
      className="flex h-8 items-center rounded bg-surface-container px-3 font-label-sm text-label-sm font-semibold text-primary-container"
    >
      {enCours ? tr("Lecture…") : ouvert ? tr("Masquer") : tr("Détail")}
    </button>
  );
  if (!ouvert || !res) return bouton;
  const detail = objet(res.donnees?.detail);
  const destinataires = liste(premier(detail, "recipients", "frozenList", "list"));
  const exclus = liste(premier(detail, "excluded", "exclusions"));
  return (
    <div className="flex w-full flex-col gap-space-sm text-left">
      {bouton}
      {res.erreur && <Vide>{res.erreur}</Vide>}
      {res.donnees?.taux != null && <Taux t={objet(res.donnees.taux)} />}
      {destinataires.length > 0 && (
        <p className="text-label-sm text-on-surface-variant">
          {tr("Liste figée : {length} destinataire(s)", { length: destinataires.length })}
          {exclus.length ? tr(" · {length} exclu(s)", { length: exclus.length }) : ""}.
        </p>
      )}
      {exclus.length > 0 && (
        <Tableau
          colonnes={[tr("Exclu"), tr("Motif")]}
          vide=""
          lignes={exclus.map((x, i) => ({ cle: String(i), cellules: [nomDe(premier(x, "user", "userId", "name", "email")), texte(premier(x, "reason", "motif"))] }))}
        />
      )}
      <FicheBrute objet={detail} sauf={["recipients", "frozenList", "list", "excluded", "exclusions"]} compacte />
    </div>
  );
}
