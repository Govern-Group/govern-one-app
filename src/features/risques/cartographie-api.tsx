"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Button, Drawer, Field, Select } from "@/components/ui";
import { lireRisquesCase, optionsTraitementDepassement, traiterDepassement, type Compartiment, type OptionsTraitement, type RisquesCase } from "./actions-cartographie";
import { Operation, PETIT_BOUTON_OPERATION } from "./operation";
import { useT } from "@/i18n/client";

/** Liste paginée des risques d’un compteur ou d’une case (même périmètre que la carte). */
export function ListeRisquesCase({ donnees, enCours, onPage }: { donnees: RisquesCase | null; enCours: boolean; onPage: (page: number) => void }) {
  const t = useT();
  if (!donnees) return <div aria-busy="true" className="h-32 animate-pulse rounded-xl bg-surface-container" />;
  if (donnees.erreur)
    return (
      <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
        {donnees.erreur}
      </p>
    );
  return (
    <div className={enCours ? "opacity-60" : undefined}>
      {donnees.risques.length === 0 ? (
        <p className="rounded-lg bg-surface-container-low p-space-md text-body-sm text-on-surface-variant">{t("Aucun risque.")}</p>
      ) : (
        <ul className="flex flex-col gap-1">
          {donnees.risques.map((r) => (
            <li key={r.id}>
              <Link href={`/risques/${r.id}`} className="flex flex-col gap-0.5 rounded-lg bg-surface-container-low p-space-sm transition-colors hover:bg-surface-container">
                <span className="flex items-center justify-between gap-2">
                  <span className="font-mono text-label-sm font-semibold text-on-surface">{r.reference}</span>
                  <span className="text-mini text-on-surface-variant">{r.statut}</span>
                </span>
                <span className="text-body-sm text-on-surface">{t(r.titre)}</span>
                <span className="text-mini text-on-surface-variant">{t("Inhérent {inherent} • Résiduel {residuel}", { inherent: r.inherent, residuel: r.residuel })}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {donnees.pages > 1 && (
        <div className="mt-space-sm flex items-center justify-end gap-space-sm text-caption">
          <Button type="button" size="sm" variant="ghost" disabled={donnees.page <= 1 || enCours} onClick={() => onPage(donnees.page - 1)}>
            {t("Précédents")}
          </Button>
          <span className="tabular">
            {donnees.page} / {donnees.pages}
          </span>
          <Button type="button" size="sm" variant="ghost" disabled={donnees.page >= donnees.pages || enCours} onClick={() => onPage(donnees.page + 1)}>
            {t("Suivants")}
          </Button>
        </div>
      )}
    </div>
  );
}

/** « Voir » sous un compteur de la carte (non évalués, à migrer, brouillons). */
export function VoirCompteur({ bucket, titre, nombre }: { bucket: Extract<Compartiment, "unassessed" | "to-migrate" | "drafts">; titre: string; nombre: number }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const [donnees, setDonnees] = useState<RisquesCase | null>(null);
  const [enCours, charger] = useTransition();
  const lire = (page = 1) => charger(async () => setDonnees(await lireRisquesCase(bucket, { page })));
  if (!nombre) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOuvert(true);
          lire();
        }}
        className="mt-1 font-caption text-caption font-semibold text-primary-container hover:underline"
      >
        {t("Voir la liste")}
      </button>
      <Drawer open={ouvert} onClose={() => setOuvert(false)} title={titre} description={t("{nombre} risque(s) sur votre périmètre.", { nombre })}>
        <ListeRisquesCase donnees={donnees} enCours={enCours} onPage={lire} />
      </Drawer>
    </>
  );
}

/** Traiter un dépassement ouvert par un plan Actif ou une acceptation Approuvée du risque. */
export function TraiterDepassement({ riskId, breachId }: { riskId: string; breachId: string }) {
  const t = useT();
  const [options, setOptions] = useState<OptionsTraitement | null>(null);
  const [, charger] = useTransition();
  const choix = [
    ...(options?.plans ?? []).map((p) => ({ value: `plan:${p.id}`, label: t("Plan : {libelle}", { libelle: p.libelle }) })),
    ...(options?.acceptations ?? []).map((a) => ({ value: `acceptance:${a.id}`, label: a.libelle })),
  ];
  return (
    <Operation
      declencheur={(ouvrir) => (
        <button
          type="button"
          className={PETIT_BOUTON_OPERATION}
          onClick={() => {
            ouvrir();
            if (!options) charger(async () => setOptions(await optionsTraitementDepassement(riskId)));
          }}
        >
          <span className="material-symbols-outlined text-icon-sm">link</span>
          Traiter
        </button>
      )}
      titre={t("Traiter le dépassement")}
      description={t("Par un plan de traitement Actif ou une acceptation du risque Approuvée.")}
      action={traiterDepassement}
      caches={{ riskId, breachId }}
      envoi={t("Rattacher")}
      iconeEnvoi="link"
      toast={t("Dépassement traité")}
    >
      {!options ? (
        <div aria-busy="true" className="h-10 animate-pulse rounded-lg bg-surface-container" />
      ) : options.erreur ? (
        <p role="alert" className="text-body-sm text-error">
          {options.erreur}
        </p>
      ) : choix.length ? (
        <Field label={t("Traitement")} required htmlFor={`trait-${breachId}`}>
          <Select id={`trait-${breachId}`} name="traitement" defaultValue={choix[0].value} options={choix} className="w-full" />
        </Field>
      ) : (
        <p className="text-body-sm text-on-surface-variant">
          {t("Ce risque n’a ni plan Actif ni acceptation Approuvée.")}{" "}
          <Link href={`/risques/${riskId}`} className="font-semibold text-primary-container hover:underline">
            {t("Ouvrir la fiche du risque")}
          </Link>
        </p>
      )}
    </Operation>
  );
}
