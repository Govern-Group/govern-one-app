"use client";

import { useState, useTransition } from "react";
import { Avatar, Field, Input, Select } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { ControleInterneApi, TestApi } from "@/lib/api/controle-interne-reel";
import { Op } from "@/features/commun/operation-champs";
import { Vide } from "@/features/commun/blocs-module";
import { Operation, PETIT_BOUTON_OPERATION } from "@/features/risques/operation";
import { CARTE_G, Indicateur, initiales, PremiersPas } from "@/features/gouvernance/elements-api";
import { CarteAnneau, FREQUENCES, jourFr, optionsPersonnes } from "./elements-ci";
import * as A from "./actions-controle";
import { useT } from "@/i18n/client";

const PERIODICITES = FREQUENCES.filter((f) => ["monthly", "quarterly", "semiannual", "annual"].includes(f.value));

/** Plan de test d’un contrôle choisi dans la liste (bandeau et premiers pas). */
function DefinirPlan({ donnees }: { donnees: ControleInterneApi }) {
  const actifs = donnees.controles.filter((c) => c.statut !== "inactive" && c.statut !== "deactivated");
  return (
    <Op
      op="test-plan"
      titre="Définir un plan de test"
      icone="event_available"
      principal
      desactive={!actifs.length}
      envoi="Enregistrer le plan"
      action={A.planifierTests}
      etapes={[
        {
          id: "controle",
          label: "Contrôle",
          description: "Le contrôle à tester, ce qui est testé et combien d’éléments par test.",
          champs: [
            {
              nom: "id",
              label: "Contrôle",
              type: "choix",
              requis: true,
              options: [{ value: "", label: "Choisir" }, ...actifs.map((c) => ({ value: c.id, label: `${c.cle ? `${c.cle} · ` : ""}${c.titre}` }))],
            },
            { nom: "population", label: "Population", requis: true, aide: "Ex. : virements de plus de 10 millions XOF du trimestre." },
            { nom: "sampleSize", label: "Taille d’échantillon", type: "nombre", requis: true },
          ],
        },
        {
          id: "calendrier",
          label: "Calendrier",
          description: "Les échéances se génèrent à partir de la première.",
          champs: [
            { nom: "frequency", label: "Fréquence", type: "choix", options: PERIODICITES, defaut: "quarterly", demi: true },
            { nom: "firstDue", label: "Première échéance", type: "date", requis: true, demi: true },
            { nom: "testerId", label: "Testeur", type: "choix", requis: true, options: optionsPersonnes(donnees.personnes) },
          ],
        },
      ]}
    />
  );
}

export function ActionsTests({ donnees }: { donnees: ControleInterneApi }) {
  return <DefinirPlan donnees={donnees} />;
}

type Colonne = { id: string; libelle: string; aide: string; point: string; tests: TestApi[] };

export function TestsApi({ donnees }: { donnees: ControleInterneApi }) {
  const t = useT();
  const { tests, aujourdhui } = donnees;
  if (!tests.length)
    return (
      <PremiersPas
        icone="fact_check"
        titre="Aucun test planifié"
        texte="Définissez le plan de test d’un contrôle : population, taille d’échantillon, fréquence et testeur. Les tests se planifient ensuite selon la fréquence."
        etapes={[
          ["Planifier", "Population, échantillon, testeur."],
          ["Exécuter", "Tirage de l’échantillon et résultat par élément."],
          ["Soumettre", "Conclusion proposée par le testeur."],
          ["Revoir", "Par une autre personne que le testeur."],
        ]}
        action={<DefinirPlan donnees={donnees} />}
      />
    );

  const enRetard = (x: TestApi) => x.enRetard || (!!x.echeance && x.echeance.slice(0, 10) < aujourdhui && !["submitted", "validated"].includes(x.statut));
  const parDate = (a: TestApi, b: TestApi) => a.echeance.localeCompare(b.echeance);
  const valides = tests.filter((x) => x.statut === "validated");
  const mois = aujourdhui.slice(0, 7);
  const colonnes: Colonne[] = [
    { id: "planifies", libelle: "Planifiés", aide: "Échantillon à tirer", point: "bg-outline-variant", tests: tests.filter((x) => !x.statut || x.statut === "planned" || x.statut === "overdue") },
    { id: "en-cours", libelle: "En cours", aide: "Résultats par élément", point: "bg-info", tests: tests.filter((x) => x.statut === "in-progress" || x.statut === "returned") },
    { id: "a-revoir", libelle: "À revoir", aide: "Revue par une autre personne", point: "bg-warning", tests: tests.filter((x) => x.statut === "submitted") },
    { id: "conclus", libelle: "Conclus", aide: "Conclusion figée", point: "bg-success", tests: valides },
  ].map((c) => ({ ...c, tests: [...c.tests].sort(c.id === "conclus" ? (a, b) => parDate(b, a) : parDate) }));

  return (
    <>
      <div className="grid gap-space-md sm:grid-cols-2 xl:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <CarteAnneau pct={(valides.length / tests.length) * 100} titre="Programme réalisé" detail={t("{a} tests validés sur {b}", { a: valides.length, b: tests.length })} />
        <Indicateur icone="event" valeur={tests.filter((x) => x.echeance.startsWith(mois) && x.statut !== "validated").length} libelle="Échéances ce mois-ci" ton="info" />
        <Indicateur icone="schedule" valeur={tests.filter(enRetard).length} libelle="En retard" ton="danger" />
        <Indicateur icone="rate_review" valeur={colonnes[2].tests.length} libelle="En attente de revue" ton="warning" />
      </div>
      <div className="grid items-start gap-space-md md:grid-cols-2 xl:grid-cols-4">
        {colonnes.map((c) => (
          <ColonneTests key={c.id} colonne={c} enRetard={enRetard} />
        ))}
      </div>
    </>
  );
}

function ColonneTests({ colonne, enRetard }: { colonne: Colonne; enRetard: (x: TestApi) => boolean }) {
  const t = useT();
  const [tout, setTout] = useState(false);
  const visibles = tout ? colonne.tests : colonne.tests.slice(0, 5);
  return (
    <section className="flex flex-col gap-space-sm rounded-2xl bg-surface-container p-space-sm">
      <header className="px-space-xs pt-space-xs">
        <div className="flex items-center gap-space-xs">
          <span className={cn("h-2 w-2 rounded-full", colonne.point)} />
          <h2 className="flex-1 text-body-md font-semibold text-ink">{t(colonne.libelle)}</h2>
          <span className="tabular text-body-sm text-on-surface-variant">{colonne.tests.length}</span>
        </div>
        <p className="text-label-sm text-on-surface-variant">{t(colonne.aide)}</p>
      </header>
      {visibles.length ? (
        visibles.map((x) => <CarteTest key={x.id} test={x} retard={enRetard(x)} />)
      ) : (
        <p className="px-space-xs pb-space-sm text-label-sm text-on-surface-variant">{t("Aucun test.")}</p>
      )}
      {colonne.tests.length > 5 && (
        <button type="button" onClick={() => setTout(!tout)} className="rounded-lg py-space-xs text-label-md font-semibold text-primary-container hover:bg-surface-container-high">
          {tout ? t("Réduire") : t("Afficher les {n} autres", { n: colonne.tests.length - 5 })}
        </button>
      )}
    </section>
  );
}

const CONCLUSIONS: Record<string, { libelle: string; classe: string; icone: string }> = {
  effective: { libelle: "Efficace", classe: "bg-success-tint text-success", icone: "verified" },
  "partially-effective": { libelle: "Partiellement efficace", classe: "bg-warning-tint text-warning", icone: "error" },
  ineffective: { libelle: "Inefficace", classe: "bg-danger-tint text-danger", icone: "gpp_bad" },
};

function CarteTest({ test, retard }: { test: TestApi; retard: boolean }) {
  const t = useT();
  const conclusion = CONCLUSIONS[test.conclusion];
  return (
    <article className={cn(CARTE_G, "flex flex-col gap-space-sm p-space-md", retard && "border-danger-line")}>
      <div className="flex items-center gap-space-xs">
        <span className="tabular flex-1 text-label-sm text-on-surface-variant">
          {test.controleCle || test.reference}
          {test.retest && ` · ${t("re-test")}`}
        </span>
        {retard && <span className="rounded-full bg-danger-tint px-2 py-0.5 text-label-sm font-semibold text-danger">{t("En retard")}</span>}
        {test.statut === "returned" && <span className="rounded-full bg-warning-tint px-2 py-0.5 text-label-sm font-semibold text-warning">{t("Renvoyé")}</span>}
      </div>
      <h3 className="text-body-sm font-semibold leading-snug text-ink">{test.controle}</h3>
      {test.echantillon !== null && (
        <p className="tabular text-label-sm text-on-surface-variant">
          {test.population !== null ? t("Échantillon : {n} sur {p}", { n: test.echantillon, p: test.population }) : t("Échantillon : {n} éléments", { n: test.echantillon })}
        </p>
      )}
      {conclusion && (
        <span className={cn("inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-label-sm font-semibold", conclusion.classe)}>
          <span className="material-symbols-outlined text-regular">{conclusion.icone}</span>
          {t(conclusion.libelle)}
        </span>
      )}
      <div className="flex items-center gap-space-xs border-t border-line/60 pt-space-sm">
        <Avatar initiales={initiales(test.testeur)} size="sm" title={test.testeur} />
        <span className="min-w-0 flex-1 truncate text-label-sm text-on-surface-variant">{test.testeur}</span>
        <span className={cn("tabular text-label-sm", retard ? "font-semibold text-danger" : "text-on-surface-variant")}>{jourFr(test.echeance)}</span>
      </div>
      <OperationsTest test={test} />
    </article>
  );
}

function OperationsTest({ test }: { test: TestApi }) {
  const t = useT();
  const [detail, setDetail] = useState<Record<string, unknown> | null>(null);
  const [, lire] = useTransition();
  const caches = { id: test.id };
  const echantillon = Array.isArray(detail?.sample) ? (detail.sample as Record<string, unknown>[]) : Array.isArray(detail?.items) ? (detail.items as Record<string, unknown>[]) : [];
  const taille = echantillon.length || test.echantillon || 0;
  const charger = () => !detail && lire(async () => setDetail((await A.lireTest(test.id)).donnees ?? {}));
  const statut = test.statut || "planned";
  if (statut === "validated") return null;
  return (
    <div className="flex flex-wrap gap-space-xs">
      {(statut === "planned" || statut === "overdue") && (
        <Op
          op="test-demarrer"
          titre="Démarrer le test"
          bouton="Démarrer"
          petit
          description="L’échantillon est tiré au hasard dans la population."
          envoi="Démarrer le test"
          icone="play_arrow"
          action={A.demarrerTest}
          caches={caches}
          champs={[{ nom: "population", label: "Taille de la population", type: "nombre", requis: true }]}
        />
      )}
      {(statut === "in-progress" || statut === "returned") && (
        <>
          <Operation
            titre={t("Résultats de l’échantillon")}
            action={A.saisirResultats}
            caches={{ ...caches, taille: String(taille) }}
            envoi={t("Enregistrer les résultats")}
            iconeEnvoi="checklist"
            toast={t("Test")}
            declencheur={(ouvrir) => (
              <button
                type="button"
                onClick={() => {
                  charger();
                  ouvrir();
                }}
                className={PETIT_BOUTON_OPERATION}
              >
                {t("Résultats")}
              </button>
            )}
          >
            {taille ? (
              Array.from({ length: taille }, (_, i) => {
                const e = echantillon[i] ?? {};
                return (
                  <div key={i} className="grid grid-cols-[1fr_auto] items-end gap-space-sm">
                    <input type="hidden" name={`index-${i}`} value={String(e.index ?? i)} />
                    <input type="hidden" name={`label-${i}`} value={String(e.label ?? `Élément ${i + 1}`)} />
                    <Field label={String(e.label ?? t("Élément {v1}", { v1: i + 1 }))} htmlFor={`rc-${test.id}-${i}`}>
                      <Input id={`rc-${test.id}-${i}`} name={`comment-${i}`} placeholder={t("Commentaire")} />
                    </Field>
                    <Select
                      name={`outcome-${i}`}
                      aria-label={t("Résultat")}
                      defaultValue={String(e.outcome ?? "")}
                      options={[
                        { value: "", label: "–" },
                        { value: "pass", label: t("Conforme") },
                        { value: "fail", label: t("Non conforme") },
                        { value: "na", label: t("Sans objet") },
                      ]}
                    />
                  </div>
                );
              })
            ) : (
              <Vide>{t("Chargement de l’échantillon…")}</Vide>
            )}
          </Operation>
          <Op
            op="test-soumettre"
            titre="Soumettre le test"
            bouton="Soumettre"
            petit
            icone="send"
            envoi="Soumettre le test"
            action={A.soumettreTest}
            caches={caches}
            champs={[
              {
                nom: "conclusion",
                label: "Conclusion proposée",
                type: "cartes",
                requis: true,
                options: [
                  { value: "effective", label: "Efficace", icone: "verified" },
                  { value: "partially-effective", label: "Partiellement efficace", icone: "error" },
                  { value: "ineffective", label: "Inefficace", icone: "gpp_bad" },
                ],
              },
              { nom: "summary", label: "Synthèse", type: "zone", requis: true, motif: true },
              { nom: "evidenceIds", label: "Preuves", aide: "Identifiants des preuves, séparés par des virgules." },
            ]}
          />
        </>
      )}
      {statut === "submitted" && (
        <Op
          op="test-revoir"
          titre="Revue du test"
          bouton="Revoir"
          petit
          icone="fact_check"
          description="La revue est faite par une autre personne que le testeur."
          envoi="Enregistrer la revue"
          action={A.revoirTest}
          caches={caches}
          champs={[
            {
              nom: "outcome",
              label: "Décision",
              type: "cartes",
              requis: true,
              options: [
                { value: "validated", label: "Valider", description: "La conclusion est figée.", icone: "verified" },
                { value: "returned", label: "Renvoyer au testeur", description: "Commentaire de 20 caractères au moins.", icone: "undo" },
              ],
            },
            { nom: "comment", label: "Commentaire", type: "zone" },
          ]}
        />
      )}
    </div>
  );
}
