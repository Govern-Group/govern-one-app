"use client";

import { Badge, Drawer } from "@/components/ui";
import { type Brut, id as idDe, jour, liste, objet, premier, texte } from "@/lib/api/brut";
import type { Personne } from "@/lib/api/audit-reel";
import { Carte, Gravite, GRAVITES, LIBELLES_STATUT, Statut, Tableau, Vide } from "@/features/commun/blocs-module";
import { Op, optionsPersonnes, type Option } from "@/features/commun/operation-champs";
import { operationAudit } from "./actions-audit";
import { useT } from "@/i18n/client";

const ROLES: Option[] = [
  { value: "auditor", label: "Auditeur" },
  { value: "lead", label: "Chef de mission" },
  { value: "supervisor", label: "Superviseur" },
];
const OUI_NON: Option[] = [
  { value: "true", label: "Approuver" },
  { value: "false", label: "Refuser" },
];
const NIVEAUX: Option[] = [
  { value: "full", label: "Intégral" },
  { value: "summary", label: "Synthèse" },
  { value: "headline", label: "Opinion seule" },
];
const nom = (v: unknown) => texte(v) || texte(premier(objet(v), "displayName", "name", "email", "userId", "id"));

/* ---------------------------------------------------------------- Fiche d’une mission */

/** Fiche complète d’une mission : étapes, équipe, programme de travail, demandes, constats et rapport. */
export function DetailMission({
  mission,
  detail,
  personnes,
  onClose,
}: {
  mission: { id: string; titre: string; statut: string } | null;
  detail: { donnees?: Brut; erreur?: string } | null;
  personnes: Personne[];
  onClose: () => void;
}) {
  const tr = useT();
  const t = useT();
  const d = objet(detail?.donnees);
  const m = objet(d.detail);
  const equipe = liste(m.team);
  const etapes = liste(objet(m.workProgram).steps ?? m.steps ?? m.workProgram);
  const feuilles = liste(d.feuilles);
  const demandes = liste(d.demandes);
  const constats = liste(d.constats);
  const rapport = objet(d.rapport);
  const rapportId = idDe(rapport) || texte(m.reportId);
  const caches = { id: mission?.id ?? "" };
  const opPersonnes = optionsPersonnes(personnes);
  const optEtapes = etapes.map((e) => ({ value: texte(e.key), label: texte(e.title) }));
  const manque = liste(m.missing ?? m.blockers).map((x) => texte(x) || texte(objet(x).label));
  return (
    <Drawer open={!!mission} onClose={onClose} title={mission?.titre ?? ""} description={mission?.statut ? (LIBELLES_STATUT[mission.statut] ?? mission.statut) : ""} width="max-w-4xl">
      {mission && (
        <div className="flex flex-col gap-space-lg">
          {detail?.erreur && <Vide>{detail.erreur}</Vide>}
          {!detail && <Vide>{t("Chargement de la mission…")}</Vide>}
          <div className="flex flex-wrap gap-space-sm">
            <Op
              op="mission-avancer"
              titre={t("Passer à l’étape suivante")}
              bouton={t("Étape suivante")}
              icone="skip_next"
              action={operationAudit}
              caches={caches}
              champs={[{ nom: "reason", label: t("Motif"), type: "zone", motif: true, requis: true }]}
            />
            <Op
              op="mission-independance"
              titre={t("Déclarer mon indépendance")}
              bouton={t("Indépendance")}
              icone="verified_user"
              description={t("Une déclaration de conflit vous retire de la mission.")}
              action={operationAudit}
              caches={caches}
              champs={[
                {
                  nom: "independent",
                  label: t("Déclaration"),
                  type: "choix",
                  options: [
                    { value: "true", label: t("Je suis indépendant(e)") },
                    { value: "false", label: t("Je déclare un conflit d’intérêts") },
                  ],
                },
                { nom: "statement", label: t("Déclaration"), type: "zone", requis: true },
              ]}
            />
            <Op
              op="mission-audites"
              titre={t("Audités de la mission")}
              bouton={t("Audités")}
              icone="groups"
              action={operationAudit}
              caches={caches}
              champs={[{ nom: "auditees", label: t("Audités"), type: "choix", options: opPersonnes }]}
            />
            <Op
              op="mission-annuler"
              titre={t("Annuler la mission")}
              bouton={t("Annuler")}
              icone="cancel"
              action={operationAudit}
              caches={caches}
              champs={[{ nom: "reason", label: t("Motif"), type: "zone", motif: true, requis: true }]}
            />
          </div>
          {manque.length > 0 && <Vide>{t("Pour passer à l’étape suivante : {v1}.", { v1: manque.join(" ; ") })}</Vide>}

          <Carte
            titre={t("Équipe")}
            actions={
              <Op
                op="mission-equipe"
                titre={tr("Affecter un auditeur")}
                bouton={tr("Affecter")}
                icone="person_add"
                petit
                description={tr("Refusé si la personne n’est pas indépendante du périmètre.")}
                action={operationAudit}
                caches={caches}
                champs={[
                  { nom: "userId", label: tr("Auditeur"), type: "choix", options: opPersonnes, requis: true },
                  { nom: "role", label: tr("Rôle"), type: "choix", options: ROLES },
                  { nom: "allocatedDays", label: tr("Jours alloués"), type: "nombre", requis: true },
                  { nom: "overloadReason", label: tr("Justification de surcharge"), type: "zone", aide: tr("Requise si la charge annuelle est dépassée.") },
                ]}
              />
            }
          >
            <Tableau
              colonnes={[t("Membre"), t("Rôle"), t("Jours"), t("Indépendance"), ""]}
              vide={t("Aucun membre affecté.")}
              lignes={equipe.map((e) => ({
                cle: texte(e.userId) || nom(e),
                cellules: [
                  nom(premier(e, "user", "userName", "userId")),
                  ROLES.find((r) => r.value === texte(e.role))?.label ?? texte(e.role),
                  <span key="j" className="tabular">
                    {texte(e.allocatedDays)}
                  </span>,
                  e.independent === true ? (
                    <Badge key="i" tone="success">
                      Déclarée
                    </Badge>
                  ) : e.independent === false ? (
                    <Badge key="i" tone="danger">
                      Conflit
                    </Badge>
                  ) : (
                    "–"
                  ),
                  <Op
                    key="r"
                    op="mission-retrait"
                    titre="Retirer de l’équipe"
                    bouton="Retirer"
                    petit
                    action={operationAudit}
                    caches={{ ...caches, userId: texte(e.userId) }}
                    champs={[{ nom: "reason", label: "Motif", type: "zone", motif: true, requis: true }]}
                  />,
                ],
              }))}
            />
          </Carte>

          <Carte
            titre={t("Programme de travail et feuilles")}
            actions={
              <>
                <Op
                  op="mission-etape"
                  titre={tr("Ajouter une étape")}
                  bouton={tr("Étape")}
                  icone="add"
                  petit
                  action={operationAudit}
                  caches={{ ...caches, existants: JSON.stringify(etapes) }}
                  champs={[
                    { nom: "title", label: tr("Intitulé"), requis: true },
                    { nom: "procedure", label: tr("Procédure"), type: "zone", requis: true },
                    { nom: "assigneeId", label: tr("Assignée à"), type: "choix", options: opPersonnes },
                  ]}
                />
                <Op
                  op="feuille-documenter"
                  titre={tr("Documenter une étape")}
                  bouton={tr("Feuille de travail")}
                  icone="edit_note"
                  petit
                  desactive={!etapes.length}
                  action={operationAudit}
                  caches={caches}
                  champs={[
                    { nom: "stepKey", label: tr("Étape"), type: "choix", options: optEtapes, requis: true },
                    { nom: "work", label: tr("Travaux réalisés"), type: "zone", requis: true },
                    { nom: "conclusion", label: tr("Conclusion"), type: "zone", requis: true },
                    { nom: "evidenceIds", label: tr("Preuves"), aide: tr("Identifiants séparés par des virgules.") },
                  ]}
                />
              </>
            }
          >
            <Tableau
              colonnes={[t("Étape"), t("Procédure")]}
              vide={t("Programme de travail vide.")}
              lignes={etapes.map((e, i) => ({ cle: texte(e.key) || String(i), cellules: [texte(e.title), texte(e.procedure)] }))}
            />
            <Tableau
              colonnes={[t("Feuille"), t("Auteur"), t("Statut"), ""]}
              vide={t("Aucune feuille de travail.")}
              lignes={feuilles.map((f) => {
                const fid = idDe(f);
                const statut = texte(f.status);
                return {
                  cle: fid,
                  cellules: [
                    `${texte(f.stepKey)} · ${texte(f.conclusion).slice(0, 80)}`,
                    nom(premier(f, "author", "authorName", "authorId")),
                    <Statut key="s" v={statut} />,
                    <div key="o" className="flex flex-wrap justify-end gap-space-xs">
                      {(statut === "draft" || statut === "returned") && (
                        <>
                          <Op
                            op="feuille-modifier"
                            titre="Modifier la feuille"
                            bouton="Modifier"
                            petit
                            action={operationAudit}
                            caches={{ id: fid }}
                            champs={[
                              { nom: "work", label: "Travaux réalisés", type: "zone", defaut: texte(f.work) },
                              { nom: "conclusion", label: "Conclusion", type: "zone", defaut: texte(f.conclusion) },
                            ]}
                          />
                          <Op op="feuille-soumettre" titre="Soumettre la feuille" bouton="Soumettre" petit action={operationAudit} caches={{ id: fid }} envoi="Soumettre" />
                        </>
                      )}
                      {statut === "submitted" && (
                        <Op
                          op="feuille-revue"
                          titre="Superviser la feuille"
                          bouton="Superviser"
                          petit
                          action={operationAudit}
                          caches={{ id: fid }}
                          champs={[
                            { nom: "approve", label: "Décision", type: "choix", options: OUI_NON },
                            { nom: "comment", label: "Commentaire", type: "zone" },
                          ]}
                        />
                      )}
                    </div>,
                  ],
                };
              })}
            />
          </Carte>

          <Carte
            titre={t("Demandes d’information")}
            actions={
              <Op
                op="demande-adresser"
                titre={tr("Adresser une demande")}
                bouton={tr("Demande")}
                icone="help"
                petit
                action={operationAudit}
                caches={caches}
                champs={[
                  { nom: "addresseeId", label: tr("Destinataire"), type: "choix", options: opPersonnes, requis: true },
                  { nom: "question", label: tr("Question"), type: "zone", requis: true },
                  { nom: "dueDate", label: tr("Échéance"), type: "date", requis: true },
                ]}
              />
            }
          >
            <Tableau
              colonnes={[t("Question"), t("Destinataire"), t("Échéance"), t("Statut"), ""]}
              vide={t("Aucune demande.")}
              lignes={demandes.map((r) => ({
                cle: idDe(r),
                cellules: [
                  texte(r.question),
                  nom(premier(r, "addressee", "addresseeName", "addresseeId")),
                  <span key="d" className="tabular">
                    {jour(r.dueDate)}
                  </span>,
                  <Statut key="s" v={r.overdue === true ? "late" : texte(r.status)} />,
                  texte(r.status) !== "closed" && (
                    <Op
                      key="c"
                      op="demande-clore"
                      titre="Clore la demande"
                      bouton="Clore"
                      petit
                      action={operationAudit}
                      caches={{ id: idDe(r) }}
                      champs={[{ nom: "comment", label: "Commentaire", type: "zone" }]}
                    />
                  ),
                ],
              }))}
            />
          </Carte>

          <Carte
            titre={t("Constats")}
            actions={
              <Op
                op="constat-formaliser"
                titre={tr("Formaliser un constat")}
                bouton={tr("Constat")}
                icone="report"
                petit
                desactive={!feuilles.length}
                action={operationAudit}
                caches={caches}
                champs={[
                  { nom: "title", label: tr("Intitulé"), requis: true },
                  { nom: "criterion", label: tr("Critère (référentiel attendu)"), type: "zone", requis: true },
                  { nom: "condition", label: tr("Constat (situation observée)"), type: "zone", requis: true },
                  { nom: "cause", label: tr("Cause"), type: "zone", requis: true },
                  { nom: "effect", label: tr("Effet"), type: "zone", requis: true },
                  { nom: "severity", label: tr("Gravité"), type: "choix", options: GRAVITES, defaut: "medium" },
                  { nom: "recommendation", label: tr("Recommandation"), type: "zone", requis: true },
                  { nom: "auditeeId", label: tr("Audité destinataire"), type: "choix", options: opPersonnes, requis: true },
                  {
                    nom: "workpaperIds",
                    label: tr("Feuille de travail d’appui"),
                    type: "choix",
                    options: feuilles.map((f) => ({ value: idDe(f), label: `${texte(f.stepKey)} · ${texte(f.conclusion).slice(0, 50)}` })),
                    requis: true,
                  },
                ]}
              />
            }
          >
            <Tableau
              colonnes={[t("Constat"), t("Gravité"), t("Réponse de l’audité"), t("Statut"), ""]}
              vide={t("Aucun constat.")}
              lignes={constats.map((c) => {
                const cid = idDe(c);
                const statut = texte(c.status);
                const reponse = objet(c.response);
                return {
                  cle: cid,
                  cellules: [
                    <span key="t" className="font-semibold">
                      {texte(c.title)}
                    </span>,
                    <Gravite key="g" v={texte(c.severity)} />,
                    texte(reponse.agreement) ? `${texte(reponse.agreement)} · ${texte(reponse.text).slice(0, 80)}` : "–",
                    <Statut key="s" v={statut} />,
                    <div key="o" className="flex flex-wrap justify-end gap-space-xs">
                      {statut === "draft" && (
                        <>
                          <Op
                            op="constat-modifier"
                            titre="Modifier le constat"
                            bouton="Modifier"
                            petit
                            action={operationAudit}
                            caches={{ id: cid }}
                            champs={[
                              { nom: "title", label: "Intitulé", defaut: texte(c.title) },
                              { nom: "condition", label: "Constat", type: "zone", defaut: texte(c.condition) },
                              { nom: "severity", label: "Gravité", type: "choix", options: GRAVITES, defaut: texte(c.severity) },
                              { nom: "recommendation", label: "Recommandation", type: "zone", defaut: texte(c.recommendation) },
                            ]}
                          />
                          <Op op="constat-envoyer" titre="Envoyer le constat à l’audité" bouton="Envoyer" petit action={operationAudit} caches={{ id: cid }} envoi="Envoyer" />
                        </>
                      )}
                      {texte(reponse.agreement) && texte(reponse.agreement) !== "agree" && (
                        <Op
                          op="constat-position"
                          titre="Position de l’audit"
                          bouton="Position"
                          petit
                          action={operationAudit}
                          caches={{ id: cid }}
                          champs={[{ nom: "text", label: "Position", type: "zone", motif: true, requis: true }]}
                        />
                      )}
                    </div>,
                  ],
                };
              })}
            />
          </Carte>

          <Carte
            titre={t("Rapport")}
            sous={rapportId ? [texte(rapport.status), texte(rapport.opinion)].filter(Boolean).join(" · ") : t("Aucun rapport établi.")}
            actions={
              <>
                {!rapportId && (
                  <Op
                    op="rapport-projet"
                    titre={tr("Établir le projet de rapport")}
                    bouton={tr("Projet de rapport")}
                    icone="description"
                    petit
                    description={tr("Le contradictoire doit être terminé sur tous les constats.")}
                    action={operationAudit}
                    caches={caches}
                    champs={[
                      { nom: "summary", label: tr("Synthèse"), type: "zone", motif: true, requis: true },
                      {
                        nom: "opinion",
                        label: tr("Opinion"),
                        type: "choix",
                        options: [
                          { value: "", label: tr("Proposée selon les gravités") },
                          { value: "satisfactory", label: tr("Satisfaisante") },
                          { value: "needs-improvement", label: tr("À améliorer") },
                          { value: "insufficient", label: tr("Insuffisante") },
                        ],
                      },
                    ]}
                  />
                )}
                {rapportId && (
                  <>
                    {texte(rapport.status) !== "issued" && (
                      <Op
                        op="rapport-emettre"
                        titre={tr("Émettre le rapport")}
                        bouton={tr("Émettre")}
                        petit
                        description={tr("PDF figé, empreinte SHA-256 et cachet électronique.")}
                        action={operationAudit}
                        caches={{ id: rapportId }}
                        envoi={tr("Émettre")}
                      />
                    )}
                    <Op
                      op="rapport-erratum"
                      titre={tr("Préparer un erratum")}
                      bouton={tr("Erratum")}
                      petit
                      action={operationAudit}
                      caches={{ id: rapportId }}
                      champs={[
                        { nom: "correction", label: tr("Correction"), type: "zone", requis: true },
                        { nom: "reason", label: tr("Motif"), type: "zone", motif: true, requis: true },
                      ]}
                    />
                    <Op
                      op="rapport-diffuser"
                      titre={tr("Diffuser le rapport")}
                      bouton={tr("Diffuser")}
                      petit
                      action={operationAudit}
                      caches={{ id: rapportId }}
                      champs={[
                        { nom: "userId", label: tr("Destinataire"), type: "choix", options: opPersonnes, requis: true },
                        { nom: "level", label: tr("Niveau"), type: "choix", options: NIVEAUX, defaut: "summary" },
                      ]}
                    />
                    <a
                      href={`/audits/rapports/${rapportId}/pdf`}
                      className="flex h-8 items-center gap-1.5 rounded bg-surface-container px-3 font-label-sm text-label-sm font-semibold text-primary-container"
                    >
                      {tr("PDF scellé")}
                    </a>
                  </>
                )}
              </>
            }
          >
            {rapportId && texte(rapport.summary) && <p className="text-body-sm text-on-surface">{texte(rapport.summary)}</p>}
            {rapportId && (
              <Tableau
                colonnes={[t("Destinataire"), t("Niveau"), ""]}
                vide={t("Aucun destinataire.")}
                lignes={liste(rapport.distribution ?? rapport.recipients).map((r) => ({
                  cle: texte(r.userId),
                  cellules: [
                    nom(premier(r, "user", "userName", "userId")),
                    NIVEAUX.find((n) => n.value === texte(r.level))?.label ?? texte(r.level),
                    <Op
                      key="x"
                      op="rapport-retirer"
                      titre="Retirer ce destinataire"
                      bouton="Retirer"
                      petit
                      action={operationAudit}
                      caches={{ id: rapportId, userId: texte(r.userId) }}
                      envoi="Retirer"
                    />,
                  ],
                }))}
              />
            )}
          </Carte>
        </div>
      )}
    </Drawer>
  );
}
