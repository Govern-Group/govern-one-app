"use client";

import { useState, useTransition } from "react";
import { Badge, type BadgeTone, Checkbox, Field, Input, Select } from "@/components/ui";
import { Motif, Operation, PETIT_BOUTON_OPERATION } from "@/features/risques/operation";
import { type DetailRestructuration, lireRestructuration, piloterRestructuration, proposerRestructuration } from "./actions-restructuration";
import { useT } from "@/i18n/client";
import { Tr } from "@/i18n/client";

export type Restructuration = {
  id: string;
  type: string;
  statut: string;
  sources: string;
  cibles: string;
  dateEffet: string;
  motif: string;
  demandeur: string;
  demandeurId: string;
  demandeLe: string;
};

const TYPES: Record<string, string> = { merge: "Fusion", split: "Scission", exit: "Sortie" };
const STATUTS: Record<string, { libelle: string; ton: BadgeTone }> = {
  proposed: { libelle: "Proposée", ton: "warning" },
  pending: { libelle: "Proposée", ton: "warning" },
  approved: { libelle: "Approuvée, exécution planifiée", ton: "info" },
  scheduled: { libelle: "Approuvée, exécution planifiée", ton: "info" },
  running: { libelle: "En cours d’exécution", ton: "info" },
  executed: { libelle: "Exécutée", ton: "success" },
  done: { libelle: "Exécutée", ton: "success" },
  failed: { libelle: "Échec", ton: "danger" },
  cancelled: { libelle: "Annulée", ton: "muted" },
  expired: { libelle: "Expirée", ton: "muted" },
};
const CARTE = "rounded-xl bg-surface-container-lowest p-space-xl shadow-xs";

function Bouton({ icone, libelle, ouvrir }: { icone: string; libelle: string; ouvrir: () => void }) {
  return (
    <button type="button" className={PETIT_BOUTON_OPERATION} onClick={ouvrir}>
      <span aria-hidden className="material-symbols-outlined text-base">
        {icone}
      </span>
      <Tr>{libelle}</Tr>
    </button>
  );
}

function Proposer({ entites }: { entites: { id: string; libelle: string }[] }) {
  const t = useT();
  const [type, setType] = useState("merge");
  const [nouvelle, setNouvelle] = useState(false);
  const options = entites.map((e) => ({ value: e.id, label: e.libelle }));
  const cases = (nom: string) => (
    <div className="flex max-h-40 flex-col gap-1 overflow-y-auto rounded-lg border border-outline-variant/60 p-space-sm">
      {entites.map((e) => (
        <Checkbox key={e.id} id={`${nom}-${e.id}`} name={nom} value={e.id} label={t(e.libelle)} />
      ))}
    </div>
  );
  return (
    <Operation
      declencheur={(o) => <Bouton icone="merge_type" libelle="Proposer une restructuration" ouvrir={o} />}
      titre={t("Proposer une restructuration")}
      description={t("Fusion, scission ou sortie d’entités. Rien n’est modifié avant l’approbation par une autre personne ; l’exécution a lieu à 00:00 de la date d’effet.")}
      action={proposerRestructuration}
      caches={{}}
      envoi={t("Proposer")}
      iconeEnvoi="send"
      toast={t("Restructuration")}
    >
      <Field label={t("Type")} required htmlFor="restruct-type">
        <Select
          id="restruct-type"
          name="type"
          value={type}
          onChange={(e) => setType(e.target.value)}
          options={[
            { value: "merge", label: t("Fusion") },
            { value: "split", label: t("Scission") },
            { value: "exit", label: t("Sortie du périmètre") },
          ]}
          className="w-full"
        />
      </Field>
      <fieldset>
        <legend className="mb-1 font-label-md text-label-md text-on-surface">{t("Entités sources")}</legend>
        {cases("sourceIds")}
      </fieldset>
      {type === "merge" && (
        <>
          <Checkbox id="restruct-nouvelle" label={t("Fusionner dans une nouvelle entité")} checked={nouvelle} onChange={(e) => setNouvelle(e.target.checked)} />
          {nouvelle ? (
            <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
              <Field label={t("Nom de la nouvelle entité")} required htmlFor="restruct-nom">
                <Input id="restruct-nom" name="nouveauNom" required className="w-full" />
              </Field>
              <Field label={t("Entité parente")} required htmlFor="restruct-parent">
                <Select id="restruct-parent" name="nouveauParent" options={options} className="w-full" />
              </Field>
            </div>
          ) : (
            <Field label={t("Entité cible")} required htmlFor="restruct-cible">
              <Select id="restruct-cible" name="targetId" options={options} className="w-full" />
            </Field>
          )}
          <Checkbox id="restruct-transfert" name="transferOpen" label={t("Transférer les objets ouverts vers la cible")} defaultChecked />
        </>
      )}
      {type === "split" && (
        <fieldset>
          <legend className="mb-1 font-label-md text-label-md text-on-surface">{t("Entités cibles (2 à 10)")}</legend>
          {cases("targetIds")}
        </fieldset>
      )}
      <Field label={t("Date d’effet")} required htmlFor="restruct-date" hint={t("Au plus 366 jours, jamais avant le dernier arrêté figé.")}>
        <Input id="restruct-date" name="effectiveDate" type="date" required className="w-full" />
      </Field>
      <Motif id="restruct-motif" />
    </Operation>
  );
}

function Ligne({ r, moi, peutApprouver }: { r: Restructuration; moi: string; peutApprouver: boolean }) {
  const t = useT();
  const [detail, setDetail] = useState<DetailRestructuration | null>(null);
  const [enCours, lancer] = useTransition();
  const s = STATUTS[r.statut] ?? { libelle: r.statut, ton: "muted" as BadgeTone };
  const proposee = r.statut === "proposed" || r.statut === "pending";
  const annulable = proposee || r.statut === "approved" || r.statut === "scheduled";
  return (
    <li className="flex flex-col gap-space-xs py-space-sm text-body-sm">
      <div className="flex flex-wrap items-start justify-between gap-space-sm">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="flex flex-wrap items-center gap-2 font-semibold text-on-surface">
            {TYPES[r.type] ?? r.type} : {r.sources}
            {r.cibles && <span className="font-normal">→ {r.cibles}</span>}
            <Badge tone={s.ton}>{t(s.libelle)}</Badge>
          </p>
          <p className="text-caption text-on-surface-variant">
            {[r.dateEffet && t("Effet le {dateEffet}", { dateEffet: r.dateEffet }), r.demandeur && t("proposée par {demandeur}", { demandeur: r.demandeur }), r.demandeLe && `le ${r.demandeLe}`]
              .filter(Boolean)
              .join(" • ")}
          </p>
          {r.motif && <p className="text-caption italic text-on-surface-variant">« {r.motif} »</p>}
        </div>
        <div className="flex flex-wrap gap-space-xs">
          <button type="button" className={PETIT_BOUTON_OPERATION} disabled={enCours} onClick={() => lancer(async () => setDetail(await lireRestructuration(r.id)))}>
            <span aria-hidden className="material-symbols-outlined text-base">
              preview
            </span>
            {enCours ? t("Lecture…") : t("Aperçu")}
          </button>
          {proposee && peutApprouver && r.demandeurId !== moi && (
            <Operation
              declencheur={(o) => <Bouton icone="verified" libelle="Approuver" ouvrir={o} />}
              titre={t("Approuver la restructuration")}
              description={t("Réservé à une autre personne que le demandeur, avec une authentification forte récente, sous 14 jours.")}
              action={piloterRestructuration}
              caches={{ id: r.id, operation: "approve" }}
              envoi={t("Approuver")}
              iconeEnvoi="verified"
              toast={t("Restructuration")}
            />
          )}
          {annulable && (
            <Operation
              declencheur={(o) => <Bouton icone="cancel" libelle="Annuler" ouvrir={o} />}
              titre={t("Annuler la restructuration")}
              description={t("Possible jusqu’à la date d’effet.")}
              action={piloterRestructuration}
              caches={{ id: r.id, operation: "cancel" }}
              envoi={t("Annuler la restructuration")}
              iconeEnvoi="cancel"
              toast={t("Restructuration")}
            >
              <Motif id={`restruct-annul-${r.id}`} />
            </Operation>
          )}
          {r.statut === "failed" && (
            <Operation
              declencheur={(o) => <Bouton icone="replay" libelle="Reprendre" ouvrir={o} />}
              titre={t("Reprendre l’exécution")}
              description={t("La reprise est idempotente : les lots déjà transférés ne sont pas refaits.")}
              action={piloterRestructuration}
              caches={{ id: r.id, operation: "resume" }}
              envoi={t("Reprendre")}
              iconeEnvoi="replay"
              toast={t("Restructuration")}
            />
          )}
        </div>
      </div>
      {detail?.erreur && <p className="text-caption text-error">{detail.erreur}</p>}
      {detail && !detail.erreur && (
        <div className="flex flex-col gap-1 rounded-lg bg-surface-container-low p-space-sm text-caption text-on-surface-variant">
          {detail.compteurs.length > 0 && <p className="tabular">{detail.compteurs.map((c) => `${c.libelle} : ${c.valeur}`).join(" • ")}</p>}
          {detail.lots.map((l, i) => (
            <p key={i}>
              {t(l.libelle)} · {l.detail}
            </p>
          ))}
          {detail.resultat && <p>{t("Résultat : {resultat}", { resultat: detail.resultat })}</p>}
          {!detail.compteurs.length && !detail.lots.length && !detail.resultat && <p>{t("Aucun aperçu disponible.")}</p>}
        </div>
      )}
    </li>
  );
}

/** Restructurations d’entités : proposition, aperçu, approbation distincte, annulation, reprise. */
export function RestructurationsApi({
  restructurations,
  entites,
  moi,
  peutProposer,
  peutApprouver,
}: {
  restructurations: Restructuration[];
  entites: { id: string; libelle: string }[];
  moi: string;
  peutProposer: boolean;
  peutApprouver: boolean;
}) {
  const t = useT();
  return (
    <section aria-labelledby="titre-restructurations" className={CARTE}>
      <div className="flex flex-wrap items-center justify-between gap-space-sm">
        <h2 id="titre-restructurations" className="flex items-center gap-2 font-headline-sm text-headline-sm text-on-surface">
          <span className="material-symbols-outlined text-primary-container">account_tree</span>
          {t("Restructurations d’entités")}
        </h2>
        {peutProposer && <Proposer entites={entites} />}
      </div>
      {restructurations.length === 0 ? (
        <p className="mt-space-md text-body-sm text-on-surface-variant">{t("Aucune restructuration dans votre périmètre.")}</p>
      ) : (
        <ul className="mt-space-md flex flex-col divide-y divide-outline-variant/40">
          {restructurations.map((r) => (
            <Ligne key={r.id} r={r} moi={moi} peutApprouver={peutApprouver} />
          ))}
        </ul>
      )}
    </section>
  );
}
