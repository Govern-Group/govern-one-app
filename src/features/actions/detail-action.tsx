"use client";

import Link from "next/link";
import { useState, type DragEvent } from "react";
import { useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type {
  ActionOperationnelle,
  EchangeAction,
  PreuveJointe,
} from "@/types/actions";
import { Recap, useConfirmation } from "@/features/commun/confirmation";
import { OperationsActionApi } from "./operations-api";
import { PRIORITES } from "./styles";
import { useT } from "@/i18n/client";

const ICONE_BOUTON =
  "w-7 h-7 rounded flex items-center justify-center hover:bg-surface-container transition-colors";

function tailleMo(octets: number) {
  return `${(octets / (1024 * 1024)).toFixed(1)} Mo`;
}

function iconeFichier(nom: string) {
  if (/\.pdf$/i.test(nom)) return "picture_as_pdf";
  if (/\.(xlsx?|csv)$/i.test(nom)) return "table_chart";
  if (/\.zip$/i.test(nom)) return "folder_zip";
  return "description";
}

function horodatage() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} à ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Panneau de détail de l'action sélectionnée : preuves, fil d'avancement et clôture. */
export function DetailAction({
  action,
  aujourdHui,
}: {
  action: ActionOperationnelle;
  aujourdHui?: string;
}) {
  const t = useT();
  const toast = useToast();
  const { confirmer, fenetre } = useConfirmation();
  const { detail } = action;
  const [preuves, setPreuves] = useState<PreuveJointe[]>(detail.preuves);
  const [echangesLocaux, setEchanges] = useState<EchangeAction[]>(
    detail.echanges,
  );
  const [note, setNote] = useState("");
  const [survol, setSurvol] = useState(false);
  const echeanceDepassee = action.tonEcheance !== "normale";
  const api = action.api;
  // API : le fil vient du serveur (rafraîchi après chaque opération) ; maquette : état local.
  const echanges = api ? detail.echanges : echangesLocaux;

  const ajouterFichiers = (fichiers: FileList | null) => {
    if (!fichiers?.length) return;
    const nouvelles = Array.from(fichiers).map((f) => ({
      nom: f.name,
      icone: iconeFichier(f.name),
      taille: tailleMo(f.size),
      mention: "En attente de scellement",
    }));
    setPreuves((l) => [...l, ...nouvelles]);
    toast({
      title:
        nouvelles.length > 1
          ? `${nouvelles.length} livrables joints`
          : "Livrable joint",
      description: t("L'empreinte SHA-256 sera horodatée à la soumission."),
    });
  };

  const deposer = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setSurvol(false);
    ajouterFichiers(e.dataTransfer.files);
  };

  const publier = () => {
    const texte = note.trim();
    if (!texte) {
      toast({
        title: t("Note vide"),
        description: t("Saisissez une note de suivi avant de publier."),
        tone: "warning",
      });
      return;
    }
    confirmer({
      titre: "Publier la note de suivi",
      description:
        "La note est ajoutée au fil d’avancement, visible par tous les intervenants de l’action.",
      icone: "send",
      envoi: "Publier",
      toast: "Note publiée",
      detail: t("Ajoutée au fil d'avancement de {id}.", { id: action.id }),
      recapitulatif: (
        <Recap
          lignes={[
            ["Action", action.id],
            ["Note", texte],
          ]}
        />
      ),
      champs: [
        {
          nom: "notifier",
          label: "Prévenir le responsable et le valideur",
          type: "case",
          defaut: "true",
        },
      ],
      apres: () => {
        setEchanges((l) => [
          ...l,
          {
            auteur: "Adesuwa Okonkwo (RCCI)",
            date: horodatage(),
            message: texte,
            validateur: true,
          },
        ]);
        setNote("");
      },
    });
  };

  return (
    <div className="flex flex-col gap-space-xl xl:sticky xl:top-20">
      <div className="rounded-2xl border border-line bg-surface-container-lowest p-space-xl flex flex-col gap-space-lg">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-caption text-caption font-bold px-2 py-0.5 rounded bg-primary-container text-on-primary tabular">
                {action.id}
              </span>
              <span
                className={cn(
                  "px-2 py-0.5 rounded-full font-caption text-caption",
                  PRIORITES[action.priorite].classes,
                )}
              >
                {t(PRIORITES[action.priorite].libelle)}
              </span>
            </div>
            {api ? (
              <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-caption text-caption">
                {t(api.statutLibelle)}
              </span>
            ) : (
              <div className="flex items-center gap-1 text-on-surface-variant">
                <button
                  className={ICONE_BOUTON}
                  title={t("Historique d'audit")}
                  aria-label={t("Historique d'audit")}
                  type="button"
                  onClick={() =>
                    confirmer({
                      titre: "Exporter l’historique d’audit",
                      description:
                        "Le journal horodaté de l’action est exporté vers votre espace ; l’export est tracé.",
                      icone: "history",
                      envoi: "Exporter",
                      toast: "Historique d'audit exporté",
                      detail: t("Journal horodaté de {id} disponible dans votre espace.", { id: action.id }),
                      ton: "info",
                      recapitulatif: <Recap lignes={[["Action", action.id]]} />,
                      champs: [
                        {
                          nom: "format",
                          label: "Format",
                          type: "cartes",
                          requis: true,
                          defaut: "pdf",
                          options: [
                            {
                              value: "pdf",
                              label: "PDF scellé",
                              icone: "picture_as_pdf",
                            },
                            { value: "csv", label: "CSV", icone: "table_view" },
                          ],
                        },
                      ],
                    })
                  }
                >
                  <span className="material-symbols-outlined text-icon-md">
                    history
                  </span>
                </button>
                <button
                  className={ICONE_BOUTON}
                  title={t("Partager")}
                  aria-label={t("Partager")}
                  type="button"
                  onClick={() =>
                    confirmer({
                      titre: "Partager l’action",
                      description:
                        "Le lien donne accès à l’action aux seules personnes choisies.",
                      icone: "share",
                      envoi: "Partager",
                      toast: "Action partagée",
                      detail: t("Accès restreint aux personnes choisies sur {id}.", { id: action.id }),
                      ton: "info",
                      recapitulatif: <Recap lignes={[["Action", action.id]]} />,
                      champs: [
                        {
                          nom: "destinataires",
                          label: "Destinataires",
                          requis: true,
                          aide: "Noms ou adresses électroniques, séparés par des virgules.",
                        },
                        {
                          nom: "droit",
                          label: "Droit",
                          type: "choix",
                          defaut: "lecture",
                          options: [
                            { value: "lecture", label: "Lecture" },
                            {
                              value: "commentaire",
                              label: "Lecture et commentaire",
                            },
                          ],
                        },
                      ],
                    })
                  }
                >
                  <span className="material-symbols-outlined text-icon-md">
                    share
                  </span>
                </button>
              </div>
            )}
          </div>
          <h2 className="font-headline-sm text-headline-sm text-primary font-bold">
            {action.titreCourt}
          </h2>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-container-low text-on-surface font-caption text-caption">
            <span className="material-symbols-outlined text-icon-sm text-secondary">
              verified_user
            </span>
            <span>{t("Objet rattaché :")}</span>
            <Link
              href={action.objet.href}
              className="font-semibold text-primary hover:underline"
            >
              {action.objet.libelleDetail}
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-space-md p-space-md rounded-xl bg-surface-container-low font-body-sm text-body-sm">
          <div>
            <span className="font-caption text-caption uppercase text-on-surface-variant block mb-0.5">
              {t("Responsable Exécution")}
            </span>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-surface-container-highest flex items-center justify-center text-primary font-bold text-mini shrink-0">
                {detail.executant.initiales}
              </div>
              <span className="font-medium text-on-surface">
                {t(detail.executant.libelle)}
              </span>
            </div>
          </div>
          <div>
            <span className="font-caption text-caption uppercase text-on-surface-variant block mb-0.5">
              {t("Validateur / Bénéficiaire")}
            </span>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-bold text-mini shrink-0">
                {detail.validateur.initiales}
              </div>
              <span className="font-medium text-on-surface">
                {t(detail.validateur.libelle)}
              </span>
            </div>
          </div>
        </div>
        <div className="space-y-1.5">
          <span className="font-caption text-caption uppercase tracking-wider text-on-surface-variant font-semibold">
            {t("Description & Objectifs d'atténuation")}
          </span>
          <p className="font-body-sm text-body-sm text-on-surface leading-relaxed">
            {t(detail.description)}
          </p>
        </div>
        <div className="space-y-2 p-space-md rounded-xl bg-surface-container-low">
          <div className="flex items-center justify-between text-body-sm">
            <span className="font-label-md text-label-md font-semibold text-primary">
              {t("Avancement opérationnel")}
            </span>
            <span className="font-bold text-secondary tabular">
              {t("{avancement}% réalisé", { avancement: detail.avancement })}
            </span>
          </div>
          <div className="w-full bg-surface-container-highest rounded-full h-2 overflow-hidden">
            <div
              className="bg-secondary h-2 rounded-full transition-all duration-500"
              style={{ width: `${detail.avancement}%` }}
            />
          </div>
          <div className="flex justify-between font-caption text-caption text-on-surface-variant">
            <span className="tabular">
              {t("Début : {debut}", { debut: detail.debut })}
            </span>
            <span
              className={cn(
                "font-semibold tabular",
                echeanceDepassee ? "text-error" : "text-on-surface",
              )}
            >
              {t("Échéance finale : {echeance}", { echeance: action.echeance })}
            </span>
          </div>
        </div>
        {api && detail.preuves.length > 0 && (
          <div className="space-y-space-sm">
            <span className="font-label-md text-label-md font-semibold text-primary flex items-center gap-1.5">
              <span className="material-symbols-outlined text-icon-md text-secondary">
                task
              </span>
              <span>{t("Preuves liées")}</span>
            </span>
            {detail.preuves.map((p, i) => (
              <div
                key={`${p.nom}-${i}`}
                className="p-space-sm rounded-lg bg-surface-container-low flex items-center gap-2.5"
              >
                <span className="material-symbols-outlined text-secondary text-icon-xl">
                  {p.icone}
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="font-label-sm text-label-sm font-medium text-on-surface truncate">
                    {p.nom}
                  </span>
                  <span className="font-caption text-caption text-on-surface-variant tabular">
                    {p.taille} · {p.mention}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
        {!api && (
          <div className="space-y-space-md">
            <div className="flex items-center justify-between">
              <span className="font-label-md text-label-md font-semibold text-primary flex items-center gap-1.5">
                <span className="material-symbols-outlined text-icon-md text-secondary">
                  task
                </span>
                <span>{t("Preuves opposables jointes")}</span>
              </span>
              <span className="font-caption text-caption text-on-surface-variant">
                {detail.referentielPreuves}
              </span>
            </div>
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setSurvol(true);
              }}
              onDragLeave={() => setSurvol(false)}
              onDrop={deposer}
              className={cn(
                "p-space-lg rounded-xl hover:bg-surface-container-high transition-colors cursor-pointer flex flex-col items-center justify-center text-center gap-2",
                survol
                  ? "bg-surface-container-high"
                  : "bg-surface-container-low",
              )}
            >
              <input
                type="file"
                multiple
                className="sr-only"
                accept=".pdf,.docx,.zip,.xlsx"
                onChange={(e) => ajouterFichiers(e.target.files)}
              />
              <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-primary-container">
                <span className="material-symbols-outlined text-icon-2xl">
                  cloud_upload
                </span>
              </div>
              <div>
                <p className="font-label-md text-label-md font-medium text-primary">
                  {t("Glissez votre livrable ou")}{" "}
                  <span className="text-secondary underline">
                    {t("parcourez vos fichiers")}
                  </span>
                </p>
                <p className="font-caption text-caption text-on-surface-variant mt-0.5">
                  {detail.aideDepot}
                </p>
              </div>
            </label>
            {preuves.length > 0 && (
              <div className="flex flex-col gap-2">
                {preuves.map((p) => (
                  <div
                    key={p.nom}
                    className="p-space-sm rounded-lg bg-surface-container-low flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="material-symbols-outlined text-secondary text-icon-xl">
                        {p.icone}
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="font-label-sm text-label-sm font-medium text-on-surface truncate">
                          {p.nom}
                        </span>
                        <div className="flex items-center gap-2 font-caption text-caption text-on-surface-variant">
                          <span className="tabular">{p.taille}</span>
                          <span>·</span>
                          {p.certifiee ? (
                            <span className="flex items-center gap-0.5 text-secondary font-medium">
                              <span className="material-symbols-outlined text-icon-2xs">
                                verified
                              </span>
                              <span>{p.mention}</span>
                            </span>
                          ) : (
                            <span className="text-secondary font-medium">
                              {p.mention}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <button
                      className="w-7 h-7 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high transition-colors"
                      type="button"
                      title={t("Télécharger")}
                      aria-label={t("Télécharger {nom}", { nom: p.nom })}
                      onClick={() =>
                        confirmer({
                          titre: "Télécharger la preuve",
                          description:
                            "Le téléchargement est tracé dans l’historique de l’action.",
                          icone: "download",
                          envoi: "Télécharger",
                          toast: "Téléchargement lancé",
                          detail: p.nom,
                          ton: "info",
                          recapitulatif: (
                            <Recap
                              lignes={[
                                ["Action", action.id],
                                ["Preuve", p.nom],
                              ]}
                            />
                          ),
                        })
                      }
                    >
                      <span className="material-symbols-outlined text-icon-md">
                        download
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        <div className="space-y-3 pt-2">
          <span className="font-caption text-caption uppercase tracking-wider text-on-surface-variant font-semibold">
            {t("Fil d'avancement & Échanges d'audit")}
          </span>
          {api && echanges.length === 0 && (
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {t("Aucun point d’avancement pour l’instant.")}
            </p>
          )}
          {echanges.length > 0 && (
            <div className="flex flex-col gap-3">
              {echanges.map((e, i) => (
                <div
                  key={`${e.date}-${i}`}
                  className={cn(
                    "p-3 rounded-lg space-y-1",
                    e.validateur
                      ? "bg-secondary-container/20"
                      : "bg-surface-container-low",
                  )}
                >
                  <div className="flex items-center justify-between font-caption text-caption">
                    <span className="font-semibold text-primary">
                      {e.auteur}
                    </span>
                    <span className="text-on-surface-variant tabular">
                      {e.date}
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface">
                    {e.message}
                  </p>
                </div>
              ))}
            </div>
          )}
          {!api && (
            <div className="flex flex-col gap-2 pt-1">
              <div className="relative">
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  aria-label={t("Note de suivi")}
                  className="w-full p-2.5 rounded-lg bg-surface text-on-surface font-body-sm text-body-sm placeholder:text-outline focus:outline-hidden focus:ring-1 focus:ring-primary-container resize-none"
                  placeholder={t(
                    "Ajouter une note de suivi d'avancement ou consigne d'audit...",
                  )}
                  rows={2}
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="h-8 px-2.5 rounded text-on-surface-variant hover:bg-surface-container font-caption text-caption flex items-center gap-1.5 transition-colors cursor-pointer">
                  <input
                    type="file"
                    className="sr-only"
                    onChange={(e) => ajouterFichiers(e.target.files)}
                  />
                  <span className="material-symbols-outlined text-icon-sm">
                    attach_file
                  </span>
                  <span>{t("Joindre note")}</span>
                </label>
                <button
                  className="h-8 px-4 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-sm text-label-sm font-medium transition-colors"
                  type="button"
                  onClick={publier}
                >
                  {t("Publier")}
                </button>
              </div>
            </div>
          )}
        </div>
        {api ? (
          <OperationsActionApi
            api={api}
            avancement={detail.avancement}
            aujourdHui={aujourdHui ?? ""}
          />
        ) : (
          <div className="pt-2 flex flex-col gap-2">
            <button
              className="w-full h-10 px-4 rounded-xl bg-primary-container hover:bg-primary text-on-primary font-label-md text-label-md font-semibold flex items-center justify-center gap-2 shadow-xs transition-all"
              type="button"
              onClick={() =>
                preuves.length
                  ? confirmer({
                      titre: "Proposer la clôture",
                      description:
                        "L’action part au visa du valideur avec ses preuves ; elle n’est plus modifiable pendant la revue.",
                      icone: "verified",
                      envoi: "Proposer la clôture",
                      toast: "Clôture proposée",
                      detail: t("{id} transmise au circuit de visa RCCI.", { id: action.id }),
                      recapitulatif: (
                        <Recap
                          lignes={[
                            ["Action", action.id],
                            ["Preuves jointes", String(preuves.length)],
                            ["Valideur", detail.validateur.libelle],
                          ]}
                        />
                      ),
                      champs: [
                        {
                          nom: "synthese",
                          label: "Synthèse de la réalisation",
                          type: "zone",
                          requis: true,
                        },
                      ],
                    })
                  : toast({
                      title: "Preuve manquante",
                      description:
                        "Joignez au moins une preuve opposable avant de proposer la clôture.",
                      tone: "warning",
                    })
              }
            >
              <span className="material-symbols-outlined text-icon-md">
                verified
              </span>
              <span>
                {t("Proposer la clôture avec preuve (Visa RCCI requis)")}
              </span>
            </button>
            <button
              className="w-full h-9 px-4 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-label-md font-medium flex items-center justify-center gap-2 transition-colors"
              type="button"
              onClick={() =>
                confirmer({
                  titre: "Enregistrer le brouillon",
                  description:
                    "L’avancement est sauvegardé sans être transmis au valideur.",
                  icone: "save",
                  envoi: "Enregistrer",
                  toast: "Brouillon enregistré",
                  detail: t("Avancement de {id} sauvegardé.", { id: action.id }),
                  recapitulatif: (
                    <Recap
                      lignes={[
                        ["Action", action.id],
                        ["Avancement", `${detail.avancement} %`],
                      ]}
                    />
                  ),
                })
              }
            >
              <span className="material-symbols-outlined text-icon-sm">
                save
              </span>
              <span>{t("Enregistrer le brouillon d'avancement")}</span>
            </button>
          </div>
        )}
      </div>
      {!api && (
        <div className="p-space-md rounded-xl bg-surface-container-low flex items-center gap-3 text-on-surface-variant">
          <span className="material-symbols-outlined text-secondary text-icon-xl shrink-0">
            encrypted
          </span>
          <div className="flex flex-col text-mini leading-tight">
            <span className="font-semibold text-primary">
              {t("Intégrité & Horodatage eIDAS Certifiés")}
            </span>
            <span className="text-on-surface-variant">
              {t(
                "Conforme BCEAO Circulaire 003-2020 / IIA Standard 2500 · Réf Hash: {hash}",
                { hash: detail.hash },
              )}
            </span>
          </div>
        </div>
      )}
      {fenetre}
    </div>
  );
}
