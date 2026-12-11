"use client";

import { Badge, Drawer, Field, Textarea } from "@/components/ui";
import { type Brut, dateHeure, id as idDe, liste, objet, premier, texte } from "@/lib/api/brut";
import { Carte, Statut, Tableau, Vide } from "@/features/commun/blocs-module";
import { Op, optionsPersonnes } from "@/features/commun/operation-champs";
import { BOUTON_OPERATION } from "@/features/risques/operation";
import { CATEGORIES_SIGNALEMENT } from "./elements-ethique";
import { operationEthique } from "./actions-ethique";
import { useT } from "@/i18n/client";

/** Événements de la piste des accès d’un signalement. */
const EVENEMENTS_PISTE: Record<string, string> = { "SIGNAL.ACCESS": "Lecture du dossier", "SIGNAL.EXPORT": "Export du dossier" };
const lib = (o: { value: string; label: string }[], v: string) => o.find((x) => x.value === v)?.label ?? v;
const nom = (v: unknown) => texte(v) || texte(premier(objet(v), "displayName", "name", "email", "id"));

/** Dossier de signalement ouvert : lecture journalisée, opérations d’instruction, échanges, piste des accès, export. */
export function DossierSignalement({
  signalement,
  dossier,
  personnes,
  onClose,
  relire,
}: {
  signalement: Brut | null;
  dossier: { donnees?: Brut; erreur?: string } | null;
  personnes: { id: string; nom: string }[];
  onClose: () => void;
  relire: () => void;
}) {
  const t = useT();
  const sid = signalement ? idDe(signalement) : "";
  const d = objet(objet(dossier?.donnees).dossier);
  const piste = liste(objet(dossier?.donnees).piste);
  const messages = liste(d.messages);
  const caches = { id: sid };
  const opPersonnes = optionsPersonnes(personnes, "Aucun");
  const statut = texte(d.status ?? signalement?.status);
  const instructeur = (v: unknown) => personnes.find((p) => p.id === texte(v))?.nom ?? nom(v);
  return (
    <Drawer
      open={!!signalement}
      onClose={onClose}
      title={t("Signalement {v1}", { v1: texte(premier(signalement ?? {}, "code", "reference")) || sid.slice(-6) })}
      description={t("Lecture journalisée dans la piste des accès du dossier.")}
      width="max-w-3xl"
    >
      {signalement && (
        <div className="flex flex-col gap-space-lg">
          {!dossier && <Vide>{t("Ouverture du dossier…")}</Vide>}
          {dossier?.erreur && <Vide>{dossier.erreur}</Vide>}
          {dossier?.donnees && (
            <>
              <div className="flex flex-wrap items-center gap-space-sm">
                <Statut v={statut} />
                <Badge tone="muted">{t(lib(CATEGORIES_SIGNALEMENT, texte(d.category)))}</Badge>
                {d.anonymous === true && <Badge tone="info">{t("Anonyme")}</Badge>}
              </div>
              <p className="whitespace-pre-wrap rounded-lg bg-surface-container-low p-space-md text-body-sm text-on-surface">{texte(d.description)}</p>
              <div className="flex flex-wrap gap-space-sm">
                {!texte(d.acknowledgedAt) && (
                  <Op op="signal-accuser" titre={t("Accuser réception")} icone="mark_email_read" action={operationEthique} caches={caches} apres={relire} envoi={t("Accuser réception")} />
                )}
                <Op
                  op="signal-qualifier"
                  titre={t("Qualifier le signalement")}
                  bouton={t("Qualifier")}
                  icone="rule"
                  description={t("Les personnes visées sont exclues du traitement ; l’enquêteur ne peut être ni visé ni récusé.")}
                  action={operationEthique}
                  caches={caches}
                  apres={relire}
                  champs={[
                    {
                      nom: "admissible",
                      label: t("Recevabilité"),
                      type: "choix",
                      options: [
                        { value: "true", label: t("Recevable") },
                        { value: "false", label: t("Irrecevable") },
                      ],
                    },
                    { nom: "reason", label: t("Motif"), type: "zone", motif: true, requis: true },
                    { nom: "concernedUserIds", label: t("Personne visée"), type: "choix", options: opPersonnes },
                    { nom: "investigatorId", label: t("Enquêteur"), type: "choix", options: opPersonnes },
                  ]}
                />
                <Op
                  op="signal-message"
                  titre={t("Écrire au lanceur d’alerte")}
                  bouton={t("Message")}
                  icone="chat"
                  action={operationEthique}
                  caches={caches}
                  apres={relire}
                  champs={[{ nom: "body", label: t("Message"), type: "zone", requis: true }]}
                  envoi={t("Envoyer")}
                />
                <Op
                  op="signal-conclure"
                  titre={t("Conclure l’enquête")}
                  bouton={t("Conclure")}
                  icone="task_alt"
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
                />
                <Op
                  op="signal-clore"
                  titre={t("Clore et informer le lanceur d’alerte")}
                  bouton={t("Clore")}
                  icone="lock"
                  action={operationEthique}
                  caches={caches}
                  apres={relire}
                  champs={[{ nom: "body", label: t("Message de clôture"), type: "zone", motif: true, requis: true }]}
                />
                <Op
                  op="signal-recuser"
                  titre={t("Me récuser")}
                  bouton={t("Me récuser")}
                  icone="person_off"
                  action={operationEthique}
                  caches={caches}
                  apres={relire}
                  champs={[{ nom: "reason", label: t("Motif du conflit"), type: "zone", motif: true, requis: true }]}
                />
                {statut === "destroyed" && (
                  <a href={`/anti-corruption/signalements/${sid}/certificat`} className={BOUTON_OPERATION}>
                    {t("Certificat de destruction")}
                  </a>
                )}
              </div>
              <Carte titre={t("Échanges avec le lanceur d’alerte")}>
                {messages.length ? (
                  <ul className="flex flex-col gap-space-sm">
                    {messages.map((m, i) => (
                      <li key={i} className={`rounded-lg p-space-sm text-body-sm ${texte(m.from ?? m.author) === "reporter" ? "bg-surface-container-low" : "bg-secondary-container/40"}`}>
                        <p className="text-label-sm text-on-surface-variant">
                          {texte(m.from ?? m.author) === "reporter" ? t("Lanceur d’alerte") : t("Instruction")} · {dateHeure(m.at ?? m.createdAt)}
                          {m.retaliation === true && t(" · signale des représailles")}
                        </p>
                        <p className="whitespace-pre-wrap">{texte(m.body)}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Vide>{t("Aucun échange.")}</Vide>
                )}
              </Carte>
              <Carte titre={t("Piste des accès")} sous={t("Visible des seuls instructeurs, absente du journal général.")}>
                <Tableau
                  colonnes={[t("Instructeur"), t("Date"), t("Action")]}
                  vide={t("Aucun accès enregistré.")}
                  lignes={piste.map((p, i) => ({
                    cle: String(i),
                    cellules: [
                      instructeur(premier(p, "actor", "userName", "userId")),
                      dateHeure(premier(p, "at", "date")),
                      t(EVENEMENTS_PISTE[texte(premier(p, "event", "action", "type"))] ?? texte(premier(p, "event", "action", "type"))),
                    ],
                  }))}
                />
              </Carte>
              <form method="post" action={`/anti-corruption/signalements/${sid}/export`} className="flex flex-col gap-space-sm rounded-lg bg-surface-container-low p-space-md">
                <Field label={t("Exporter le dossier")} htmlFor={`exp-${sid}`} hint={t("Réservé à l’instructeur habilité ; motif de 20 caractères au moins, journalisé avant la remise.")}>
                  <Textarea id={`exp-${sid}`} name="reason" required minLength={20} />
                </Field>
                <button type="submit" className={`${BOUTON_OPERATION} self-start`}>
                  <span className="material-symbols-outlined text-[18px]">download</span>
                  {t("Exporter")}
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </Drawer>
  );
}
