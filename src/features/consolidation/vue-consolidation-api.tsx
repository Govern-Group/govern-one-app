"use client";

import { type Brut, objet, texte } from "@/lib/api/brut";
import type { ChampOp } from "@/features/commun/operation-champs";

export const DEVISES = ["XOF", "XAF", "EUR"].map((d) => ({ value: d, label: d }));
export const REGLES_TAUX = [
  { value: "as-of", label: "Taux à la date d’arrêté" },
  { value: "period-average", label: "Taux moyen de la période" },
  { value: "operation-date", label: "Taux à la date d’opération" },
];
export const TYPES_PERIODE = [
  { value: "month", label: "Mois" },
  { value: "quarter", label: "Trimestre" },
  { value: "half", label: "Semestre" },
  { value: "year", label: "Année" },
  { value: "custom", label: "Personnalisée" },
];
export const DIVERGENCES = [
  { value: "flag", label: "Signaler" },
  { value: "block", label: "Bloquer l’exécution" },
];

/** Dernier trimestre civil achevé : l’API refuse une période qui finit après aujourd’hui. */
function trimestreEcoule(aujourdhui = new Date()) {
  const debutCourant = Math.floor(aujourdhui.getMonth() / 3) * 3;
  const debut = new Date(aujourdhui.getFullYear(), debutCourant - 3, 1);
  const fin = new Date(aujourdhui.getFullYear(), debutCourant, 0);
  const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return { from: iso(debut), to: iso(fin) };
}

const EXEMPLE_AVANCE = JSON.stringify(
  {
    indicators: [
      { key: "risks.level", method: "worst" },
      { key: "actions.overdue", method: "sum" },
    ],
  },
  null,
  2,
);

/** Champs du formulaire d’un modèle, préremplis avec les paramètres de sa version. */
export const champsModele = (m: Brut): ChampOp[] => [
  { nom: "name", label: "Nom", requis: true, defaut: texte(m.name) },
  {
    nom: "entityIds",
    label: "Entités du périmètre",
    aide: "2 à 200 identifiants, séparés par des virgules.",
    defaut: Array.isArray(objet(m.scope).entityIds) ? (objet(m.scope).entityIds as string[]).join(", ") : "",
  },
  { nom: "includeChildren", label: "Inclure les entités filles", type: "case", defaut: String(objet(m.scope).includeChildren === true) },
  { nom: "presentationCurrency", label: "Devise de présentation", type: "choix", options: DEVISES, defaut: texte(m.presentationCurrency) || "XOF" },
  { nom: "rateRule", label: "Règle de conversion", type: "choix", options: REGLES_TAUX, defaut: texte(m.rateRule) },
  { nom: "periodKind", label: "Période", type: "choix", options: TYPES_PERIODE, requis: true, defaut: texte(objet(m.period).kind) || "quarter" },
  { nom: "periodFrom", label: "Début de la période", type: "date", requis: true, defaut: texte(objet(m.period).from) || trimestreEcoule().from },
  {
    nom: "periodTo",
    label: "Fin de la période",
    type: "date",
    requis: true,
    aide: "Au plus tard aujourd’hui.",
    defaut: texte(objet(m.period).to) || trimestreEcoule().to,
  },
  { nom: "methodMismatch", label: "Méthodes divergentes entre entités", type: "choix", options: DIVERGENCES, defaut: texte(m.methodMismatch) || "flag" },
  {
    nom: "avance",
    label: "Paramètres avancés (JSON)",
    type: "zone",
    aide: "Indicateurs (risks.level, risks.exposure, risks.high, actions.overdue, actions.overdue-rate, controls.effective-rate, compliance.rate, deficiencies.open, evidence.expired, audit.recommendations-open) ; ces valeurs priment sur les champs ci-dessus.",
    defaut: EXEMPLE_AVANCE,
  },
];
