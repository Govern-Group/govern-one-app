"use client";

import { type ReactNode, startTransition, useActionState, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { Drawer, type ElementMenu, Field, MenuActions, Modal, Textarea, useToast } from "@/components/ui";
import { demanderOuverture } from "@/lib/ouverture-demandee";
import { type Brut, dateHeure, id as idDe, liste, objet, premier, texte } from "@/lib/api/brut";
import { Vide } from "@/features/commun/blocs-module";
import { Op, optionsPersonnes } from "@/features/commun/operation-champs";
import { BOUTON_OPERATION, type EtatOperation } from "@/features/risques/operation";
import { BOUTON_PRINCIPAL } from "@/features/risques/vue-commune";
import { CATEGORIES_SIGNALEMENT, ETAPES_SIGNALEMENT, etapeSignalement, joursDepuis, libelleDe, Pastille, STATUTS_SIGNALEMENT } from "./elements-ethique";
import { operationEthique } from "./actions-ethique";
import { useLangue, useT } from "@/i18n/client";

/** Événements de la piste des accès d’un signalement. */
const EVENEMENTS_PISTE: Record<string, string> = { "SIGNAL.ACCESS": "Lecture du dossier", "SIGNAL.EXPORT": "Export du dossier" };
const nom = (v: unknown) => texte(v) || texte(premier(objet(v), "displayName", "name", "email", "id"));
/** Accusé de réception sous 7 jours ; retour au lanceur d’alerte sous 3 mois après l’accusé (ou après le délai d’accusé). */
const DELAI_ACCUSE = 7;
const plusJours = (iso: string, n: number) => new Date(new Date(iso).getTime() + n * 86_400_000).toISOString();
const plusMois = (iso: string, n: number) => {
  const d = new Date(iso);
  d.setMonth(d.getMonth() + n);
  return d.toISOString();
};
const FINS = ["closed", "destroyed", "inadmissible"];
/** Date de chaque étape d’après les champs du dossier (le premier présent). */
const CHAMPS_ETAPES = [
  ["receivedAt", "createdAt"],
  ["acknowledgedAt"],
  ["qualifiedAt", "admissibleAt", "inadmissibleAt"],
  ["investigationStartedAt", "investigatingAt", "qualifiedAt"],
  ["concludedAt"],
  ["closedAt", "destroyedAt"],
];

const SEC = "text-label-sm font-semibold uppercase tracking-wider text-outline";

type Onglet = "recit" | "echanges" | "qualification" | "piste";

/** Dossier de signalement ouvert : avancement, délais et prochaine action en tête, puis onglets Récit, Échanges, Qualification et Piste des accès. */
export function DossierSignalement({
  signalement,
  dossier,
  personnes,
  aujourdhui,
  onClose,
  relire,
}: {
  signalement: Brut | null;
  dossier: { donnees?: Brut; erreur?: string } | null;
  personnes: { id: string; nom: string }[];
  aujourdhui: string;
  onClose: () => void;
  relire: () => void;
}) {
  const t = useT();
  const langue = useLangue();
  const [exporter, setExporter] = useState(false);
  const [onglet, setOnglet] = useState<Onglet>("recit");
  const sid = signalement ? idDe(signalement) : "";
  // Un autre dossier s’ouvre : retour sur le récit.
  const [dossierVu, setDossierVu] = useState(sid);
  if (sid && sid !== dossierVu) {
    setDossierVu(sid);
    setOnglet("recit");
  }
  const d = objet(objet(dossier?.donnees).dossier);
  const piste = liste(objet(dossier?.donnees).piste);
  const messages = liste(d.messages);
  const caches = { id: sid };
  const opPersonnes = optionsPersonnes(personnes, "Aucun");
  const statut = texte(d.status ?? signalement?.status);
  const accuseLe = texte(d.acknowledgedAt);
  const recuLe = texte(premier(d, "receivedAt", "createdAt"));
  const reference = texte(premier(d, "reference", "code")) || texte(premier(signalement ?? {}, "reference", "code")) || sid.slice(-6);
  const instructeur = (v: unknown) => personnes.find((p) => p.id === texte(v))?.nom ?? nom(v);
  const represailles = d.retaliationReported === true || messages.some((m) => m.retaliation === true);
  const fini = FINS.includes(statut);
  const rang = etapeSignalement(statut, !!accuseLe);
  const enqueteur = instructeur(d.investigatorId);
  const visees = Array.isArray(d.concernedUserIds) ? d.concernedUserIds.length : 0;
  const locale = langue === "en" ? "en-GB" : "fr-FR";
  const jourCourt = (v: unknown) => (texte(v) ? new Date(texte(v)).toLocaleDateString(locale, { day: "numeric", month: "short" }) : "");
  const jourLong = (v: unknown) => (texte(v) ? new Date(texte(v)).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" }) : "–");
  const echeanceAccuse = recuLe ? plusJours(recuLe, DELAI_ACCUSE) : "";
  const echeanceRetour = accuseLe ? plusMois(accuseLe, 3) : echeanceAccuse ? plusMois(echeanceAccuse, 3) : "";
  const aQualifier = ["received", "new", "acknowledged"].includes(statut);
  const cle = (op: string) => `${op}-${sid}`;
  /** Phrase d’un dossier terminé : détruit, irrecevable ou clos, avec sa date si elle est connue. */
  const dateFin = (...champs: string[]) => (texte(premier(d, ...champs)) ? jourLong(premier(d, ...champs)) : "");
  const fin =
    statut === "destroyed"
      ? dateFin("destroyedAt")
        ? t("Détruit le {d}", { d: dateFin("destroyedAt") })
        : t("Dossier détruit")
      : statut === "inadmissible"
        ? t("Signalement déclaré irrecevable")
        : dateFin("closedAt")
          ? t("Clos le {d}", { d: dateFin("closedAt") })
          : t("Dossier clos");

  const champsQualifier = [
    {
      nom: "admissible",
      label: t("Recevabilité"),
      type: "choix" as const,
      options: [
        { value: "true", label: t("Recevable") },
        { value: "false", label: t("Irrecevable") },
      ],
    },
    { nom: "reason", label: t("Motif"), type: "zone" as const, motif: true, requis: true },
    { nom: "concernedUserIds", label: t("Personne visée"), type: "choix" as const, options: opPersonnes },
    { nom: "investigatorId", label: t("Enquêteur"), type: "choix" as const, options: opPersonnes },
  ];
  const opQualifier = (principal: boolean) => (
    <Op
      op="signal-qualifier"
      titre={t("Qualifier le signalement")}
      bouton="Qualifier"
      icone="rule"
      principal={principal}
      sansBouton={!principal}
      ouvrirSi={principal ? undefined : cle("signal-qualifier")}
      description={t("Les personnes visées sont exclues du traitement ; l’enquêteur ne peut être ni visé ni récusé.")}
      action={operationEthique}
      caches={caches}
      apres={relire}
      champs={champsQualifier}
    />
  );

  /** Prochaine étape déduite du statut : phrase et action principale. */
  const [phrase, action]: [string, ReactNode] = !accuseLe
    ? [
        echeanceAccuse ? t("Accuser réception avant le {d}", { d: jourLong(echeanceAccuse) }) : t("Accuser réception"),
        <Op
          key="a"
          op="signal-accuser"
          titre={t("Accuser réception")}
          bouton="Accuser réception"
          icone="mark_email_read"
          principal
          action={operationEthique}
          caches={caches}
          apres={relire}
          envoi={t("Accuser réception")}
        />,
      ]
    : aQualifier
      ? [t("Qualifier le signalement et désigner l’enquêteur"), opQualifier(true)]
      : statut === "concluded"
        ? [
            t("Clore le dossier et informer le lanceur d’alerte"),
            <Op
              key="c"
              op="signal-clore"
              titre={t("Clore et informer le lanceur d’alerte")}
              bouton="Clore"
              icone="lock"
              principal
              action={operationEthique}
              caches={caches}
              apres={relire}
              champs={[{ nom: "body", label: t("Message de clôture"), type: "zone", motif: true, requis: true }]}
            />,
          ]
        : [
            enqueteur ? t("Conclure l’enquête menée par {n}", { n: enqueteur }) : t("Conclure l’enquête"),
            <Op
              key="k"
              op="signal-conclure"
              titre={t("Conclure l’enquête")}
              bouton="Conclure"
              icone="task_alt"
              principal
              action={operationEthique}
              caches={caches}
              apres={relire}
              champs={[
                {
                  nom: "outcome",
                  label: t("Conclusion"),
                  type: "choix",
                  options: [
                    { value: "substantiated", label: t("Fondé") },
                    { value: "partially", label: t("Partiellement fondé") },
                    { value: "unsubstantiated", label: t("Non fondé") },
                  ],
                },
                { nom: "summary", label: t("Synthèse"), type: "zone", motif: true, requis: true },
              ]}
            />,
          ];

  const menu: ElementMenu[] = [
    ...(!fini && accuseLe && !aQualifier ? [{ libelle: t("Requalifier"), icone: "rule", onSelect: () => demanderOuverture(cle("signal-qualifier")) }] : []),
    statut === "destroyed"
      ? { libelle: t("Certificat de destruction"), icone: "verified", href: `/anti-corruption/signalements/${sid}/certificat` }
      : { libelle: t("Exporter le dossier"), icone: "download", onSelect: () => setExporter(true) },
    ...(!fini ? (["separateur", { libelle: t("Me récuser"), icone: "person_off", danger: true, onSelect: () => demanderOuverture(cle("signal-recuser")) }] as ElementMenu[]) : []),
  ];

  const ecrire = () => {
    setOnglet("echanges");
    requestAnimationFrame(() => document.getElementById(`rep-${sid}`)?.focus());
  };

  const onglets: { id: Onglet; libelle: string; n?: number; alerte?: boolean }[] = [
    { id: "recit", libelle: t("Récit") },
    { id: "echanges", libelle: t("Échanges"), n: messages.length, alerte: represailles },
    { id: "qualification", libelle: t("Qualification") },
    { id: "piste", libelle: t("Piste des accès"), n: piste.length },
  ];

  return (
    <Drawer
      open={!!signalement}
      onClose={onClose}
      title={t("Signalement {v1}", { v1: reference })}
      width="max-w-3xl"
      corpsClassName="flex min-h-0 flex-col"
      entete={(idTitre) => (
        <div className="flex items-center gap-space-sm bg-forest-darker px-space-xl py-space-sm text-label-sm text-on-primary/85">
          <span className="material-symbols-outlined text-icon-sm text-on-primary/70">lock</span>
          <p className="min-w-0 flex-1">
            <span id={idTitre} className="sr-only">
              {t("Signalement {v1}", { v1: reference })}
            </span>
            <span className="font-semibold text-on-primary">{t("Confidentiel.")}</span> {t("Votre ouverture est inscrite dans la piste des accès du dossier.")}
          </p>
          <button type="button" onClick={onClose} aria-label={t("Fermer")} className="flex rounded-md p-0.5 text-on-primary/70 hover:text-on-primary">
            <span className="material-symbols-outlined text-icon-md">close</span>
          </button>
        </div>
      )}
    >
      <div className="min-h-0 flex-1 overflow-y-auto">
        {/* Identité, avancement, délais, prochaine étape. */}
        <section className="border-b border-line px-space-xl pt-space-lg pb-space-md">
          <div className="flex flex-wrap items-center gap-space-sm">
            <h2 className="tabular font-mono text-headline-sm font-bold text-ink">{reference}</h2>
            {statut && <Pastille table={STATUTS_SIGNALEMENT} v={statut} />}
          </div>
          {!dossier && <Vide>{t("Ouverture du dossier…")}</Vide>}
          {dossier?.erreur && <Vide>{dossier.erreur}</Vide>}
          {dossier?.donnees && (
            <>
              <div className="mt-space-sm flex flex-wrap items-center gap-space-sm text-label-sm">
                <span className="rounded-full bg-surface-container-high px-2 py-0.5 font-semibold text-on-surface-variant">{t(libelleDe(CATEGORIES_SIGNALEMENT, texte(d.category)))}</span>
                {d.anonymous === true && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-info-tint px-2 py-0.5 font-semibold text-info">
                    <span className="material-symbols-outlined text-compact">visibility_off</span>
                    {t("Anonyme")}
                  </span>
                )}
                {represailles && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-danger-tint px-2 py-0.5 font-semibold text-danger">
                    <span className="material-symbols-outlined text-compact">report</span>
                    {t("Représailles signalées")}
                  </span>
                )}
                {recuLe && <span className="text-on-surface-variant">{t("Reçu le {d}", { d: jourLong(recuLe) })}</span>}
              </div>

              <ol className="mt-space-lg grid grid-cols-6 gap-1.5" aria-label={t("Avancement")}>
                {ETAPES_SIGNALEMENT.map((e, i) => {
                  const atteint = i < rang;
                  const courant = i === rang - 1 && !fini;
                  return (
                    <li key={e} aria-current={courant ? "step" : undefined}>
                      <span className={cn("block h-1.5 rounded-full", atteint ? (courant ? "bg-info" : "bg-forest-secondary") : "bg-surface-container-high")} />
                      <span className={cn("mt-1.5 block truncate text-label-sm", courant ? "font-bold text-ink" : atteint ? "font-medium text-ink" : "text-outline")}>{t(e)}</span>
                      <span className="tabular block truncate text-label-sm text-outline">{atteint ? jourCourt(premier(d, ...CHAMPS_ETAPES[i])) || "–" : "–"}</span>
                    </li>
                  );
                })}
              </ol>

              {!fini && (
                <div className="mt-space-md grid gap-space-sm sm:grid-cols-2">
                  <Delai
                    icone="mark_email_read"
                    titre={t("Accusé de réception")}
                    valeur={accuseLe ? t("Fait le {d}", { d: jourLong(accuseLe) }) : echeanceAccuse ? t("Avant le {d}", { d: jourLong(echeanceAccuse) }) : "–"}
                    detail={
                      accuseLe && recuLe
                        ? t("{n} j après la réception · délai 7 j", { n: joursDepuis(recuLe.slice(0, 10), accuseLe.slice(0, 10)) })
                        : echeanceAccuse
                          ? restant(t, joursDepuis(aujourdhui, echeanceAccuse))
                          : ""
                    }
                    ton={accuseLe ? "success" : echeanceAccuse && joursDepuis(aujourdhui, echeanceAccuse) < 0 ? "danger" : "warning"}
                  />
                  {echeanceRetour && (
                    <Delai
                      icone="event"
                      titre={t("Retour au lanceur d’alerte")}
                      valeur={t("Avant le {d}", { d: jourLong(echeanceRetour) })}
                      detail={`${restant(t, joursDepuis(aujourdhui, echeanceRetour))} · ${t("délai 3 mois")}`}
                      ton={joursDepuis(aujourdhui, echeanceRetour) < 0 ? "danger" : "info"}
                    />
                  )}
                </div>
              )}

              <div className="mt-space-md flex flex-wrap items-center gap-space-sm rounded-xl border border-secondary-container bg-surface-container-low px-space-md py-space-sm">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary-container/50 text-primary-container">
                  <span className="material-symbols-outlined text-icon-md">{fini ? "inventory_2" : "flag"}</span>
                </span>
                <div className="min-w-40 flex-1">
                  <p className={SEC}>{fini ? t("Dossier terminé") : t("Prochaine étape")}</p>
                  <p className="text-body-sm font-semibold text-ink">{fini ? fin : phrase}</p>
                </div>
                {!fini && (
                  <button type="button" onClick={ecrire} className={BOUTON_OPERATION}>
                    <span className="material-symbols-outlined text-icon-md">chat</span>
                    {t("Écrire")}
                  </button>
                )}
                {!fini && action}
                <MenuActions label={t("Autres actions")} elements={menu} />
              </div>
            </>
          )}
        </section>

        {dossier?.donnees && (
          <>
            <div role="tablist" className="sticky top-0 z-10 flex gap-space-lg overflow-x-auto border-b border-line bg-surface-container-lowest px-space-xl">
              {onglets.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  role="tab"
                  aria-selected={onglet === o.id}
                  onClick={() => setOnglet(o.id)}
                  className={cn(
                    "flex items-center gap-1.5 border-b-2 py-space-sm text-label-md whitespace-nowrap transition-colors",
                    onglet === o.id ? "border-primary-container font-semibold text-primary" : "border-transparent text-on-surface-variant hover:text-on-surface",
                  )}
                >
                  {o.libelle}
                  {!!o.n && (
                    <span className={cn("tabular rounded-full px-1.5 text-label-sm font-semibold", o.alerte ? "bg-danger-tint text-danger" : "bg-surface-container-high text-on-surface-variant")}>
                      {o.n}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div role="tabpanel" className="px-space-xl py-space-lg">
              {onglet === "recit" && (
                <>
                  <p className="whitespace-pre-wrap text-body-md text-on-surface">{texte(d.description) || "–"}</p>
                  <dl className="mt-space-lg grid gap-space-sm sm:grid-cols-3">
                    <Fait libelle={t("Date des faits")} valeur={texte(d.factsDate) ? jourLong(d.factsDate) : t("Non précisée")} />
                    <Fait libelle={t("Catégorie")} valeur={t(libelleDe(CATEGORIES_SIGNALEMENT, texte(d.category)))} />
                    <Fait libelle={t("Identité")} valeur={d.anonymous === true ? t("Non communiquée") : nom(premier(d, "reporterName", "identity")) || t("Communiquée")} />
                  </dl>
                </>
              )}

              {onglet === "echanges" &&
                (messages.length ? (
                  <ul className="flex flex-col gap-space-sm">
                    {messages.map((m, i) => {
                      const lanceur = texte(m.from ?? m.author) === "reporter";
                      return (
                        <li key={i} className={cn("flex", !lanceur && "justify-end")}>
                          <div
                            className={cn(
                              "max-w-[85%] rounded-xl px-space-md py-space-sm",
                              lanceur ? "rounded-tl-sm bg-surface-container-low" : "rounded-tr-sm bg-secondary-container/40",
                              m.retaliation === true && "shadow-[inset_3px_0_0_var(--color-danger)]",
                            )}
                          >
                            <p className="flex flex-wrap items-center gap-space-sm text-label-sm text-on-surface-variant">
                              <span className="font-semibold text-ink">{lanceur ? t("Lanceur d’alerte") : instructeur(premier(m, "authorName", "authorId", "userId")) || t("Instruction")}</span>
                              <span className="tabular">{dateHeure(m.at ?? m.createdAt)}</span>
                              {m.retaliation === true && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-danger-tint px-2 py-0.5 font-semibold text-danger">
                                  <span className="material-symbols-outlined text-compact">report</span>
                                  {t("Représailles")}
                                </span>
                              )}
                            </p>
                            <p className="mt-1 whitespace-pre-wrap text-body-sm text-on-surface">{texte(m.body)}</p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="text-body-sm text-on-surface-variant">{t("Aucun échange.")}</p>
                ))}

              {onglet === "qualification" && (
                <dl className="flex flex-col gap-space-sm text-body-sm">
                  <Ligne libelle={t("Recevabilité")} valeur={d.admissible === true ? t("Recevable") : d.admissible === false ? t("Irrecevable") : aQualifier ? t("À qualifier") : "–"} />
                  {texte(premier(d, "qualificationReason", "admissibilityReason")) && <Ligne libelle={t("Motif")} valeur={texte(premier(d, "qualificationReason", "admissibilityReason"))} />}
                  <Ligne libelle={t("Enquêteur")} valeur={enqueteur || t("à désigner")} />
                  {texte(premier(d, "acknowledgedBy", "referentId")) && <Ligne libelle={t("Référent")} valeur={instructeur(premier(d, "acknowledgedBy", "referentId"))} />}
                  <Ligne libelle={t("Personnes visées")} valeur={visees ? t("{n} · exclue(s) du traitement", { n: visees }) : t("Aucune")} />
                  {texte(d.outcome) && (
                    <Ligne
                      libelle={t("Conclusion")}
                      valeur={t(({ substantiated: "Fondé", partially: "Partiellement fondé", unsubstantiated: "Non fondé" } as Record<string, string>)[texte(d.outcome)] ?? texte(d.outcome))}
                    />
                  )}
                  {texte(d.summary) && <Ligne libelle={t("Synthèse")} valeur={texte(d.summary)} />}
                </dl>
              )}

              {onglet === "piste" && (
                <>
                  <p className="text-label-sm text-on-surface-variant">{t("Visible des seuls instructeurs, absente du journal général.")}</p>
                  {piste.length ? (
                    <ul className="mt-space-sm">
                      {piste.map((p, i) => {
                        const evenement = texte(premier(p, "event", "action", "type"));
                        return (
                          <li key={i} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-space-md border-t border-line py-space-sm text-body-sm first:border-t-0">
                            <span className="truncate font-semibold text-ink">{instructeur(premier(p, "actor", "userName", "userId"))}</span>
                            <span className="tabular text-on-surface-variant">{dateHeure(premier(p, "at", "date"))}</span>
                            <span className="col-span-2 text-label-md text-on-surface-variant">{t(EVENEMENTS_PISTE[evenement] ?? evenement)}</span>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="mt-space-sm text-body-sm text-on-surface-variant">{t("Aucun accès enregistré.")}</p>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </div>

      {dossier?.donnees && onglet === "echanges" && !fini && <Reponse sid={sid} apres={relire} />}

      {/* Opérations ouvertes depuis le menu « ⋯ » (sans bouton propre). */}
      {dossier?.donnees && !fini && (
        <>
          {accuseLe && !aQualifier && opQualifier(false)}
          <Op
            op="signal-recuser"
            titre={t("Me récuser")}
            bouton="Me récuser"
            icone="person_off"
            sansBouton
            ouvrirSi={cle("signal-recuser")}
            action={operationEthique}
            caches={caches}
            apres={relire}
            champs={[{ nom: "reason", label: t("Motif du conflit"), type: "zone", motif: true, requis: true }]}
          />
        </>
      )}

      <Modal
        open={exporter}
        onClose={() => setExporter(false)}
        title={t("Exporter le dossier")}
        description={t("Réservé à l’instructeur habilité ; motif de 20 caractères au moins, journalisé avant la remise.")}
        className="max-w-md"
      >
        <form method="post" action={`/anti-corruption/signalements/${sid}/export`} onSubmit={() => setExporter(false)} className="flex flex-col gap-space-md">
          <Field label={t("Motif de l’export")} htmlFor={`exp-${sid}`}>
            <Textarea id={`exp-${sid}`} name="reason" required minLength={20} />
          </Field>
          <div className="flex justify-end gap-space-sm">
            <button type="button" onClick={() => setExporter(false)} className={BOUTON_OPERATION}>
              {t("Annuler")}
            </button>
            <button type="submit" className={BOUTON_PRINCIPAL}>
              <span className="material-symbols-outlined text-icon-md">download</span>
              {t("Exporter")}
            </button>
          </div>
        </form>
      </Modal>
    </Drawer>
  );
}

function Fait({ libelle, valeur }: { libelle: string; valeur: string }) {
  return (
    <div className="rounded-lg bg-surface-container-low px-space-md py-space-sm">
      <dt className="text-label-sm text-on-surface-variant">{libelle}</dt>
      <dd className="text-body-sm font-semibold text-ink">{valeur}</dd>
    </div>
  );
}

const restant = (t: ReturnType<typeof useT>, n: number) => (n < 0 ? t("en retard de {n} j", { n: -n }) : n === 0 ? t("dernier jour") : t("{n} j restants", { n }));

const TONS_DELAI = {
  success: "bg-success-tint text-success",
  info: "bg-info-tint text-info",
  warning: "bg-warning-tint text-warning",
  danger: "bg-danger-tint text-danger",
};

function Delai({ icone, titre, valeur, detail, ton }: { icone: string; titre: string; valeur: string; detail: string; ton: keyof typeof TONS_DELAI }) {
  return (
    <div className={cn("flex items-start gap-space-sm rounded-xl px-space-md py-space-sm", TONS_DELAI[ton])}>
      <span className="material-symbols-outlined text-icon-md">{icone}</span>
      <div className="min-w-0">
        <p className="text-label-sm font-semibold">{titre}</p>
        <p className="tabular text-body-sm font-bold text-ink">{valeur}</p>
        {detail && <p className="tabular text-label-sm text-on-surface-variant">{detail}</p>}
      </div>
    </div>
  );
}

function Ligne({ libelle, valeur }: { libelle: string; valeur: string }) {
  return (
    <div className="flex justify-between gap-space-sm">
      <dt className="text-on-surface-variant">{libelle}</dt>
      <dd className="text-right font-semibold text-ink">{valeur}</dd>
    </div>
  );
}

/** Réponse au lanceur d’alerte, toujours visible sous les échanges. */
function Reponse({ sid, apres }: { sid: string; apres: () => void }) {
  const t = useT();
  const toast = useToast();
  const formulaire = useRef<HTMLFormElement>(null);
  const [etat, envoyer, enCours] = useActionState(operationEthique, {} as EtatOperation);
  useEffect(() => {
    if (etat.ok) {
      formulaire.current?.reset();
      toast({ title: t("Message transmis au lanceur d’alerte.") });
      apres();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [etat.envoi]);
  return (
    <form
      ref={formulaire}
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        startTransition(() => envoyer(f));
      }}
      className="flex flex-col gap-space-xs border-t border-line bg-surface-container-low/60 px-space-xl py-space-md"
    >
      <input type="hidden" name="op" value="signal-message" />
      <input type="hidden" name="id" value={sid} />
      <div className="flex items-end gap-space-sm">
        <label htmlFor={`rep-${sid}`} className="sr-only">
          {t("Écrire au lanceur d’alerte")}
        </label>
        <Textarea id={`rep-${sid}`} name="body" required compact placeholder={t("Écrire au lanceur d’alerte…")} className="flex-1 resize-none" />
        <button type="submit" disabled={enCours} className={BOUTON_PRINCIPAL}>
          <span className="material-symbols-outlined text-icon-md">send</span>
          {t("Envoyer")}
        </button>
      </div>
      {etat.erreur && (
        <p role="alert" className="text-label-sm text-danger">
          {etat.erreur}
        </p>
      )}
    </form>
  );
}
