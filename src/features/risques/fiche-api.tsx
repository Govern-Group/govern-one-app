"use client";

import type { ReactNode } from "react";
import { Badge, Button, Field, Input, Select, Textarea } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { ComplementsFiche } from "@/lib/api/risques-fiche-reelle";
import { BOUTON_OPERATION, Motif, Operation, PETIT_BOUTON_OPERATION } from "./operation";
import { changerStatut, deciderCotation, ecarterSignal, lierObligation, modifierRisque, retirerLien } from "./actions-fiche";
import { confirmerCotation, reconvertirMontant } from "./methode/actions-migration";
import { useT } from "@/i18n/client";

const BOUTON = BOUTON_OPERATION;
const PETIT_BOUTON = PETIT_BOUTON_OPERATION;

const STATUTS: { value: string; label: string }[] = [
  { value: "identified", label: "Identifié · à coter" },
  { value: "assessed", label: "Évalué" },
  { value: "treating", label: "En traitement" },
  { value: "review", label: "À réexaminer" },
  { value: "closed", label: "Clos" },
  { value: "draft", label: "Brouillon" },
];

/** Boutons d’en-tête : modifier la description, changer le statut. */
export function ActionsEnTeteRisque({ c }: { c: ComplementsFiche }) {
  const t = useT();
  const v = c.valeurs;
  return (
    <>
      <Operation
        titre={t("Modifier {reference}", { reference: c.reference })}
        description={t("Chaque modification crée une nouvelle version du risque, tracée dans l’historique. La cotation se fait à part.")}
        action={modifierRisque}
        caches={{ riskId: c.riskId, ...Object.fromEntries(Object.entries(v).map(([k, x]) => [`avant-${k}`, x])) }}
        envoi={t("Enregistrer")}
        iconeEnvoi="save"
        toast={t("Risque modifié")}
        ouvrirSi={c.peut.ecrire ? "modifier" : undefined}
        declencheur={(ouvrir) => (
          <button type="button" className={BOUTON} onClick={ouvrir} disabled={!c.peut.ecrire} title={c.peut.ecrire ? undefined : "Droit risks.write requis."}>
            <span className="material-symbols-outlined text-icon-md text-secondary">edit</span>
            <span>Modifier</span>
          </button>
        )}
        etapes={[
          {
            id: "description",
            label: "Description",
            description: "Ce qui pourrait arriver, pourquoi, et avec quelles conséquences.",
            content: (
              <>
                <Field label={t("Cause")} required htmlFor="mr-cause" hint={t("10 caractères au moins.")}>
                  <Textarea id="mr-cause" name="cause" compact defaultValue={v.cause} required minLength={10} />
                </Field>
                <Field label={t("Événement")} required htmlFor="mr-evenement" hint={t("10 caractères au moins.")}>
                  <Textarea id="mr-evenement" name="event" compact defaultValue={v.event} required minLength={10} />
                </Field>
                <Field label={t("Conséquence")} required htmlFor="mr-consequence" hint={t("10 caractères au moins.")}>
                  <Textarea id="mr-consequence" name="consequence" compact defaultValue={v.consequence} required minLength={10} />
                </Field>
              </>
            ),
          },
          {
            id: "classement",
            label: "Intitulé et classement",
            description: "Chaque modification crée une nouvelle version du risque, tracée dans l’historique. La cotation se fait à part.",
            content: (
              <>
                <Field label={t("Intitulé")} required htmlFor="mr-titre" hint={t("5 à 200 caractères.")}>
                  <Input id="mr-titre" name="title" defaultValue={v.title} required minLength={5} maxLength={200} className="w-full" />
                </Field>
                <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
                  <Field label={t("Catégorie")} htmlFor="mr-categorie">
                    <Select id="mr-categorie" name="categoryCode" defaultValue={v.categoryCode} options={c.options.categories} className="w-full" />
                  </Field>
                  <Field label={t("Processus")} htmlFor="mr-processus">
                    <Select id="mr-processus" name="processId" defaultValue={v.processId} options={c.options.processus} className="w-full" />
                  </Field>
                </div>
                <Field label={t("Propriétaire")} htmlFor="mr-proprietaire" hint={t("Utilisateur actif ayant accès aux risques de l’entité.")}>
                  <Select id="mr-proprietaire" name="ownerId" defaultValue={v.ownerId} options={c.options.proprietaires} className="w-full" />
                </Field>
              </>
            ),
          },
        ]}
      />

      <Operation
        titre={t("Changer le statut")}
        description={t("Statut actuel : {statutLibelle}. Les transitions possibles sont fixées par la plateforme ; un changement refusé est expliqué.", { statutLibelle: c.statutLibelle })}
        action={changerStatut}
        caches={{ riskId: c.riskId, statutActuel: c.statut }}
        envoi={t("Appliquer")}
        iconeEnvoi="sync_alt"
        toast={t("Statut modifié")}
        ouvrirSi={c.peut.ecrire || c.peut.valider ? "statut" : undefined}
        declencheur={(ouvrir) => (
          <button type="button" className={BOUTON} onClick={ouvrir} disabled={!c.peut.ecrire && !c.peut.valider}>
            <span className="material-symbols-outlined text-icon-md text-secondary">sync_alt</span>
            <span>Statut</span>
          </button>
        )}
      >
        <Field label={t("Nouveau statut")} required htmlFor="ms-statut">
          <Select id="ms-statut" name="status" required defaultValue="" options={[{ value: "", label: t("Choisir…") }, ...STATUTS.filter((s) => s.value !== c.statut)]} className="w-full" />
        </Field>
        <Motif id="ms-motif" requis={false} aide={t("Facultatif, sauf pour clore ou rouvrir (20 caractères).")} />
      </Operation>
    </>
  );
}

/** Bandeau de la cotation en attente (niveau Critique) : validation par une autre personne, ou refus motivé. */
export function CotationEnAttenteApi({ c }: { c: ComplementsFiche }) {
  const t = useT();
  const a = c.enAttente;
  if (!a) return null;
  const caches = { riskId: c.riskId, assessmentId: a.id };
  return (
    <div className="flex flex-col gap-space-md rounded-xl border border-warning-line bg-warning-tint p-space-lg text-on-surface shadow-xs sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <span className="material-symbols-outlined text-icon-xl">pending_actions</span>
        <div className="flex flex-col gap-0.5">
          <span className="font-label-md text-label-md font-bold">{t("Cotation n° {seq} en attente de validation", { seq: a.seq })}</span>
          <span className="text-body-sm">
            {t("Inhérent")} <strong className="tabular">{a.inherent}</strong> {t("• résiduel")} <strong className="tabular">{a.residuel}</strong>{" "}
            {t("• proposée par {auteur} le {le}", { auteur: a.auteur, le: a.le })}
          </span>
          {a.justification && <span className="text-body-sm italic">« {a.justification} »</span>}
          {a.moi && <span className="text-caption">{t("Vous êtes l’auteur : la validation doit venir d’une autre personne (séparation des tâches).")}</span>}
        </div>
      </div>
      {c.peut.valider && (
        <div className="flex shrink-0 gap-2">
          <Operation
            titre={t("Refuser la cotation")}
            description={t("La cotation officielle précédente reste en vigueur ; le motif est transmis à l’auteur.")}
            action={deciderCotation}
            caches={{ ...caches, operation: "refuser" }}
            envoi={t("Refuser")}
            iconeEnvoi="block"
            toast={t("Cotation refusée")}
            declencheur={(ouvrir) => (
              <Button type="button" variant="ghost" icon="block" onClick={ouvrir}>
                Refuser
              </Button>
            )}
          >
            <Motif id="rc-motif" />
          </Operation>
          <Operation
            titre={t("Valider la cotation")}
            description={t("La cotation n° {seq} (résiduel {residuel}) deviendra la cotation officielle du risque.", { seq: a.seq, residuel: a.residuel })}
            action={deciderCotation}
            caches={{ ...caches, operation: "valider" }}
            envoi={t("Valider")}
            iconeEnvoi="verified"
            toast={t("Cotation validée")}
            declencheur={(ouvrir) => (
              <Button type="button" icon="verified" onClick={ouvrir} disabled={a.moi}>
                Valider
              </Button>
            )}
          />
        </div>
      )}
    </div>
  );
}

/** Cotations proposées par une migration de méthode (à confirmer) et reconversion du montant de la cotation officielle. */
export function CotationsMigrationApi({ c }: { c: ComplementsFiche }) {
  const t = useT();
  const o = c.montantOfficiel;
  if (!c.proposees.length && !(o && c.peut.ecrire)) return null;
  return (
    <div className="flex flex-col gap-space-sm">
      {c.proposees.map((p) => (
        <div
          key={p.id}
          className="flex flex-col gap-space-md rounded-xl border border-outline-variant bg-info-tint p-space-lg text-on-surface shadow-xs sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <span className="material-symbols-outlined text-icon-xl">move_down</span>
            <div className="flex flex-col gap-0.5">
              <span className="font-label-md text-label-md font-bold">{t("Cotation proposée par la migration de méthode")}</span>
              <span className="text-body-sm">
                {t("Inhérent")} <strong className="tabular">{p.inherent}</strong> {t("• résiduel")} <strong className="tabular">{p.residuel}</strong>{" "}
                {t("• proposée le {le}. La cotation officielle reste celle de l’ancienne méthode jusqu’à confirmation.", { le: p.le })}
              </span>
              {p.critique && <span className="text-caption">{t("Niveau critique : la confirmation demande une validation distincte.")}</span>}
            </div>
          </div>
          {c.peut.ecrire && (
            <Operation
              titre={t("Confirmer la cotation proposée")}
              description={t("Elle deviendra la cotation officielle et figée du risque ; la précédente reste dans l’historique.")}
              action={p.critique ? deciderCotation : confirmerCotation}
              caches={p.critique ? { riskId: c.riskId, assessmentId: p.id, operation: "valider" } : { riskId: c.riskId, assessmentId: p.id }}
              envoi={t("Confirmer")}
              iconeEnvoi="verified"
              toast={t("Cotation confirmée")}
              declencheur={(ouvrir) => (
                <Button type="button" icon="verified" onClick={ouvrir} className="shrink-0">
                  Confirmer
                </Button>
              )}
            />
          )}
        </div>
      ))}
      {o && c.peut.ecrire && (
        <div className="flex flex-wrap items-center justify-between gap-space-sm rounded-xl bg-surface-container-lowest p-space-md text-body-sm shadow-xs">
          <span>
            {t("Montant de la cotation officielle :")} <strong className="tabular">{o.montant || "–"}</strong>
            {o.reconversion && <span className="text-on-surface-variant"> {t("• reconverti : « {reconversion} »", { reconversion: o.reconversion })}</span>}
          </span>
          <Operation
            titre={t("Reconvertir le montant")}
            description={t("Crée un nouvel instantané aux mêmes niveaux, dont le montant est converti avec la table de taux en vigueur à la date d’origine.")}
            action={reconvertirMontant}
            caches={{ riskId: c.riskId, assessmentId: o.id }}
            envoi={t("Reconvertir")}
            iconeEnvoi="currency_exchange"
            toast={t("Montant reconverti")}
            declencheur={(ouvrir) => (
              <button type="button" className={PETIT_BOUTON_OPERATION} onClick={ouvrir}>
                <span aria-hidden className="material-symbols-outlined text-base">
                  currency_exchange
                </span>
                Reconvertir
              </button>
            )}
          >
            <Motif id="reconv-motif" />
          </Operation>
        </div>
      )}
    </div>
  );
}

function Panneau({ icone, titre, compteur, droite, children }: { icone: string; titre: string; compteur?: number; droite?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-space-md rounded-2xl border border-line bg-surface-container-lowest p-space-lg">
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-body-lg font-semibold text-ink">
          <span className="material-symbols-outlined text-icon-lg text-primary-container">{icone}</span>
          {titre}
          {compteur !== undefined && <span className="rounded-full bg-surface-container px-2 py-0.5 text-caption font-semibold text-on-surface-variant tabular">{compteur}</span>}
        </h3>
        {droite}
      </div>
      {children}
    </div>
  );
}

/** Signaux de réévaluation ouverts (incident, KRI au rouge…) : réévaluer le risque ou écarter le signal. */
export function SignauxRisque({ c }: { c: ComplementsFiche }) {
  const t = useT();
  if (!c.signaux.length) return null;
  return (
    <Panneau icone="notification_important" titre={t("Signaux de réévaluation")} compteur={c.signaux.length}>
      <p className="font-caption text-caption text-on-surface-variant">{t("Une nouvelle cotation clôt le signal ; sinon, écartez-le avec un motif.")}</p>
      <ul className="flex flex-col gap-2">
        {c.signaux.map((s) => (
          <li key={s.id} className="flex items-center justify-between gap-2 rounded-lg bg-surface-container-low p-3">
            <div className="flex min-w-0 flex-col">
              <span className="font-label-sm text-label-sm font-semibold text-on-surface">
                {s.cause}
                {s.detail && <span className="ml-1 font-mono text-on-surface-variant">{s.detail}</span>}
              </span>
              <span className="font-caption text-caption text-outline">{s.le}</span>
            </div>
            <Operation
              titre={t("Écarter le signal")}
              description={t("{cause}{v2} : le risque ne sera pas réévalué pour ce signal.", { cause: s.cause, v2: s.detail ? ` ${s.detail}` : "" })}
              action={ecarterSignal}
              caches={{ riskId: c.riskId, signalId: s.id }}
              envoi={t("Écarter")}
              iconeEnvoi="do_not_disturb_on"
              toast={t("Signal écarté")}
              declencheur={(ouvrir) => (
                <button type="button" className={PETIT_BOUTON} onClick={ouvrir} disabled={!c.peut.ecrire && !c.peut.valider}>
                  Écarter
                </button>
              )}
            >
              <Motif id={`sig-${s.id}`} />
            </Operation>
          </li>
        ))}
      </ul>
    </Panneau>
  );
}

/** Obligations (et contrôles) rattachées au risque, avec ajout et retrait motivé. */
export function ExigencesApi({ c }: { c: ComplementsFiche }) {
  const tr = useT();
  const t = useT();
  return (
    <Panneau
      icone="policy"
      titre={t("Exigences réglementaires")}
      compteur={c.liens.length}
      droite={
        c.peut.ecrire &&
        c.options.obligations.length > 0 && (
          <Operation
            titre={tr("Rattacher une obligation")}
            description={tr("Obligations des packs réglementaires activés sur votre organisation.")}
            action={lierObligation}
            caches={{ riskId: c.riskId }}
            envoi={tr("Rattacher")}
            iconeEnvoi="link"
            toast={tr("Obligation rattachée")}
            ouvrirSi="rattacher"
            declencheur={(ouvrir) => (
              <button type="button" className={PETIT_BOUTON} onClick={ouvrir}>
                <span className="material-symbols-outlined text-icon-sm">add_link</span>
                Rattacher
              </button>
            )}
          >
            <Field label={tr("Obligation")} required htmlFor="lo-obligation">
              <Select id="lo-obligation" name="targetId" required defaultValue="" options={[{ value: "", label: tr("Choisir…") }, ...c.options.obligations]} className="w-full" />
            </Field>
          </Operation>
        )
      }
    >
      {c.liens.length ? (
        <ul className="flex flex-col gap-2.5">
          {c.liens.map((l) => (
            <li key={l.id} className="flex items-start justify-between gap-2 rounded-lg bg-surface-container-low p-3">
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="flex items-center gap-2">
                  <Badge tone="primary" size="xs" mono>
                    {l.cible}
                  </Badge>
                  <span className="font-caption text-tiny font-bold tracking-wider text-on-surface-variant uppercase">{l.type}</span>
                </span>
                <span className="font-label-sm text-label-sm font-semibold text-on-surface">{t(l.titre)}</span>
                {l.le && <span className="font-caption text-caption text-outline">{t("Rattachée le {le}", { le: l.le })}</span>}
              </div>
              {c.peut.ecrire && (
                <Operation
                  titre={t("Retirer le lien")}
                  description={t("{type} {cible} ne sera plus rattachée à {reference}.", { type: l.type, cible: l.cible, reference: c.reference })}
                  action={retirerLien}
                  caches={{ riskId: c.riskId, linkId: l.id }}
                  envoi={t("Retirer")}
                  iconeEnvoi="link_off"
                  toast={t("Lien retiré")}
                  declencheur={(ouvrir) => (
                    <button type="button" className={cn(PETIT_BOUTON, "shrink-0")} onClick={ouvrir} aria-label={`Retirer ${l.cible}`}>
                      <span className="material-symbols-outlined text-icon-sm">link_off</span>
                    </button>
                  )}
                >
                  <Motif id={`rl-${l.id}`} />
                </Operation>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-lg bg-surface-container-low p-4 text-center font-caption text-caption text-outline">{t("Aucune obligation rattachée.")}</p>
      )}
    </Panneau>
  );
}

/** Appétence au risque de la catégorie : seuil et éventuel dépassement. */
export function AppetenceRisque({ c }: { c: ComplementsFiche }) {
  const t = useT();
  const a = c.appetence;
  const lignes: [string, string][] = [
    ["Catégorie", c.options.categories.find((x) => x.value === c.valeurs.categoryCode)?.label ?? "—"],
    ["Seuil d’appétence", a.seuil || t("Aucun")],
    ["Situation", t(a.libelle)],
  ];
  return (
    <section className="flex flex-col gap-space-md rounded-2xl border border-line bg-surface-container-lowest p-space-lg">
      <h2 className="flex items-center gap-2 text-body-lg font-semibold text-ink">
        <span aria-hidden className="material-symbols-outlined text-icon-lg text-primary-container">
          speed
        </span>
        {t("Appétence au risque")}
      </h2>
      <dl className="flex flex-col gap-space-sm text-body-sm">
        {lignes.map(([cle, valeur]) => (
          <div key={cle} className="flex items-baseline justify-between gap-space-md">
            <dt className="text-on-surface-variant">{t(cle)}</dt>
            <dd className="text-right font-semibold text-ink">{valeur}</dd>
          </div>
        ))}
      </dl>
      <p className={cn("rounded-lg p-space-sm text-caption", a.depassement ? "bg-warning-tint text-on-surface" : "bg-surface-container-low text-on-surface-variant")}>
        {a.depassement
          ? t("Dépassement : le résiduel est au-dessus du seuil. Le plan de traitement doit le ramener sous ce seuil, ou une acceptation doit être approuvée.")
          : a.statut === "absent"
            ? t("Aucun seuil n’est défini pour la catégorie de ce risque.")
            : t("Le résiduel respecte le seuil fixé pour sa catégorie.")}
      </p>
    </section>
  );
}
