"use client";

import { type FormEvent, startTransition, useActionState, useState, useTransition } from "react";
import { Badge, Button, Card, CardHeader, Drawer, Field, Select, useToast } from "@/components/ui";
import type { EntiteMigrable, MigrationMethode, Migrations } from "@/lib/api/risques-migrations";
import { type EtatOperation, Motif, Operation, PETIT_BOUTON_OPERATION } from "../operation";
import { confirmerCotations, confirmerMigration, type DetailMigration, lireMigration, previsualiserMigration, retirerMigration } from "./actions-migration";
import { useT } from "@/i18n/client";

const TON: Record<string, "neutral" | "info" | "success" | "warning" | "danger"> = {
  previewed: "info",
  preview: "info",
  pending: "warning",
  confirmed: "success",
  running: "info",
  completed: "success",
  done: "success",
  withdrawn: "neutral",
  expired: "neutral",
  failed: "danger",
};
const OUVERTE = new Set(["previewed", "preview", "pending"]);

/** Migrations de méthode : aperçu, confirmation par un approbateur distinct, retrait et cotations proposées. */
export function MigrationsMethode({ donnees }: { donnees: Migrations }) {
  const t = useT();
  const migrables = donnees.entites.filter((e) => e.sources.length && e.cible);
  return (
    <Card>
      <CardHeader
        title={t("Migrations de méthode")}
        icon="move_down"
        subtitle={t(
          "Quand une nouvelle version remplace la précédente, les cotations faites avec l’ancienne sont converties par une table de correspondance des niveaux, prévisualisées puis confirmées.",
        )}
      />
      <div className="mt-space-md flex flex-col gap-space-md">
        {donnees.peutMigrer && (
          <div className="flex flex-wrap items-center gap-space-sm">
            {migrables.length ? (
              migrables.map((e) => <PreparerMigration key={e.entiteId} e={e} plusieurs={migrables.length > 1} />)
            ) : (
              <p className="text-body-sm text-on-surface-variant">{t("Aucune version remplacée : une migration se prépare dès qu’une nouvelle version de la méthode a été approuvée.")}</p>
            )}
          </div>
        )}
        {donnees.migrations.length ? (
          <ul className="flex flex-col divide-y divide-outline-variant/40">
            {donnees.migrations.map((m) => (
              <LigneMigration key={m.id} m={m} donnees={donnees} />
            ))}
          </ul>
        ) : (
          <p className="text-body-sm text-on-surface-variant">{t("Aucune migration dans votre périmètre.")}</p>
        )}
      </div>
    </Card>
  );
}

function PreparerMigration({ e, plusieurs }: { e: EntiteMigrable; plusieurs: boolean }) {
  const t = useT();
  const [source, setSource] = useState(e.sources[0]);
  const cible = e.cible!;
  // Proposition par défaut : correspondance proportionnelle, ordre conservé.
  const defaut = (i: number, n: number, cibles: string[]) => cibles[Math.min(cibles.length - 1, Math.round((i * (cibles.length - 1)) / Math.max(1, n - 1)))] ?? "";
  const table = (prefixe: string, titre: string, sources: string[], cibles: string[]) => (
    <fieldset className="flex flex-col gap-space-xs">
      <legend className="mb-1 font-label-md text-label-md text-on-surface">{titre}</legend>
      {sources.map((s, i) => (
        <div key={`${source.version}-${prefixe}${i}`} className="grid grid-cols-[1fr_auto_1fr] items-center gap-space-sm text-body-sm">
          <label htmlFor={`${e.entiteId}-${prefixe}${i}`} className="text-on-surface-variant">
            {i + 1}. {s || "–"}
          </label>
          <span aria-hidden className="material-symbols-outlined text-on-surface-variant">
            arrow_forward
          </span>
          <Select
            id={`${e.entiteId}-${prefixe}${i}`}
            name={`${prefixe}${i}`}
            defaultValue={defaut(i, sources.length, cibles)}
            options={cibles.map((c, j) => ({ value: c, label: `${j + 1}. ${c}` }))}
          />
        </div>
      ))}
    </fieldset>
  );
  return (
    <Operation
      declencheur={(ouvrir) => (
        <Button type="button" icon="add" onClick={ouvrir}>
          {plusieurs ? `Préparer une migration · ${e.entite}` : "Préparer une migration"}
        </Button>
      )}
      titre={t("Préparer une migration · {entite}", { entite: e.entite })}
      description={t("Vers la méthode en vigueur (version {version}). L’aperçu ne modifie aucune cotation et reste valable 7 jours ; les entités qui héritent de cette méthode suivent.", {
        version: cible.version,
      })}
      action={previsualiserMigration}
      caches={{ entityId: e.entiteId }}
      envoi={t("Préparer l’aperçu")}
      iconeEnvoi="preview"
      toast={t("Migration de méthode")}
    >
      <Field label={t("Version source")} htmlFor={`${e.entiteId}-source`} required>
        <Select
          id={`${e.entiteId}-source`}
          name="source"
          value={`${source.cle}@${source.version}`}
          onChange={(ev) => setSource(e.sources.find((s) => `${s.cle}@${s.version}` === ev.target.value) ?? e.sources[0])}
          options={e.sources.map((s) => ({ value: `${s.cle}@${s.version}`, label: s.libelle }))}
        />
      </Field>
      {table("p", t("Probabilité : niveau source → niveau cible"), source.probabilite, cible.probabilite)}
      {table("i", t("Impact : niveau source → niveau cible"), source.impact, cible.impact)}
    </Operation>
  );
}

function LigneMigration({ m, donnees }: { m: MigrationMethode; donnees: Migrations }) {
  const t = useT();
  const [detail, setDetail] = useState<DetailMigration | null>(null);
  const [ouvert, setOuvert] = useState(false);
  const [enCours, lancer] = useTransition();
  const charger = () => lancer(async () => setDetail(await lireMigration(m.id)));
  const impact = [
    { l: "Risques", v: m.impact.total },
    { l: "Hausses", v: m.impact.hausses },
    { l: "Baisses", v: m.impact.baisses },
    { l: "Stables", v: m.impact.stables },
    { l: "Proposées", v: m.impact.proposees },
    { l: "Confirmées", v: m.impact.confirmees },
  ].filter((x) => x.v !== null);
  const ouverte = OUVERTE.has(m.statut);
  return (
    <li className="flex flex-wrap items-center justify-between gap-space-sm py-space-sm">
      <div className="flex min-w-0 flex-col gap-1">
        <p className="flex flex-wrap items-center gap-space-sm font-label-md text-label-md text-on-surface">
          {m.entite && <span>{m.entite}</span>}
          <span className="tabular">
            {m.depuis} → {m.vers}
          </span>
          <Badge tone={TON[m.statut] ?? "neutral"}>{m.statutLibelle || "–"}</Badge>
        </p>
        <p className="text-body-sm text-on-surface-variant">
          {[
            m.demandeLe && t("Préparée le {demandeLe}", { demandeLe: m.demandeLe }),
            m.demandeur !== "–" && `par ${m.demandeur}`,
            ouverte && m.expire && t("aperçu valable jusqu’au {expire}", { expire: m.expire }),
          ]
            .filter(Boolean)
            .join(" ")}
        </p>
        {impact.length > 0 && <p className="text-body-sm text-on-surface-variant tabular">{impact.map((x) => `${x.l} : ${x.v}`).join(" • ")}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-space-xs">
        <button
          type="button"
          className={PETIT_BOUTON_OPERATION}
          disabled={enCours}
          onClick={() => {
            setOuvert(true);
            charger();
          }}
        >
          <span aria-hidden className="material-symbols-outlined text-base">
            visibility
          </span>
          {t("Détail")}
        </button>
        {ouverte && donnees.peutApprouver && m.demandeurId !== donnees.moi && (
          <Operation
            declencheur={(ouvrir) => (
              <button type="button" className={PETIT_BOUTON_OPERATION} onClick={ouvrir}>
                <span aria-hidden className="material-symbols-outlined text-base">
                  verified
                </span>
                Confirmer
              </button>
            )}
            titre={t("Confirmer la migration")}
            description={t(
              "Une cotation proposée sera créée par risque ; la cotation officielle reste celle de l’ancienne méthode jusqu’à leur confirmation. Une authentification forte récente est requise.",
            )}
            action={confirmerMigration}
            caches={{ migrationId: m.id }}
            envoi={t("Confirmer la migration")}
            iconeEnvoi="verified"
            toast={t("Migration de méthode")}
          />
        )}
        {ouverte && donnees.peutMigrer && m.demandeurId === donnees.moi && (
          <Operation
            declencheur={(ouvrir) => (
              <button type="button" className={PETIT_BOUTON_OPERATION} onClick={ouvrir}>
                <span aria-hidden className="material-symbols-outlined text-base">
                  undo
                </span>
                Retirer
              </button>
            )}
            titre={t("Retirer la migration")}
            description={t("Les cotations proposées passent à « retirée » ; les cotations officielles sont inchangées.")}
            action={retirerMigration}
            caches={{ migrationId: m.id }}
            envoi={t("Retirer")}
            iconeEnvoi="undo"
            toast={t("Migration de méthode")}
          >
            <Motif id={`retrait-${m.id}`} />
          </Operation>
        )}
      </div>
      <Drawer open={ouvert} onClose={() => setOuvert(false)} title={t("Migration {depuis} → {vers}", { depuis: m.depuis, vers: m.vers })} description={m.entite || undefined} width="max-w-3xl">
        {enCours && !detail ? (
          <p className="text-body-sm text-on-surface-variant">{t("Chargement…")}</p>
        ) : detail?.erreur ? (
          <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
            {detail.erreur}
          </p>
        ) : (
          detail && <DetailContenu m={m} detail={detail} peutCoter={donnees.peutCoter} recharger={charger} />
        )}
      </Drawer>
    </li>
  );
}

function DetailContenu({ m, detail, peutCoter, recharger }: { m: MigrationMethode; detail: DetailMigration; peutCoter: boolean; recharger: () => void }) {
  const t = useT();
  const toast = useToast();
  const enAttente = detail.proposees.filter((c) => !c.statut || c.statut === "proposed" || c.statut === "pending");
  const [etat, agir, enCours] = useActionState<EtatOperation, FormData>(async (precedent, form) => {
    const r = await confirmerCotations(precedent, form);
    if (r.ok) {
      toast({ title: t("Cotations proposées"), description: r.ok, tone: "success" });
      recharger();
    }
    return r;
  }, {});
  const soumettre = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    startTransition(() => agir(form));
  };
  return (
    <div className="flex flex-col gap-space-lg text-body-sm">
      {detail.apercu.length > 0 && (
        <section className="flex flex-col gap-space-xs">
          <h3 className="font-label-md text-label-md text-on-surface">{t("Aperçu par risque")}</h3>
          <table className="w-full text-left">
            <thead className="text-mini text-on-surface-variant">
              <tr>
                <th className="py-1">{t("Risque")}</th>
                <th className="py-1">{t("Ancienne cotation")}</th>
                <th className="py-1">{t("Nouvelle cotation")}</th>
                <th className="py-1">{t("Évolution")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40">
              {detail.apercu.map((l) => (
                <tr key={l.riskId || l.reference}>
                  <td className="py-1">
                    <span className="tabular">{l.reference}</span> {t(l.titre)}
                  </td>
                  <td className="py-1 tabular">{l.avant}</td>
                  <td className="py-1 tabular">{l.apres}</td>
                  <td className="py-1">{l.sens || "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      <section className="flex flex-col gap-space-xs">
        <h3 className="font-label-md text-label-md text-on-surface">{t("Cotations proposées")}</h3>
        {detail.proposees.length === 0 ? (
          <p className="text-on-surface-variant">{OUVERTE.has(m.statut) ? t("Les cotations proposées seront créées à la confirmation de la migration.") : t("Aucune cotation proposée.")}</p>
        ) : (
          <form onSubmit={soumettre} key={etat.envoi ?? 0} className="flex flex-col gap-space-sm">
            <input type="hidden" name="migrationId" value={m.id} />
            <ul className="flex flex-col divide-y divide-outline-variant/40">
              {detail.proposees.map((c) => {
                const choisissable = peutCoter && !c.critique && enAttente.includes(c);
                return (
                  <li key={c.id} className="flex items-center gap-space-sm py-1">
                    <input
                      type="checkbox"
                      name="assessmentIds"
                      value={c.id}
                      disabled={!choisissable}
                      aria-label={t("Sélectionner {v1}", { v1: c.reference || c.titre })}
                      className="size-4 accent-primary"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="tabular">{c.reference}</span> {t(c.titre)} <span className="text-on-surface-variant tabular">· {c.couple}</span>
                    </span>
                    {c.critique && <Badge tone="danger">{t("Critique : validation distincte")}</Badge>}
                    {c.enRetard && <Badge tone="warning">{t("En retard")}</Badge>}
                    {c.statut && !enAttente.includes(c) && <Badge tone="neutral">{c.statut === "confirmed" ? t("Confirmée") : c.statut === "withdrawn" ? t("Retirée") : c.statut}</Badge>}
                  </li>
                );
              })}
            </ul>
            {etat.erreur && (
              <p role="alert" className="rounded-lg bg-error-container p-space-sm text-on-error-container">
                {etat.erreur}
              </p>
            )}
            {peutCoter && enAttente.some((c) => !c.critique) && (
              <Button type="submit" icon="done_all" disabled={enCours} className="self-start">
                {enCours ? t("Confirmation…") : t("Confirmer la sélection")}
              </Button>
            )}
          </form>
        )}
      </section>
    </div>
  );
}
