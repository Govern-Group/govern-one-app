"use client";

import Link from "next/link";
import { Badge, type BadgeTone, Field, Textarea } from "@/components/ui";
import type { AccesExceptionnel, SortieService, SousTraitant } from "@/lib/api/organisation-reelle";
import { Motif, Operation, PETIT_BOUTON_OPERATION } from "@/features/risques/operation";
import { accuserExport, confirmerDestruction, deciderAcces, repondrePreavis } from "./actions-organisation";
import { useT } from "@/i18n/client";
import { Tr } from "@/i18n/client";

const CARTE = "rounded-xl border border-line bg-surface-container-lowest p-space-xl shadow-hairline";
const TITRE = "flex items-center gap-2 font-headline-sm text-headline-sm text-on-surface";

const TON_ACCES: Record<string, BadgeTone> = {
  pending: "warning",
  requested: "warning",
  approved: "success",
  active: "info",
  open: "info",
  denied: "danger-soft",
  revoked: "muted",
  expired: "muted",
  closed: "muted",
};
const LIBELLE_ACCES: Record<string, string> = {
  pending: "En attente",
  requested: "En attente",
  approved: "Approuvé",
  active: "En cours",
  open: "En cours",
  denied: "Refusé",
  revoked: "Révoqué",
  expired: "Expiré",
  closed: "Clos",
};

export function Bouton({ icone, libelle, ouvrir }: { icone: string; libelle: string; ouvrir: () => void }) {
  return (
    <button type="button" className={PETIT_BOUTON_OPERATION} onClick={ouvrir}>
      <span aria-hidden className="material-symbols-outlined text-base">
        {icone}
      </span>
      <Tr>{libelle}</Tr>
    </button>
  );
}

/* ------------------------------------------------ Accès exceptionnels */

/** Demandes d’accès exceptionnel du support. `peutGerer` : droit d’approuver, refuser et révoquer (`support-access.manage`). */
export function AccesExceptionnelsApi({ acces, peutGerer }: { acces: AccesExceptionnel[]; peutGerer: boolean }) {
  const t = useT();
  return (
    <section aria-labelledby="titre-acces" className={CARTE}>
      <h2 id="titre-acces" className={TITRE}>
        <span className="material-symbols-outlined text-primary-container">support_agent</span>
        {t("Accès exceptionnels du support")}
      </h2>
      <p className="mt-1 text-body-sm text-on-surface-variant">
        {t("Le support Govern One n’accède à vos données qu’avec votre accord, pour une durée et un périmètre limités. Une demande non décidée expire au bout de 24 heures.")}
      </p>
      {acces.length === 0 ? (
        <p className="mt-space-md text-body-sm text-on-surface-variant">{t("Aucune demande d’accès.")}</p>
      ) : (
        <ul className="mt-space-md flex flex-col divide-y divide-outline-variant/40">
          {acces.map((a) => {
            const enAttente = a.statut === "pending" || a.statut === "requested";
            const enCours = a.statut === "active" || a.statut === "open" || a.statut === "approved";
            return (
              <li key={a.id} className="flex flex-wrap items-start justify-between gap-space-sm py-space-sm">
                <div className="flex min-w-0 flex-1 flex-col gap-1.5 text-body-sm">
                  <p className="flex flex-wrap items-center gap-2 font-semibold text-on-surface">
                    {a.demandeur}
                    <Badge tone={TON_ACCES[a.statut] ?? "muted"}>{LIBELLE_ACCES[a.statut] ?? a.statut}</Badge>
                    {a.ecriture ? (
                      <Badge tone="warning" icon="edit">
                        {t("Écriture")}
                      </Badge>
                    ) : (
                      <Badge tone="muted" icon="visibility">
                        {t("Lecture seule")}
                      </Badge>
                    )}
                    {a.ticket && <span className="font-mono text-caption font-normal text-on-surface-variant">{t("Ticket {ticket}", { ticket: a.ticket })}</span>}
                  </p>
                  {a.motif && <p className="text-on-surface">« {a.motif} »</p>}
                  {a.ecriture && a.justificationEcriture && (
                    <p className="rounded-lg bg-warning-tint px-space-sm py-1.5 text-caption text-on-surface">
                      <span className="font-semibold">{t("Justification de l’écriture :")}</span> {a.justificationEcriture}
                    </p>
                  )}
                  {(a.modules.length > 0 || a.perimetre) && (
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="text-caption text-on-surface-variant">{t("Modules :")}</span>
                      {a.modules.map((m) => (
                        <span key={m} className="rounded-lg border border-line px-1.5 py-0.5 text-mini font-semibold text-on-surface">
                          {t(m)}
                        </span>
                      ))}
                      {a.perimetre && a.modules.length === 0 && <span className="text-caption text-on-surface">{a.perimetre}</span>}
                    </div>
                  )}
                  <p className="text-caption text-on-surface-variant">{t("Entités : {entites}", { entites: a.entites.length ? a.entites.join(", ") : t("toute l’organisation") })}</p>
                  <p className="text-caption text-on-surface-variant">
                    {[
                      a.duree && t("durée {duree}", { duree: a.duree }),
                      a.demandeLe && t("demandé le {demandeLe}", { demandeLe: a.demandeLe }),
                      enAttente && a.expire && t("expire le {expire}", { expire: a.expire }),
                      a.debut && t("du {debut}", { debut: a.debut }),
                      a.fin && t("au {fin}", { fin: a.fin }),
                    ]
                      .filter(Boolean)
                      .join(" • ")}
                  </p>
                  {a.decision && <p className="text-caption text-on-surface-variant italic">{t("Décision : « {decision} »", { decision: a.decision })}</p>}
                </div>
                <div className="flex flex-wrap gap-space-xs">
                  {peutGerer && enAttente && (
                    <>
                      <Operation
                        declencheur={(o) => <Bouton icone="check" libelle="Approuver" ouvrir={o} />}
                        titre={t("Approuver l’accès exceptionnel")}
                        description={t("L’accès s’ouvre pour la durée et le périmètre demandés ; il est journalisé chez vous et au journal de la plateforme.")}
                        action={deciderAcces}
                        caches={{ id: a.id, decision: "approve" }}
                        envoi={t("Approuver")}
                        iconeEnvoi="check"
                        toast={t("Accès exceptionnel")}
                      />
                      <Operation
                        declencheur={(o) => <Bouton icone="block" libelle="Refuser" ouvrir={o} />}
                        titre={t("Refuser l’accès exceptionnel")}
                        action={deciderAcces}
                        caches={{ id: a.id, decision: "deny" }}
                        envoi={t("Refuser")}
                        iconeEnvoi="block"
                        toast={t("Accès exceptionnel")}
                      >
                        <Motif id={`refus-acces-${a.id}`} aide={t("10 caractères au moins.")} />
                      </Operation>
                    </>
                  )}
                  {peutGerer && enCours && (
                    <Operation
                      declencheur={(o) => <Bouton icone="lock" libelle="Révoquer" ouvrir={o} />}
                      titre={t("Révoquer l’accès en cours")}
                      description={t("Effet immédiat : les sessions du support sont fermées.")}
                      action={deciderAcces}
                      caches={{ id: a.id, decision: "revoke" }}
                      envoi={t("Révoquer")}
                      iconeEnvoi="lock"
                      toast={t("Accès exceptionnel")}
                    />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Link href="/administration/journal" className="mt-space-sm inline-flex items-center gap-1 text-label-sm font-semibold text-primary-container hover:text-primary">
        {t("Décisions et sessions du support tracées au journal d’audit")}
        <span className="material-symbols-outlined text-icon-sm">arrow_forward</span>
      </Link>
    </section>
  );
}

/* ------------------------------------------------ Sous-traitants */

export function SousTraitantsApi({ sousTraitants }: { sousTraitants: SousTraitant[] }) {
  const t = useT();
  return (
    <section aria-labelledby="titre-sous-traitants" className={CARTE}>
      <h2 id="titre-sous-traitants" className={TITRE}>
        <span className="material-symbols-outlined text-primary-container">hub</span>
        {t("Sous-traitants de la plateforme")}
      </h2>
      <p className="mt-1 text-body-sm text-on-surface-variant">
        {t("Liste publiable et préavis de changement. Votre réponse est transmise à Govern One ; aucune opposition n’est appliquée automatiquement.")}
      </p>
      {sousTraitants.length === 0 ? (
        <p className="mt-space-md text-body-sm text-on-surface-variant">{t("Aucun sous-traitant publié.")}</p>
      ) : (
        <ul className="mt-space-md flex flex-col divide-y divide-outline-variant/40">
          {sousTraitants.map((s) => (
            <li key={s.id} className="flex flex-col gap-1 py-space-sm text-body-sm">
              <p className="font-semibold text-on-surface">
                {s.nom}
                {s.version && <span className="ml-1 text-mini font-normal text-on-surface-variant">v{s.version}</span>}
              </p>
              <p className="text-caption text-on-surface-variant">{[s.role, s.pays, s.donnees].filter(Boolean).join(" • ")}</p>
              {s.preavis && (
                <div className="flex flex-wrap items-center justify-between gap-space-sm rounded-lg bg-warning-tint p-space-sm">
                  <span>
                    {t("Préavis")}
                    {s.preavis.effet && t(" (effet le {effet})", { effet: s.preavis.effet })} : {s.preavis.resume || t("changement annoncé")}
                    {s.preavis.reponse && <span className="block text-caption text-on-surface-variant">{t("Votre réponse : « {reponse} »", { reponse: s.preavis.reponse })}</span>}
                  </span>
                  <Operation
                    declencheur={(o) => <Bouton icone="reply" libelle="Répondre" ouvrir={o} />}
                    titre={t("Répondre au préavis · {nom}", { nom: s.nom })}
                    action={repondrePreavis}
                    caches={{ id: s.id, version: s.preavis.version }}
                    envoi={t("Envoyer")}
                    iconeEnvoi="send"
                    toast={t("Sous-traitants")}
                  >
                    <Field label={t("Réponse")} required htmlFor={`preavis-${s.id}`}>
                      <Textarea id={`preavis-${s.id}`} name="text" rows={4} required minLength={10} />
                    </Field>
                  </Operation>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ------------------------------------------------ Sortie du service */

export function SortieServiceApi({ sortie }: { sortie: NonNullable<SortieService> }) {
  const t = useT();
  return (
    <section aria-labelledby="titre-sortie" className={`${CARTE} border border-error/40`}>
      <h2 id="titre-sortie" className={TITRE}>
        <span className="material-symbols-outlined text-error">logout</span>
        {t("Sortie du service en cours")}
      </h2>
      <p className="mt-1 text-body-sm text-on-surface">
        {sortie.finGrace ? t("Fin de la période de grâce : {finGrace}.", { finGrace: sortie.finGrace }) : t("Une sortie du service est en cours.")}
        {sortie.detail && ` ${sortie.detail}`}
      </p>
      <div className="mt-space-md flex flex-wrap gap-space-xs">
        {!sortie.accuse && (
          <Operation
            declencheur={(o) => <Bouton icone="task_alt" libelle="Accuser réception de l’export" ouvrir={o} />}
            titre={t("Accuser réception de l’export, ou y renoncer")}
            description={t("Accusez réception de l’export de vos données ; à défaut d’export, renoncez-y par écrit.")}
            action={accuserExport}
            caches={{ exportId: sortie.exportId }}
            envoi={t("Enregistrer")}
            iconeEnvoi="task_alt"
            toast={t("Sortie du service")}
          >
            {!sortie.exportId && (
              <Field label={t("Renonciation écrite")} required htmlFor="sortie-renonciation" hint={t("20 caractères au moins.")}>
                <Textarea id="sortie-renonciation" name="waiver" rows={3} required minLength={20} />
              </Field>
            )}
          </Operation>
        )}
        <Operation
          declencheur={(o) => <Bouton icone="delete_forever" libelle="Confirmer la destruction" ouvrir={o} />}
          titre={t("Confirmer par écrit la destruction des données")}
          description={t("Irréversible. Une authentification forte récente est requise.")}
          action={confirmerDestruction}
          caches={{}}
          envoi={t("Confirmer la destruction")}
          iconeEnvoi="delete_forever"
          toast={t("Sortie du service")}
        >
          <Field label={t("Confirmation écrite")} required htmlFor="sortie-confirmation" hint={t("20 caractères au moins.")}>
            <Textarea id="sortie-confirmation" name="text" rows={3} required minLength={20} />
          </Field>
        </Operation>
      </div>
    </section>
  );
}
