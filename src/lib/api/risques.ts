import { cacheLife } from "next/cache";
import { cartographie, categoriesRisques, entitesFiltre, fichesRisques, ongletsRisques, proprietairesRisques, risques, syntheseRegistre } from "@/mocks/data/risques";
import { filiales } from "@/mocks/data/organisation";
import { modeApi } from "@/lib/server/backend";
import type { FicheRisque, Risque, RisqueDetaille } from "@/types/risques";
import { getCartographieReelle, getFicheReelle, getReferentielsReels, getRisqueReel, getRisquesReels, getSyntheseReelle } from "./risques-reels";

/**
 * Registre (écran /risques) : API réelle si `API_URL` est définie, sinon mocks.
 * Les onglets annexes (cartographie, KRI, campagnes…) restent sur `getRisques` / `getReferentielsRisques` mockés.
 */
export async function getRegistreRisques() {
  const [risques, referentiels, synthese] = modeApi()
    ? await Promise.all([getRisquesReels(), getReferentielsReels(), getSyntheseReelle()])
    : await Promise.all([getRisques(), getReferentielsRisques(), getSyntheseRegistre()]);
  return { risques, referentiels, synthese };
}

function detailler(r: Risque): RisqueDetaille {
  const proprietaire = proprietairesRisques.find((p) => p.utilisateurId === r.proprietaireId) ?? proprietairesRisques[0];
  return { ...r, proprietaire };
}

/** Ordre du registre : risques clés du Comité des Risques d'abord, puis par code. */
function ordreRegistre(a: Risque, b: Risque) {
  if (!!a.risqueCle !== !!b.risqueCle) return a.risqueCle ? -1 : 1;
  return a.id.localeCompare(b.id);
}

/** Registre complet des risques, enrichi des propriétaires. */
export async function getRisques(): Promise<RisqueDetaille[]> {
  "use cache";
  cacheLife("hours");
  return [...risques].sort(ordreRegistre).map(detailler);
}

/** Un risque du registre, ou `null` s'il n'existe pas. */
async function getRisqueMock(id: string): Promise<RisqueDetaille | null> {
  "use cache";
  cacheLife("hours");
  const r = risques.find((x) => x.id === id);
  return r ? detailler(r) : null;
}

/** Identifiants de tous les risques (prérendu des fiches). */
export async function getRisqueIds(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  return risques.map((r) => r.id);
}

/** Référentiels des filtres du registre. */
export async function getReferentielsRisques() {
  "use cache";
  cacheLife("max");
  // En mode API, pas de compteurs fictifs sur les onglets (ils viendraient des maquettes).
  const onglets = modeApi() ? ongletsRisques.map((o) => ({ ...o, compteur: undefined })) : ongletsRisques;
  return { categories: categoriesRisques, entites: entitesFiltre, proprietaires: proprietairesRisques, onglets };
}

export async function getSyntheseRegistre() {
  "use cache";
  cacheLife("hours");
  return syntheseRegistre;
}

/** Cartographie : API réelle (`GET /risks/heatmap`) ou maquette. */
export async function getCartographie() {
  return modeApi() ? getCartographieReelle() : getCartographieMock();
}

/** Risques positionnés sur la cartographie (registre réel ou maquette). */
export async function getRisquesCartographie() {
  return modeApi() ? getRisquesReels() : getRisques();
}

async function getCartographieMock() {
  "use cache";
  cacheLife("hours");
  return cartographie;
}

const ENTITE_LIBELLE: Record<string, string> = Object.fromEntries(entitesFiltre.map((e) => [e.id, e.libelle]));

/** Fiche détaillée d'un risque : contenu documenté si disponible, sinon dérivé du registre. */
async function getFicheRisqueMock(id: string): Promise<FicheRisque | null> {
  "use cache";
  cacheLife("hours");
  const r = risques.find((x) => x.id === id);
  if (!r) return null;
  const risque = detailler(r);
  const documentee = fichesRisques[id];
  if (documentee) return { risque, ...documentee };
  const principale = filiales.find((f) => f.id === r.entites[0]);
  const plafond = cartographie.seuilAppetence;
  return {
    risque,
    entite: ENTITE_LIBELLE[r.entites[0]] ?? principale?.nom ?? "",
    secteur: principale?.juridiction === "CEMAC" ? "Secteur Bancaire / CEMAC" : "Secteur Bancaire / UEMOA",
    titre: r.libelle,
    alerte: r.depassementAppetence ? { plafond, notification: `${r.derniereRevue} à 09:00 UTC`, escalade: "Escalade CODIR Actif" } : undefined,
    inherentTexte: {
      qualification: r.inherent.score >= 25 ? "Critique Maximal" : "Avant contrôles",
      probabiliteNote: `${r.inherent.probabilite}/5`,
      probabilite: "Cotation du risque brut validée lors de la dernière revue.",
      impactNote: `${r.inherent.impact}/5`,
      impact: "Impact financier, réglementaire et d'image avant dispositif de maîtrise.",
      argumentaire: r.description,
    },
    residuelTexte: {
      qualification: r.depassementAppetence ? "Tolérance Expirée" : r.residuel.niveau === "critique" ? "Sous surveillance CA" : "Dans l'appétence",
      attenuation: `-${Math.round((1 - r.residuel.score / r.inherent.score) * 100)}% Atténuation`,
      impactAffiche: String(r.residuel.impact),
      impactUnite: "/5",
      probabiliteNote: `${r.residuel.probabilite}/5`,
      probabilite: `Réduite par ${r.controlesEfficaces} contrôle(s) efficace(s) sur ${r.controles} rattaché(s).`,
      impactNote: `${r.residuel.impact}/5`,
      impact: "Impact net après prise en compte des dispositifs de contrôle permanent.",
      argumentaire: `Plan de traitement : ${r.plan.libelle}.`,
    },
    kris: [],
    plan: { objectif: r.plan.libelle, avancement: avancementPlan(r.plan.libelle), dateCible: r.prochaineRevue, budget: "–", actions: [] },
    controlesDescription: "Contrôles clés atténuant la probabilité ou l'impact du risque.",
    controlesLies: [],
    exigences: [],
    journal: [
      {
        horodatage: `${r.derniereRevue} 10:00:00 UTC`,
        ton: "secondary",
        texte: "Revue périodique de la cotation résiduelle à",
        valeur: `${r.residuel.score}/25`,
        auteur: risque.proprietaire.nom,
        suite: "dans le cadre de la campagne T1 2025.",
      },
      { horodatage: "10/11/2024 09:30:15 UTC", ton: "outline", texte: "Création initiale de la fiche par l'administrateur GRC." },
    ],
    sceau: "",
  };
}

function avancementPlan(libelle: string) {
  const m = libelle.match(/\((\d+)%\)/);
  if (m) return Number(m[1]);
  return libelle.startsWith("Sous contrôle") ? 100 : 0;
}

export async function getRisque(id: string): Promise<RisqueDetaille | null> {
  return modeApi() ? getRisqueReel(id) : getRisqueMock(id);
}

export async function getFicheRisque(id: string): Promise<FicheRisque | null> {
  return modeApi() ? getFicheReelle(id) : getFicheRisqueMock(id);
}
