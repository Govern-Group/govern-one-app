"use client";

import { useState } from "react";
import { Checkbox, Field, Input, Select } from "@/components/ui";
import type { ReglagesIa } from "@/lib/api/organisation-reelle";
import { cn } from "@/lib/cn";
import { Operation } from "@/features/risques/operation";
import { useT } from "@/i18n/client";
import { activerIa, approuverEntrainement, desactiverIa } from "../actions-organisation";
import { Bouton } from "../organisation-api";

const RETENTIONS: Record<string, string> = { none: "Aucune conservation", "0d": "Aucune conservation", "30d": "30 jours", "7d": "7 jours" };
const CARTE = "rounded-xl border border-line bg-surface-container-lowest p-space-xl shadow-hairline";
const TITRE = "flex items-center gap-2 text-headline-sm text-on-surface";

/** Onglet IA : état et activation, traitement des données, fonctions, entraînement et politique d’usage. */
export function VueIa({ ia }: { ia: ReglagesIa }) {
  const t = useT();
  const fournisseurActif = ia.fournisseurs.find((f) => f.cle === ia.fournisseur)?.libelle ?? ia.fournisseur;
  const entrainementLeve = ia.entrainement.startsWith("Levée");
  const engagementEnAttente = ia.entrainement.startsWith("Engagement");

  return (
    <>
      <section aria-labelledby="titre-etat-ia" className="relative overflow-hidden rounded-xl bg-forest-darker p-space-xl text-on-primary">
        <div aria-hidden className="pointer-events-none absolute -top-28 -right-16 h-72 w-96 rounded-full bg-primary-container/60 blur-3xl" />
        <div className="relative flex flex-col gap-space-lg md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-space-md">
            <span
              className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-xl", ia.active ? "bg-secondary-fixed text-on-secondary-fixed" : "bg-on-primary/10 text-primary-fixed-dim")}
            >
              <span className="material-symbols-outlined text-icon-xl">smart_toy</span>
            </span>
            <div>
              <p className="text-mini font-bold tracking-wider text-primary-fixed-dim uppercase">{t("Govern AI pour votre organisation")}</p>
              <h2 id="titre-etat-ia" className="mt-1 text-headline-lg tracking-tight">
                {ia.active ? t("IA activée") : t("IA désactivée")}
              </h2>
              <p className="mt-1 max-w-2xl text-body-sm text-primary-fixed-dim">
                {ia.active
                  ? t("Les fonctions choisies sont proposées dans les écrans. Les données ne partent que vers le fournisseur et la région indiqués ci-dessous.")
                  : t(
                      "Aucune donnée n’est transmise à un fournisseur d’IA. L’activation exige un fournisseur approuvé par Govern One, l’acceptation de la politique d’usage et une authentification forte récente.",
                    )}
              </p>
            </div>
          </div>
          <div className="shrink-0 [&_button]:border-on-primary/20 [&_button]:bg-secondary-fixed [&_button]:text-on-secondary-fixed">{ia.active ? <Desactiver /> : <Activer ia={ia} />}</div>
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-space-xl 2xl:grid-cols-2">
        <section aria-labelledby="titre-donnees-ia" className={CARTE}>
          <h2 id="titre-donnees-ia" className={TITRE}>
            <span className="material-symbols-outlined text-primary-container">dns</span>
            {t("Traitement des données")}
          </h2>
          <p className="mt-1 text-body-sm text-on-surface-variant">{t("Où et combien de temps vos données sont traitées quand l’IA est sollicitée.")}</p>
          <dl className="mt-space-md grid grid-cols-1 gap-space-sm sm:grid-cols-3">
            {[
              { cle: "Fournisseur", valeur: ia.active ? fournisseurActif : "–", icone: "cloud" },
              { cle: "Région", valeur: ia.active ? ia.region || "–" : "–", icone: "public" },
              { cle: "Rétention", valeur: ia.active ? (RETENTIONS[ia.retention] ?? (ia.retention || "–")) : "–", icone: "timer" },
            ].map((l) => (
              <div key={l.cle} className="rounded-lg bg-surface-container-low p-space-sm">
                <dt className="flex items-center gap-1 text-mini text-on-surface-variant">
                  <span className="material-symbols-outlined text-icon-xs">{l.icone}</span>
                  {t(l.cle)}
                </dt>
                <dd className="mt-0.5 text-body-sm font-semibold text-on-surface">{t(l.valeur)}</dd>
              </div>
            ))}
          </dl>
          {!ia.active && <p className="mt-space-sm text-caption text-on-surface-variant">{t("Ces réglages sont choisis à l’activation.")}</p>}
          {ia.fournisseurs.length > 0 && (
            <div className="mt-space-md">
              <p className="text-mini font-bold tracking-wider text-on-surface-variant uppercase">{t("Fournisseurs approuvés par Govern One")}</p>
              <ul className="mt-space-xs flex flex-col gap-1">
                {ia.fournisseurs.map((f) => (
                  <li key={f.cle} className="flex flex-wrap items-center justify-between gap-space-sm rounded-lg border border-line px-space-sm py-1.5 text-body-sm">
                    <span className="font-semibold text-on-surface">{f.libelle}</span>
                    <span className="text-caption text-on-surface-variant">{f.regions.join(" · ") || "–"}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section aria-labelledby="titre-entrainement-ia" className={CARTE}>
          <h2 id="titre-entrainement-ia" className={TITRE}>
            <span className="material-symbols-outlined text-primary-container">model_training</span>
            {t("Entraînement des modèles")}
          </h2>
          <p className="mt-1 text-body-sm text-on-surface-variant">{t("Par défaut, vos données ne servent jamais à entraîner un modèle.")}</p>
          <div
            className={cn(
              "mt-space-md flex items-start gap-space-sm rounded-lg p-space-md text-body-sm",
              entrainementLeve ? "bg-warning-tint" : engagementEnAttente ? "bg-surface-container-low" : "bg-forest-tint",
            )}
          >
            <span className={cn("material-symbols-outlined", entrainementLeve ? "text-warning" : "text-primary-container")}>
              {entrainementLeve ? "lock_open" : engagementEnAttente ? "hourglass_top" : "lock"}
            </span>
            <p className="font-semibold text-on-surface">{t(ia.entrainement)}</p>
          </div>
          <p className="mt-space-sm text-caption text-on-surface-variant">
            {t("Lever l’interdiction demande deux approbations : celle de votre organisation, sur un engagement contractuel référencé, puis celle de Govern One.")}
          </p>
          {!entrainementLeve && (
            <div className="mt-space-md">
              <Operation
                declencheur={(o) => <Bouton icone="model_training" libelle="Approuver un engagement" ouvrir={o} />}
                titre={t("Approuver un engagement de levée de l’interdiction d’entraînement")}
                description={t("Votre approbation ne suffit pas : la levée exige aussi celle de Govern One.")}
                action={approuverEntrainement}
                caches={{}}
                envoi={t("Approuver")}
                iconeEnvoi="verified"
                toast={t("Intelligence artificielle")}
              >
                <Field label={t("Référence de l’engagement")} required htmlFor="ia-ref">
                  <Input id="ia-ref" name="reference" required className="w-full" />
                </Field>
                <Field label={t("Version")} required htmlFor="ia-version">
                  <Input id="ia-version" name="version" required className="w-full" />
                </Field>
              </Operation>
            </div>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 items-start gap-space-xl 2xl:grid-cols-2">
        <section aria-labelledby="titre-fonctions-ia" className={CARTE}>
          <h2 id="titre-fonctions-ia" className={TITRE}>
            <span className="material-symbols-outlined text-primary-container">auto_awesome</span>
            {t("Fonctions d’IA")}
          </h2>
          <p className="mt-1 text-body-sm text-on-surface-variant">{t("Les propositions de l’IA restent des brouillons : une personne les relit et les valide toujours.")}</p>
          {ia.fonctionsDisponibles.length === 0 && ia.fonctions.length === 0 ? (
            <p className="mt-space-md text-body-sm text-on-surface-variant">{t("Aucune fonction d’IA n’est encore proposée par la plateforme.")}</p>
          ) : (
            <ul className="mt-space-md grid grid-cols-1 gap-space-sm sm:grid-cols-2 xl:grid-cols-3">
              {[...new Set([...ia.fonctions, ...ia.fonctionsDisponibles])].map((f) => {
                const active = ia.active && ia.fonctions.includes(f);
                return (
                  <li
                    key={f}
                    className={cn(
                      "flex items-center gap-space-sm rounded-lg border px-space-md py-space-sm text-body-sm",
                      active ? "border-primary-container/40 bg-forest-tint" : "border-dashed border-outline-variant",
                    )}
                  >
                    <span className={cn("material-symbols-outlined text-icon-md", active ? "text-primary-container" : "text-on-surface-variant")}>
                      {active ? "check_circle" : "radio_button_unchecked"}
                    </span>
                    <span className={cn("flex-1 font-semibold", active ? "text-on-surface" : "text-on-surface-variant")}>{t(f)}</span>
                    <span className="text-mini text-on-surface-variant">{active ? t("Active") : t("Inactive")}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="titre-politique-ia" className={CARTE}>
          <div className="flex flex-wrap items-start justify-between gap-space-sm">
            <h2 id="titre-politique-ia" className={TITRE}>
              <span className="material-symbols-outlined text-primary-container">policy</span>
              {t("Politique d’usage des données par l’IA")}
            </h2>
            {ia.politique && (
              <span className="rounded-lg border border-line px-2.5 py-1 text-caption font-semibold text-on-surface-variant">
                {t("Version {version}", { version: ia.politique.version })}
                {ia.politique.publieeLe && ` · ${ia.politique.publieeLe}`}
              </span>
            )}
          </div>
          <p className="mt-1 text-body-sm text-on-surface-variant">{t("Publiée par Govern One. Elle doit être acceptée, dans sa version en vigueur, pour activer l’IA.")}</p>
          {ia.politique?.texte ? (
            <div className="mt-space-md max-h-80 overflow-y-auto rounded-lg bg-surface-container-low p-space-md text-body-sm whitespace-pre-line text-on-surface">{t(ia.politique.texte)}</div>
          ) : (
            <p className="mt-space-md text-body-sm text-on-surface-variant">{t("Aucune politique publiée pour le moment.")}</p>
          )}
        </section>
      </div>
    </>
  );
}

function Desactiver() {
  const t = useT();
  return (
    <Operation
      declencheur={(o) => <Bouton icone="block" libelle="Désactiver l’IA" ouvrir={o} />}
      titre={t("Désactiver l’IA")}
      description={t("Plus aucune donnée n’est transmise au fournisseur ; les fonctions d’IA disparaissent des écrans.")}
      action={desactiverIa}
      caches={{}}
      envoi={t("Désactiver")}
      iconeEnvoi="block"
      toast={t("Intelligence artificielle")}
    />
  );
}

function Activer({ ia }: { ia: ReglagesIa }) {
  const t = useT();
  const [fournisseur, setFournisseur] = useState(ia.fournisseur || ia.fournisseurs[0]?.cle || "");
  const regions = ia.fournisseurs.find((f) => f.cle === fournisseur)?.regions ?? [];
  return (
    <Operation
      declencheur={(o) => <Bouton icone="bolt" libelle="Activer l’IA" ouvrir={o} />}
      titre={t("Activer l’IA")}
      description={t("Fournisseur approuvé par Govern One, région de traitement et rétention ; une authentification forte récente est requise.")}
      action={activerIa}
      caches={{ acceptPolicyVersion: String(ia.politique?.version ?? "") }}
      envoi={t("Activer")}
      iconeEnvoi="bolt"
      toast={t("Intelligence artificielle")}
    >
      <Field label={t("Fournisseur")} required htmlFor="ia-fournisseur">
        {ia.fournisseurs.length ? (
          <Select
            id="ia-fournisseur"
            name="providerKey"
            value={fournisseur}
            onChange={(e) => setFournisseur(e.target.value)}
            options={ia.fournisseurs.map((f) => ({ value: f.cle, label: f.libelle }))}
            className="w-full"
          />
        ) : (
          <Input id="ia-fournisseur" name="providerKey" required className="w-full" />
        )}
      </Field>
      <Field label={t("Région")} required htmlFor="ia-region">
        {regions.length ? <Select id="ia-region" name="region" options={regions} className="w-full" /> : <Input id="ia-region" name="region" required className="w-full" />}
      </Field>
      <Field label={t("Rétention")} required htmlFor="ia-retention">
        <Select id="ia-retention" name="retention" options={ia.retentions.map((r) => ({ value: r, label: RETENTIONS[r] ?? r }))} className="w-full" />
      </Field>
      {ia.fonctionsDisponibles.length > 0 && (
        <fieldset className="flex flex-col gap-1">
          <legend className="mb-1 font-label-md text-label-md text-on-surface">{t("Fonctions")}</legend>
          {ia.fonctionsDisponibles.map((f) => (
            <Checkbox key={f} name="functions" value={f} label={f} defaultChecked />
          ))}
        </fieldset>
      )}
      <Checkbox name="accepte" label={t("J’accepte la politique d’usage des données par l’IA{v1}.", { v1: ia.politique ? ` (version ${ia.politique.version})` : "" })} required />
    </Operation>
  );
}
