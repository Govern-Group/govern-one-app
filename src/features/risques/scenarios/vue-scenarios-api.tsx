"use client";

import { useEffect, useState, useTransition } from "react";
import { type Brut, id as idDe, liste, nombre, objet, premier, texte } from "@/lib/api/brut";
import type { ScenariosApi } from "@/lib/api/analyse-reelle";
import { cn } from "@/lib/cn";
import { Statut, Vide } from "@/features/commun/blocs-module";
import { Calcul } from "@/features/commun/calcul";
import { type ChampOp, Op, optionsPersonnes } from "@/features/commun/operation-champs";
import { calculScenario, lireScenario, operationScenario as action } from "./actions-scenarios";
import { useT } from "@/i18n/client";

const DIMENSIONS = [
  { value: "probability", label: "Probabilité" },
  { value: "financial", label: "Financier" },
  { value: "regulatory", label: "Réglementaire" },
  { value: "reputation", label: "Réputation" },
  { value: "operational", label: "Opérationnel" },
];

const CARTE = "rounded-2xl border border-line bg-surface-container-lowest p-space-lg";

const champsScenario = (s: Brut, donnees: ScenariosApi): ChampOp[] => [
  { nom: "title", label: "Intitulé", requis: true, defaut: texte(s.title) },
  { nom: "entityId", label: "Entité", type: "choix", options: donnees.entites.map((e) => ({ value: e.id, label: e.nom })), defaut: texte(s.entityId) || donnees.entiteId },
  { nom: "event", label: "Événement redouté", type: "zone", defaut: texte(s.event) },
  { nom: "causes", label: "Causes", type: "zone", defaut: texte(s.causes) },
  { nom: "consequences", label: "Conséquences", type: "zone", defaut: texte(s.consequences) },
  { nom: "assumptions", label: "Hypothèses", type: "zone", defaut: texte(s.assumptions) },
  { nom: "horizonMonths", label: "Horizon (mois)", type: "nombre", defaut: texte(s.horizonMonths) || "12" },
  { nom: "ownerId", label: "Propriétaire", type: "choix", options: optionsPersonnes(donnees.personnes), defaut: texte(s.ownerId) },
  { nom: "riskIds", label: "Risques liés", aide: "Identifiants séparés par des virgules (un risque lié est requis pour valider).", defaut: Array.isArray(s.riskIds) ? s.riskIds.join(", ") : "" },
  { nom: "controlIds", label: "Contrôles liés", aide: "Identifiants séparés par des virgules.", defaut: Array.isArray(s.controlIds) ? s.controlIds.join(", ") : "" },
];

/** Boutons de création : scénario vierge ou trame proposée par Govern AI. */
function BoutonsCreation({ donnees }: { donnees: ScenariosApi }) {
  const t = useT();
  return (
    <>
      <Op
        op="trame-ia"
        titre={t("Trame proposée par Govern AI")}
        bouton={t("Trame Govern AI")}
        icone="auto_awesome"
        description={t("Govern AI propose une trame sans aucun chiffre : les estimations restent humaines.")}
        action={action}
        champs={[
          { nom: "entityId", label: t("Entité"), type: "choix", options: donnees.entites.map((e) => ({ value: e.id, label: e.nom })), defaut: donnees.entiteId, requis: true },
          { nom: "riskIds", label: t("Risques"), requis: true, aide: t("Identifiants séparés par des virgules.") },
          { nom: "ownerId", label: t("Propriétaire"), type: "choix", options: optionsPersonnes(donnees.personnes), requis: true },
        ]}
      />
      <Op op="creer" titre={t("Créer un scénario")} bouton={t("Nouveau scénario")} icone="add" action={action} champs={champsScenario({}, donnees)} />
    </>
  );
}

const ETAPES_VIDES = [
  ["Rédiger le récit", "Événement redouté, causes, conséquences et hypothèses, rattachés à un risque du registre."],
  ["Estimer", "Une fourchette basse, probable et haute pour chaque dimension d’impact, avec sa source."],
  ["Simuler", "Les variables de perte alimentent une simulation de Monte-Carlo."],
  ["Valider", "Une autre personne que l’auteur valide : le scénario est figé."],
];

/** Fonction « scénarios » désactivée pour l’organisation : explication à la place d’une erreur. */
export function ScenariosDesactives() {
  const t = useT();
  return (
    <section className={cn(CARTE, "flex flex-col items-center gap-space-xs py-space-2xl text-center")}>
      <span aria-hidden className="material-symbols-outlined text-icon-xl text-outline">
        lock
      </span>
      <h2 className="text-headline-sm font-semibold text-ink">{t("Les scénarios ne sont pas activés pour votre organisation")}</h2>
      <p className="max-w-xl text-body-sm text-on-surface-variant">
        {t(
          "Les scénarios servent à chiffrer un événement redouté : fourchettes d’impact, simulation de Monte-Carlo et tests de résistance. La fonction s’active pour l’organisation sur demande à l’équipe Govern One.",
        )}
      </p>
    </section>
  );
}

export function ScenariosRisqueApi({ donnees }: { donnees: ScenariosApi }) {
  const t = useT();
  const { scenarios } = donnees;
  const [choisi, setChoisi] = useState<string | null>(scenarios[0] ? idDe(scenarios[0]) : null);
  const [detail, setDetail] = useState<{ id: string; donnees?: Brut; erreur?: string } | null>(null);
  const [chargement, demarrer] = useTransition();

  const charger = (cle: string) =>
    demarrer(async () => {
      const r = await lireScenario(cle);
      setDetail({ id: cle, donnees: r.donnees ? objet(r.donnees) : undefined, erreur: r.erreur });
    });
  const choisir = (cle: string) => {
    setChoisi(cle);
    charger(cle);
  };
  // Premier affichage : lit le scénario sélectionné par défaut.
  const premierId = scenarios[0] ? idDe(scenarios[0]) : null;
  useEffect(() => {
    if (!premierId) return;
    let actif = true;
    lireScenario(premierId).then((r) => {
      if (actif) setDetail({ id: premierId, donnees: r.donnees ? objet(r.donnees) : undefined, erreur: r.erreur });
    });
    return () => {
      actif = false;
    };
  }, [premierId]);

  if (!scenarios.length) {
    return (
      <section className={CARTE}>
        <h2 className="text-headline-sm font-semibold text-ink">{t("Chiffrer un premier scénario")}</h2>
        <p className="mt-1 text-body-sm text-on-surface-variant">{t("Un scénario décrit un événement redouté plausible et estime ce qu’il coûterait. Il se construit en quatre étapes.")}</p>
        <ol className="mt-space-md grid grid-cols-1 gap-space-sm md:grid-cols-4">
          {ETAPES_VIDES.map(([titre, texteEtape], k) => (
            <li key={titre} className="rounded-xl bg-surface-container-low p-space-md">
              <span className="flex items-center gap-space-xs text-body-sm font-semibold text-ink">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-forest-tint text-caption font-bold text-forest-darker">{k + 1}</span>
                {t(titre)}
              </span>
              <p className="mt-space-xs text-caption text-on-surface-variant">{t(texteEtape)}</p>
            </li>
          ))}
        </ol>
        <div className="mt-space-md flex flex-wrap gap-space-sm">
          <BoutonsCreation donnees={donnees} />
        </div>
        <p className="mt-space-xs text-caption text-outline">{t("Govern AI propose la structure du récit, jamais les chiffres : les estimations restent humaines.")}</p>
      </section>
    );
  }

  const ligne = scenarios.find((s) => idDe(s) === choisi) ?? scenarios[0];
  return (
    <div className="grid grid-cols-1 items-start gap-space-lg xl:grid-cols-[24rem_minmax(0,1fr)]">
      <section className="overflow-hidden rounded-2xl border border-line bg-surface-container-lowest">
        <div className="flex flex-wrap items-center justify-between gap-space-sm border-b border-surface-container px-space-md py-space-sm">
          <h2 className="text-body-md font-semibold text-ink">{t("{n} scénario(s)", { n: scenarios.length })}</h2>
          <div className="flex flex-wrap gap-space-xs">
            <BoutonsCreation donnees={donnees} />
          </div>
        </div>
        <ul>
          {scenarios.map((s) => {
            const cle = idDe(s);
            const actif = cle === idDe(ligne);
            const risques = Array.isArray(s.riskIds) ? s.riskIds.length : 0;
            return (
              <li key={cle} className="border-b border-surface-container last:border-b-0">
                <button
                  type="button"
                  aria-current={actif}
                  onClick={() => choisir(cle)}
                  className={cn(
                    "w-full border-l-[3px] px-space-md py-space-sm text-left transition-colors",
                    actif ? "border-l-primary-container bg-forest-tint" : "border-l-transparent hover:bg-surface-container-low",
                  )}
                >
                  <span className="flex items-center gap-space-xs">
                    <span className="font-mono text-caption text-outline">{texte(premier(s, "reference", "code")) || cle.slice(-6)}</span>
                    <Statut v={texte(s.status)} />
                    <span className="flex-1" />
                    <span className="text-caption text-outline tabular">v{texte(s.version) || "1"}</span>
                  </span>
                  <span className="mt-0.5 block text-body-sm font-semibold text-ink">{texte(s.title)}</span>
                  <span className="block text-caption text-on-surface-variant">
                    {t("{n} risque(s) lié(s)", { n: risques })}
                    {texte(s.horizonMonths) && ` · ${t("horizon {n} mois", { n: texte(s.horizonMonths) })}`}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {scenarios.length > 1 && (
          <div className="border-t border-surface-container px-space-md py-space-sm">
            <Calcul
              libelle={t("Comparer")}
              champ={t("Identifiants (2 à 4, séparés par des virgules)")}
              defaut={scenarios.slice(0, 4).map(idDe).join(", ")}
              lancer={(v) => calculScenario("comparer", "", v)}
            />
          </div>
        )}
      </section>

      <div className="flex flex-col gap-space-lg">
        {(chargement || !detail) && detail?.id !== idDe(ligne) && <div aria-busy="true" className="h-64 animate-pulse rounded-2xl bg-surface-container" />}
        {detail?.erreur && <Vide>{detail.erreur}</Vide>}
        {detail?.donnees && detail.id === idDe(ligne) && <DetailScenario id={detail.id} ligne={ligne} d={detail.donnees} donnees={donnees} />}
      </div>
    </div>
  );
}

/** Estimation d’une dimension, quelle que soit la forme renvoyée (objet par dimension ou liste). */
function estimation(s: Brut, q: Brut, dim: string): { bas: number; probable: number; haut: number } | null {
  const source = s.estimates ?? q.estimates;
  const brut = Array.isArray(source) ? liste(source).find((e) => texte(e.dimension) === dim) : objet(objet(source)[dim]);
  if (!brut) return null;
  const bas = nombre(premier(brut, "low", "min"));
  const probable = nombre(premier(brut, "probable", "mode", "likely"));
  const haut = nombre(premier(brut, "high", "max"));
  return bas !== null && probable !== null && haut !== null ? { bas, probable, haut } : null;
}

function DetailScenario({ id, ligne, d, donnees }: { id: string; ligne: Brut; d: Brut; donnees: ScenariosApi }) {
  const t = useT();
  const s = { ...ligne, ...objet(d.detail) };
  const q = objet(d.quantification);
  const statut = texte(s.status);
  const brouillon = statut === "draft" || !statut;
  const valide = statut === "validated" || statut === "approved" || statut === "active";
  const caches = { id };
  const estimations = DIMENSIONS.map((dim) => ({ ...dim, e: estimation(s, q, dim.value) }));
  const nbEstimees = estimations.filter((x) => x.e).length;
  const variables = liste(premier(s, "lossVariables", "variables")).length;
  const proprietaire = donnees.personnes.find((p) => p.id === texte(s.ownerId))?.nom;
  const recit = [
    [t("Événement redouté"), s.event],
    [t("Causes"), s.causes],
    [t("Conséquences"), s.consequences],
  ] as const;
  const etapes = [
    { libelle: t("Rédiger"), detail: texte(s.event) ? t("Récit rédigé") : t("Récit à compléter"), fait: !!texte(s.event) },
    { libelle: t("Estimer"), detail: t("{n} dimension(s) sur {total}", { n: nbEstimees, total: DIMENSIONS.length }), fait: nbEstimees === DIMENSIONS.length || valide },
    { libelle: t("Simuler"), detail: variables ? t("{n} variable(s) de perte", { n: variables }) : t("Variables de perte à saisir"), fait: variables > 0 || valide },
    { libelle: t("Valider"), detail: valide ? t("Scénario figé") : t("Par une autre personne que l’auteur"), fait: valide },
  ];
  const courante = etapes.findIndex((e) => !e.fait);

  return (
    <>
      <section className={CARTE}>
        <div className="flex flex-col gap-space-md lg:flex-row lg:items-start">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-space-xs text-caption text-on-surface-variant">
              <Statut v={statut} />
              <span className="tabular">
                {t("version {v}", { v: texte(s.version) || "1" })}
                {texte(s.horizonMonths) && ` · ${t("horizon {n} mois", { n: texte(s.horizonMonths) })}`}
                {proprietaire && ` · ${proprietaire}`}
              </span>
            </div>
            <h2 className="mt-1 text-headline-sm font-semibold text-ink">{texte(s.title)}</h2>
            {(texte(premier(q, "level", "niveau")) || texte(premier(q, "score", "S"))) && (
              <p className="mt-0.5 text-body-sm text-on-surface-variant tabular">
                {texte(premier(q, "level", "niveau")) && t("Niveau {texte}", { texte: texte(premier(q, "level", "niveau")) })}
                {texte(premier(q, "score", "S")) && ` · S = ${texte(premier(q, "score", "S"))}`}
                {texte(premier(q, "index", "I")) && ` · I = ${texte(premier(q, "index", "I"))}`}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-space-xs">
            {brouillon && (
              <>
                <Op op="modifier" titre={t("Modifier le brouillon")} bouton={t("Modifier")} icone="edit" action={action} caches={caches} champs={champsScenario(s, donnees)} />
                <Op
                  op="estimer"
                  titre={t("Estimer une dimension")}
                  bouton={t("Estimer")}
                  icone="calculate"
                  action={action}
                  caches={caches}
                  champs={[
                    { nom: "dimension", label: t("Dimension"), type: "choix", options: DIMENSIONS },
                    { nom: "low", label: t("Bas"), type: "nombre" },
                    { nom: "probable", label: t("Probable"), type: "nombre" },
                    { nom: "high", label: t("Haut"), type: "nombre" },
                    { nom: "source", label: t("Source de l’estimation"), type: "zone", requis: true },
                  ]}
                />
                <Op
                  op="variables-perte"
                  titre={t("Variables de perte (Monte-Carlo)")}
                  bouton={t("Variables de perte")}
                  icone="functions"
                  action={action}
                  caches={caches}
                  champs={[{ nom: "variables", label: t("Variables"), type: "zone", requis: true, aide: t("Une par ligne, 1 à 50, dans une seule devise.") }]}
                />
                <Op
                  op="valider"
                  titre={t("Valider le scénario")}
                  bouton={t("Valider")}
                  icone="verified"
                  description={t("Par une personne distincte de l’auteur ; le scénario est figé.")}
                  action={action}
                  caches={caches}
                  envoi={t("Valider")}
                />
              </>
            )}
            {!brouillon && statut !== "archived" && (
              <Op op="nouvelle-version" titre={t("Nouvelle version")} bouton={t("Nouvelle version")} icone="add" action={action} caches={caches} envoi={t("Ouvrir")} />
            )}
            {statut !== "archived" && (
              <Op
                op="archiver"
                titre={t("Archiver le scénario")}
                bouton={t("Archiver")}
                icone="archive"
                action={action}
                caches={caches}
                champs={[{ nom: "reason", label: t("Motif"), type: "zone", motif: true, requis: true }]}
              />
            )}
          </div>
        </div>
        <ol className="mt-space-md grid grid-cols-2 gap-space-sm md:grid-cols-4">
          {etapes.map((e, k) => {
            const cours = k === courante;
            return (
              <li key={e.libelle}>
                <span aria-hidden className={cn("block h-1.5 rounded-full", e.fait ? "bg-primary-container" : cours ? "bg-secondary" : "bg-surface-container-high")} />
                <span className="mt-space-xs flex items-center gap-1 text-body-sm font-semibold text-ink">
                  <span aria-hidden className={cn("material-symbols-outlined text-icon-sm", e.fait ? "text-primary-container" : cours ? "text-secondary" : "text-outline-variant")}>
                    {e.fait ? "check_circle" : cours ? "radio_button_checked" : "radio_button_unchecked"}
                  </span>
                  {e.libelle}
                </span>
                <span className="block pl-5 text-caption text-on-surface-variant">{e.detail}</span>
              </li>
            );
          })}
        </ol>
      </section>

      <section className={CARTE}>
        <h2 className="text-body-lg font-semibold text-ink">{t("Le récit")}</h2>
        <dl className="mt-space-sm grid grid-cols-1 overflow-hidden rounded-xl border border-surface-container md:grid-cols-3">
          {recit.map(([l, v]) => (
            <div key={l} className="border-b border-surface-container p-space-md md:border-r md:border-b-0 md:last:border-r-0">
              <dt className="text-caption font-semibold text-on-surface-variant">{l}</dt>
              <dd className="mt-1 text-body-sm whitespace-pre-wrap text-ink">{texte(v) || "—"}</dd>
            </div>
          ))}
        </dl>
        {texte(s.assumptions) && (
          <p className="mt-space-sm text-body-sm text-on-surface-variant">
            <span className="font-semibold text-ink">{t("Hypothèses :")}</span> {texte(s.assumptions)}
          </p>
        )}
      </section>

      <div className="grid grid-cols-1 gap-space-lg 2xl:grid-cols-2">
        <section className={CARTE}>
          <div className="flex items-baseline justify-between gap-space-sm">
            <h2 className="text-body-lg font-semibold text-ink">{t("Estimations par dimension")}</h2>
            <span className="text-caption text-on-surface-variant">{t("bas · probable · haut")}</span>
          </div>
          <ul className="mt-space-sm flex flex-col gap-space-sm">
            {estimations.map(({ value, label, e }) => {
              const echelle = e ? Math.max(e.haut * 1.15, 1) : 1;
              return (
                <li key={value} className="grid grid-cols-[7rem_minmax(0,1fr)_9rem] items-center gap-space-sm text-body-sm">
                  <span>{t(label)}</span>
                  {e ? (
                    <span className="relative block h-4" aria-hidden>
                      <span className="absolute inset-x-0 top-[7px] h-0.5 bg-surface-container" />
                      <span className="absolute top-1 h-2 rounded-full bg-secondary/40" style={{ left: `${(e.bas / echelle) * 100}%`, width: `${((e.haut - e.bas) / echelle) * 100}%` }} />
                      <span className="absolute top-0 h-4 w-[3px] rounded-full bg-primary-container" style={{ left: `${(e.probable / echelle) * 100}%` }} />
                    </span>
                  ) : (
                    <span className="text-caption text-warning">{t("Pas encore estimée")}</span>
                  )}
                  <span className="text-right text-caption text-on-surface-variant tabular">{e ? `${e.bas} · ${e.probable} · ${e.haut}` : "—"}</span>
                </li>
              );
            })}
          </ul>
          <p className="mt-space-sm text-caption text-outline">{t("Chaque estimation cite sa source (historique, avis d’expert, référentiel).")}</p>
        </section>
        <section className={CARTE}>
          <h2 className="text-body-lg font-semibold text-ink">{t("Simulation et analyses")}</h2>
          <p className="mt-0.5 text-caption text-on-surface-variant">{t("Calculs lancés à la demande sur la dernière version du scénario.")}</p>
          <div className="mt-space-md flex flex-col gap-space-md">
            <Calcul libelle={t("Monte-Carlo")} champ={t("Itérations")} defaut="10000" lancer={(v) => calculScenario("monte-carlo", id, v)} rendu={(r) => <ResultatMonteCarlo r={r} />} />
            <Calcul libelle={t("Sensibilité")} champ={t("Paramètres (séparés par des virgules)")} defaut="probability, financial" lancer={(v) => calculScenario("sensibilite", id, v)} />
            <Calcul libelle={t("Test de résistance")} champ={t("Code du choc approuvé")} lancer={(v) => calculScenario("stress", "", v)} />
          </div>
        </section>
      </div>
    </>
  );
}

/** Résultat Monte-Carlo : médiane, P95 et moyenne quand l’API les renvoie, sinon la réponse brute. */
function ResultatMonteCarlo({ r }: { r: unknown }) {
  const t = useT();
  const o = objet(r);
  const p = objet(o.percentiles);
  const tuiles = [
    [t("Perte médiane"), nombre(premier(o, "p50", "median")) ?? nombre(premier(p, "p50", "50"))],
    [t("P95"), nombre(premier(o, "p95", "var95")) ?? nombre(premier(p, "p95", "95"))],
    [t("Moyenne"), nombre(premier(o, "mean", "expectedLoss"))],
  ].filter((x): x is [string, number] => x[1] !== null);
  if (!tuiles.length) return <pre className="max-h-72 overflow-auto rounded-xl bg-surface-container-low p-space-sm text-caption">{JSON.stringify(r, null, 2)}</pre>;
  return (
    <dl className="grid grid-cols-3 gap-space-sm">
      {tuiles.map(([l, v]) => (
        <div key={l} className="rounded-xl bg-surface-container-low p-space-sm">
          <dt className="text-caption text-on-surface-variant">{l}</dt>
          <dd className="text-body-lg font-bold text-ink tabular">{v.toLocaleString("fr-FR")}</dd>
        </div>
      ))}
    </dl>
  );
}
