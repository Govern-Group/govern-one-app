"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { Button, MenuActions, useToast, ChampFichier } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { ActionOperationnelle, EchangeAction, PreuveJointe } from "@/types/actions";
import { Recap, useConfirmation } from "@/features/commun/confirmation";
import { OperationsActionApi } from "./operations-api";
import { POINT_PRIORITE, PRIORITES } from "./styles";
import { useLangue, useT } from "@/i18n/client";
import { TEXTES_ACTIONS } from "./textes";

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
export function DetailAction({ action, aujourdHui }: { action: ActionOperationnelle; aujourdHui?: string }) {
  const t = useT(TEXTES_ACTIONS);
  const langue = useLangue();
  const toast = useToast();
  const { confirmer, fenetre } = useConfirmation();
  const { detail } = action;
  const [preuves, setPreuves] = useState<PreuveJointe[]>(detail.preuves);
  const [echangesLocaux, setEchanges] = useState<EchangeAction[]>(detail.echanges);
  const [note, setNote] = useState("");
  const [onglet, setOnglet] = useState<"synthese" | "fil" | "preuves">("synthese");
  const saisie = useRef<HTMLInputElement>(null);
  const api = action.api;
  // API : le fil vient du serveur (rafraîchi après chaque opération) ; maquette : état local.
  const echanges = api ? detail.echanges : echangesLocaux;

  const ajouterFichiers = (fichiers: File[] | FileList | null) => {
    if (!fichiers?.length) return;
    const nouvelles = Array.from(fichiers).map((f) => ({
      nom: f.name,
      icone: iconeFichier(f.name),
      taille: tailleMo(f.size),
      mention: "En attente de scellement",
    }));
    setPreuves((l) => [...l, ...nouvelles]);
    toast({
      title: nouvelles.length > 1 ? `${nouvelles.length} livrables joints` : "Livrable joint",
      description: t("L'empreinte SHA-256 sera horodatée à la soumission."),
    });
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
      description: "La note est ajoutée au fil d’avancement, visible par tous les intervenants de l’action.",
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

  const exporterHistorique = () =>
    confirmer({
      titre: "Exporter l’historique d’audit",
      description: "Le journal horodaté de l’action est exporté vers votre espace ; l’export est tracé.",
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
            { value: "pdf", label: "PDF scellé", icone: "picture_as_pdf" },
            { value: "csv", label: "CSV", icone: "table_view" },
          ],
        },
      ],
    });

  const partager = () =>
    confirmer({
      titre: "Partager l’action",
      description: "Le lien donne accès à l’action aux seules personnes choisies.",
      icone: "share",
      envoi: "Partager",
      toast: "Action partagée",
      detail: t("Accès restreint aux personnes choisies sur {id}.", { id: action.id }),
      ton: "info",
      recapitulatif: <Recap lignes={[["Action", action.id]]} />,
      champs: [
        { nom: "destinataires", label: "Destinataires", requis: true, aide: "Noms ou adresses électroniques, séparés par des virgules." },
        {
          nom: "droit",
          label: "Droit",
          type: "choix",
          defaut: "lecture",
          options: [
            { value: "lecture", label: "Lecture" },
            { value: "commentaire", label: "Lecture et commentaire" },
          ],
        },
      ],
    });

  const proposerCloture = () =>
    preuves.length
      ? confirmer({
          titre: "Proposer la clôture",
          description: "L’action part au visa du valideur avec ses preuves ; elle n’est plus modifiable pendant la revue.",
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
          champs: [{ nom: "synthese", label: "Synthèse de la réalisation", type: "zone", requis: true }],
        })
      : toast({ title: "Preuve manquante", description: "Joignez au moins une preuve opposable avant de proposer la clôture.", tone: "warning" });

  /** « JJ/MM/AAAA » → horodatage UTC (NaN si absent). */
  const jour = (jjmmaaaa: string) => {
    const [j, m, a] = jjmmaaaa.split("/").map(Number);
    return a ? Date.UTC(a, m - 1, j) : NaN;
  };
  const [ai, mi, ji] = (aujourdHui ?? "").split("-").map(Number);
  const tJour = ai ? Date.UTC(ai, mi - 1, ji) : NaN;
  const tDebut = jour(detail.debut);
  const tFin = jour(action.echeance);
  const repere = tFin > tDebut && tJour >= tDebut ? Math.min(100, ((tJour - tDebut) / (tFin - tDebut)) * 100) : null;
  const restants = Number.isNaN(tJour) || Number.isNaN(tFin) ? null : Math.round((tFin - tJour) / 86_400_000);
  const termine = api ? ["closed", "done", "validated", "cancelled"].includes(api.statut) : false;
  const liste = api ? detail.preuves : preuves;
  const etape = prochaineEtape(action, restants, liste.length);
  const ONGLETS = [
    { id: "synthese" as const, libelle: t("Synthèse"), n: 0 },
    { id: "fil" as const, libelle: t("Fil d’avancement"), n: echanges.length },
    { id: "preuves" as const, libelle: t("Preuves"), n: liste.length },
  ];

  return (
    <div className="flex max-h-[min(780px,calc(100dvh-7.5rem))] flex-col overflow-hidden rounded-2xl border border-line bg-surface-container-lowest xl:sticky xl:top-24">
      {/* En-tête */}
      <div className="px-space-xl pt-space-md pb-space-md">
        <div className="flex items-center gap-2">
          <span className="font-mono text-caption text-on-surface-variant tabular">{action.id}</span>
          <span className="flex-1" />
          {!api && (
            <MenuActions
              label={t("Plus d’options")}
              className="h-8 w-8"
              elements={[
                { libelle: t("Exporter l’historique d’audit"), icone: "history", onSelect: exporterHistorique },
                { libelle: t("Partager"), icone: "share", onSelect: partager },
              ]}
            />
          )}
        </div>
        <h2 className="mt-1 text-body-lg leading-snug font-semibold text-ink">{t(action.titreCourt || action.titre)}</h2>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {api && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container px-2.5 py-0.5 text-caption font-semibold text-on-surface-variant">
              <span className={cn("h-1.5 w-1.5 rounded-full", termine ? "bg-outline" : "bg-secondary")} />
              {t(api.statutLibelle)}
            </span>
          )}
          {!termine && restants !== null && restants <= 7 && (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-caption font-semibold tabular",
                restants < 0 ? "bg-danger-tint text-danger" : "bg-warning-tint text-warning",
              )}
            >
              <span className="material-symbols-outlined text-icon-xs">schedule</span>
              {restants < 0 ? t("En retard de {n} j", { n: -restants }) : restants === 0 ? t("Échéance aujourd’hui") : t("Échéance dans {n} j", { n: restants })}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container px-2.5 py-0.5 text-caption font-semibold text-on-surface-variant">
            <span className={cn("h-1.5 w-1.5 rounded-full", POINT_PRIORITE[action.priorite])} />
            {t(PRIORITES[action.priorite].libelle)}
          </span>
        </div>
      </div>

      {etape && onglet === "synthese" && (
        <div className="mx-space-xl mb-space-md flex items-start gap-2.5 rounded-lg bg-forest-tint px-space-md py-2.5">
          <span className="material-symbols-outlined text-icon-md text-primary-container">tips_and_updates</span>
          <p className="text-body-sm leading-snug text-on-surface-variant">
            <span className="font-semibold text-ink">{t("Prochaine étape :")}</span> {t(etape)}
          </p>
        </div>
      )}

      {/* Onglets */}
      <div role="tablist" aria-label={t("Détail de l’action")} className="flex gap-space-lg border-b border-surface-container px-space-xl">
        {ONGLETS.map((o) => {
          const actif = o.id === onglet;
          return (
            <button
              key={o.id}
              type="button"
              role="tab"
              aria-selected={actif}
              onClick={() => setOnglet(o.id)}
              className={cn(
                "-mb-px flex items-center gap-1.5 border-b-2 py-2.5 text-body-sm transition-colors",
                actif ? "border-primary-container font-semibold text-ink" : "border-transparent font-medium text-on-surface-variant hover:text-ink",
              )}
            >
              {o.libelle}
              {o.n > 0 && <span className={cn("rounded-full px-1.5 text-tiny tabular", actif ? "bg-forest-tint text-primary-container" : "bg-surface-container text-on-surface-variant")}>{o.n}</span>}
            </button>
          );
        })}
      </div>

      {/* Contenu de l’onglet : défile dans la carte */}
      <div role="tabpanel" className="min-h-0 flex-1 overflow-y-auto">
        {onglet === "synthese" && (
          <div className="flex flex-col gap-space-lg px-space-xl py-space-lg">
            <div>
              <div className="flex items-baseline justify-between">
                <span className="text-caption text-on-surface-variant">{t("Avancement")}</span>
                <span className="text-headline-sm font-semibold text-primary-container tabular">{t("{n} %", { n: detail.avancement })}</span>
              </div>
              <div className="relative mt-1.5 h-1.5 rounded-full bg-surface-container-highest">
                <div className="h-full rounded-full bg-secondary transition-all duration-500" style={{ width: `${detail.avancement}%` }} />
                {repere !== null && <span aria-hidden title={t("Aujourd’hui")} className="absolute -top-1 h-3.5 w-0.5 rounded-full bg-warning" style={{ left: `${repere}%` }} />}
              </div>
              <div className="mt-1.5 flex justify-between text-caption text-on-surface-variant tabular">
                <span>{t("Début {date}", { date: detail.debut })}</span>
                <span className={cn(restants !== null && restants < 0 && !termine ? "font-semibold text-danger" : "")}>{t("Échéance {date}", { date: action.echeance })}</span>
              </div>
            </div>
            <dl className="flex flex-col border-t border-surface-container pt-1.5">
              <Propriete libelle={t("Responsable")}>
                <Personne initiales={detail.executant.initiales} nom={t(detail.executant.libelle)} mention={api?.responsable ? t("vous") : undefined} />
              </Propriete>
              <Propriete libelle={t("Validateur")}>
                <Personne initiales={detail.validateur.initiales} nom={t(detail.validateur.libelle)} plein />
              </Propriete>
              <Propriete libelle={t("Objet")}>
                {action.objet.href === "/actions" ? (
                  <span className="text-on-surface-variant">{t("Sans objet rattaché")}</span>
                ) : (
                  <Link href={action.objet.href} className="inline-flex max-w-full items-center gap-1 font-medium text-primary-container hover:underline">
                    <span className="truncate">{t(action.objet.libelleDetail)}</span>
                    <span className="material-symbols-outlined text-icon-xs">arrow_outward</span>
                  </Link>
                )}
              </Propriete>
              {api && <Propriete libelle={t("Reports")}>{api.reports ? <span className="tabular">{api.reports}</span> : <span className="text-on-surface-variant">{t("Aucun")}</span>}</Propriete>}
            </dl>
            {detail.description && (
              <div className="border-t border-surface-container pt-space-md">
                <span className="text-caption text-on-surface-variant">{t("Description")}</span>
                <p className="mt-1 text-body-sm leading-relaxed text-on-surface">{t(detail.description)}</p>
              </div>
            )}
          </div>
        )}

        {onglet === "fil" &&
          (echanges.length === 0 ? (
            <p className="px-space-xl py-space-lg text-body-sm text-on-surface-variant">{t("Aucun point d’avancement pour l’instant.")}</p>
          ) : (
            <div className="flex flex-col px-space-xl pb-space-md">
              {parJour(echanges, langue, aujourdHui).map(([libelle, lignes]) => (
                <div key={libelle}>
                  <div className="sticky top-0 z-10 flex items-center gap-2 bg-surface-container-lowest pt-space-md pb-1.5">
                    <span className="text-mini font-semibold tracking-wider text-outline uppercase">{t(libelle)}</span>
                    <span className="h-px flex-1 bg-surface-container" />
                  </div>
                  {lignes.map((e, i) => (
                    <div key={`${e.date}-${i}`} className="flex gap-2.5 py-1.5">
                      <span
                        className={cn(
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-mini font-bold",
                          e.validateur ? "bg-primary-container text-on-primary" : "bg-surface-container-high text-primary-container",
                        )}
                      >
                        {initiales(e.auteur)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="flex items-baseline gap-1.5 text-caption">
                          <span className="truncate font-semibold text-ink">{e.auteur}</span>
                          <span className="shrink-0 text-outline tabular">{heure(e.date)}</span>
                        </p>
                        <p className="mt-1 rounded-r-xl rounded-bl-xl bg-surface-container-low px-2.5 py-1.5 text-body-sm leading-snug text-on-surface">{e.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ))}

        {onglet === "preuves" && (
          <div className="flex flex-col gap-space-sm px-space-xl py-space-lg">
            {!api && <ChampFichier multiple immediat accept=".pdf,.docx,.zip,.xlsx" titre={t("Déposer une preuve")} aide={detail.aideDepot} onFichiers={ajouterFichiers} />}
            {liste.length === 0 && api && <p className="text-body-sm text-on-surface-variant">{t("Aucune preuve liée. Les preuves se joignent à la proposition de clôture.")}</p>}
            {liste.map((p, i) => (
              <div key={`${p.nom}-${i}`} className="flex items-center gap-2.5 rounded-lg border border-surface-container px-space-sm py-2">
                <span className="material-symbols-outlined text-icon-md text-on-surface-variant">{p.icone}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-label-sm font-medium text-ink" title={p.nom}>
                    {p.nom}
                  </p>
                  <p className="text-tiny text-outline tabular">
                    {p.taille} · {t(p.mention)}
                  </p>
                </div>
                {p.certifiee && (
                  <span className="material-symbols-outlined text-icon-sm text-secondary" title={t("Empreinte horodatée")}>
                    verified
                  </span>
                )}
                {!api && (
                  <button
                    className="flex h-7 w-7 items-center justify-center rounded text-on-surface-variant transition-colors hover:bg-surface-container"
                    type="button"
                    title={t("Télécharger")}
                    aria-label={t("Télécharger {nom}", { nom: p.nom })}
                    onClick={() =>
                      confirmer({
                        titre: "Télécharger la preuve",
                        description: "Le téléchargement est tracé dans l’historique de l’action.",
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
                    <span className="material-symbols-outlined text-icon-sm">download</span>
                  </button>
                )}
              </div>
            ))}
            <p className="flex items-center gap-1 text-tiny text-outline">
              <span className="material-symbols-outlined text-icon-xs">lock</span>
              {t("Empreinte SHA-256 horodatée au dépôt · citable à la clôture")}
            </p>
          </div>
        )}
      </div>

      {/* Saisie d’une note (démonstration) : reste visible sous le fil */}
      {!api && onglet === "fil" && (
        <div className="border-t border-surface-container px-space-xl py-space-sm">
          <div className="flex h-9 items-center gap-1 rounded-lg border border-outline-variant/70 pr-1 pl-space-sm focus-within:ring-1 focus-within:ring-primary-container">
            <input
              ref={saisie}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && publier()}
              aria-label={t("Note de suivi")}
              placeholder={t("Écrire au validateur…")}
              className="min-w-0 flex-1 bg-transparent text-body-sm text-on-surface placeholder:text-outline focus:outline-hidden"
            />
            <label className="flex h-7 w-7 cursor-pointer items-center justify-center rounded text-on-surface-variant hover:bg-surface-container" title={t("Joindre un fichier")}>
              <input type="file" className="sr-only" onChange={(e) => ajouterFichiers(e.target.files)} />
              <span className="material-symbols-outlined text-icon-md">attach_file</span>
            </label>
            <button
              type="button"
              onClick={publier}
              aria-label={t("Publier")}
              className="flex h-7 w-7 items-center justify-center rounded-md bg-primary-container text-on-primary transition-colors hover:bg-primary"
            >
              <span className="material-symbols-outlined text-icon-sm">arrow_upward</span>
            </button>
          </div>
        </div>
      )}

      {/* Pied : opérations, toujours visibles */}
      <div className="border-t border-surface-container bg-surface-container-low/60 px-space-xl py-space-md">
        {api ? (
          <OperationsActionApi api={api} avancement={detail.avancement} aujourdHui={aujourdHui ?? ""} />
        ) : (
          <div className="flex items-center gap-space-sm">
            <Button type="button" icon="task_alt" className="flex-1 justify-center" onClick={proposerCloture}>
              {t("Proposer la clôture")}
            </Button>
            <Button
              type="button"
              variant="secondary"
              icon="add_comment"
              onClick={() => {
                setOnglet("fil");
                setTimeout(() => saisie.current?.focus(), 0);
              }}
            >
              {t("Point")}
            </Button>
          </div>
        )}
      </div>
      {fenetre}
    </div>
  );
}

/** Ligne « libellé : valeur » de la synthèse. */
function Propriete({ libelle, children }: { libelle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-9 grid-cols-[104px_minmax(0,1fr)] items-center gap-space-sm">
      <dt className="text-caption text-on-surface-variant">{libelle}</dt>
      <dd className="min-w-0 text-body-sm text-ink">{children}</dd>
    </div>
  );
}

function Personne({ initiales, nom, plein, mention }: { initiales: string; nom: string; plein?: boolean; mention?: string }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span
        className={cn(
          "flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full text-mini font-bold",
          plein ? "bg-primary-container text-on-primary" : "bg-surface-container-high text-primary-container",
        )}
      >
        {initiales}
      </span>
      <span className="truncate font-medium" title={nom}>
        {nom}
      </span>
      {mention && <span className="shrink-0 text-caption text-outline">{mention}</span>}
    </span>
  );
}

/** Initiales d’un auteur du fil (« Augustin FACHEHOUN (RCCI) » → « AF »). */
function initiales(nom: string) {
  return (
    nom
      .replace(/\(.*?\)/g, "")
      .trim()
      .split(/\s+/)
      .filter((m) => /^\p{L}/u.test(m) && !/^(M|Mme|Dr)\.?$/.test(m))
      .slice(0, 2)
      .map((m) => m[0].toUpperCase())
      .join("") || "·"
  );
}

/** Heure d’un horodatage « JJ/MM/AAAA à HH:MM » (sinon la date entière). */
const heure = (date: string) => date.split(" à ")[1] ?? date;

/** Fil regroupé par jour, le plus récent en haut (« Aujourd’hui », « Hier », puis la date). */
function parJour(echanges: EchangeAction[], langue: string, aujourdHui?: string): [string, EchangeAction[]][] {
  const [a, m, j] = (aujourdHui ?? "").split("-");
  const auj = a ? `${j}/${m}/${a}` : "";
  const veille = a ? new Date(Date.UTC(+a, +m - 1, +j - 1)).toISOString().slice(0, 10).split("-").reverse().join("/") : "";
  const groupes = new Map<string, EchangeAction[]>();
  for (const e of [...echanges].reverse()) {
    const d = e.date.split(" à ")[0];
    const [jj, mm, aa] = d.split("/").map(Number);
    const enLettres = aa ? new Date(Date.UTC(aa, mm - 1, jj)).toLocaleDateString(langue, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : d;
    const cle = d === auj ? "Aujourd’hui" : d === veille ? "Hier" : enLettres;
    groupes.set(cle, [...(groupes.get(cle) ?? []), e]);
  }
  return [...groupes];
}

/** Conseil « Prochaine étape » selon l’état de l’action (rien une fois l’action terminée). */
function prochaineEtape(action: ActionOperationnelle, restants: number | null, preuves: number): string | null {
  const api = action.api;
  if (api) {
    if (["closed", "done", "validated", "cancelled"].includes(api.statut)) return null;
    if (api.brouillon) return "publiez l’action pour la confier à son responsable.";
    if (api.aValider) return "la clôture vous est soumise : vérifiez la synthèse et les preuves, puis visez-la.";
    if (["pending-validation", "closing", "closure-requested"].includes(api.statut)) return "clôture proposée, en attente du visa de la conformité.";
    if (!api.accepte && api.responsable) return "cette action vous a été confiée : acceptez-la ou refusez-la en motivant.";
    if (!api.responsable) return "suivez l’avancement déclaré par le responsable.";
  }
  if (action.detail.avancement >= 80)
    return preuves ? "l’action est presque terminée : proposez la clôture avec ses preuves." : "l’action est presque terminée : réunissez une preuve, puis proposez la clôture.";
  if (restants !== null && restants < 0) return "l’échéance est dépassée : déclarez un point d’avancement ou demandez un report.";
  return "déclarez un point d’avancement à chaque étape franchie.";
}
