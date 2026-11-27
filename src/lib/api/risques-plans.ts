import { cacheLife } from "next/cache";
import { modeApi } from "@/lib/server/backend";
import { getPortefeuillePlansReel } from "./risques-plans-reels";
import { categoriesRisques, fichesRisques, proprietairesRisques, risques } from "@/mocks/data/risques";
import { actionsTypesPlans, jalonsPlans } from "@/mocks/data/risques-plans";
import type { ActionTraitement, CategorieRisqueId, ProprietaireRisque, Risque } from "@/types/risques";
import type { PlanTraitement, PortefeuillePlans, StatutPlan, StrategieTraitement } from "@/types/risques-plans";

const PREFIXES: Record<CategorieRisqueId, string> = { cyber: "CYB", op: "OPS", credit: "CRE", jur: "JUR", gouv: "GOV", aml: "LCB" };
const ORDRE_STATUT: Record<StatutPlan, number> = { urgence: 0, "a-definir": 1, retard: 2, "en-cours": 3 };

/**
 * Périmètre suivi par la Direction des Risques : tous les risques résiduels critiques et élevés,
 * plus les risques modérés en limite haute (8/25) dont le plan est avancé à moins de 80 %.
 */
function dansPerimetre(r: Risque, avancement: number) {
  if (r.residuel.niveau === "critique" || r.residuel.niveau === "eleve") return true;
  return r.residuel.niveau === "modere" && r.residuel.score >= 8 && r.plan.libelle.startsWith("En cours") && avancement < 80;
}

function jours(date: string) {
  const [j, m, a] = date.split("/").map(Number);
  return Date.UTC(a, m - 1, j);
}

/** « M. Koffi Touré » → « K. Touré (CISO) ». */
function responsable(p: ProprietaireRisque) {
  const [prenom, ...nom] = p.nom.replace(/^M\. /, "").split(" ");
  return `${prenom[0]}. ${nom.join(" ")} (${p.role})`;
}

/** Statut, avancement et retard déduits du libellé de plan du registre. */
function etat(r: Risque, n: number): { statut: StatutPlan; avancement: number; retardJours?: number } {
  const l = r.plan.libelle;
  const pourcentage = l.match(/\((\d+)%\)/);
  if (l.startsWith("Plan d'urgence")) return { statut: "urgence", avancement: 20 + (n % 3) * 15 };
  if (l.startsWith("Plan à définir")) return { statut: "a-definir", avancement: 0 };
  const retard = l.match(/J\+(\d+)/);
  if (retard) return { statut: "retard", avancement: 30 + (n % 4) * 8, retardJours: Number(retard[1]) };
  return { statut: "en-cours", avancement: pourcentage ? Number(pourcentage[1]) : 0 };
}

function strategie(r: Risque, n: number): StrategieTraitement {
  if (r.categorie === "credit" && n % 2 === 0) return "transferer";
  if (r.categorie === "op" && n % 7 === 3) return "eviter";
  return "reduire";
}

/** Actions du plan : l'avancement global est réparti en commençant par les premières actions. */
function actions(r: Risque, p: ProprietaireRisque, statut: StatutPlan, avancement: number, n: number): ActionTraitement[] {
  if (statut === "a-definir") return [];
  const modeles = actionsTypesPlans[r.categorie];
  const nombre = 2 + (n % 3);
  const jalons = jalonsPlans.filter((j) => jours(j) <= jours(r.prochaineRevue));
  return Array.from({ length: nombre }, (_, i) => {
    const valeur = Math.max(0, Math.min(100, avancement * nombre - 100 * i));
    const enRetard = statut === "retard" && valeur < 100 && i === Math.floor((avancement * nombre) / 100);
    return {
      id: `ACT-${PREFIXES[r.categorie]}-${n}${i + 1}`,
      priorite: statut === "urgence" && i === 0 ? "Urgente" : r.residuel.niveau === "modere" ? "Normale" : "Haute",
      titre: modeles[(n + i) % modeles.length],
      responsable: responsable(p),
      echeance: jalons[Math.min(i + (n % 2), jalons.length - 1)] ?? r.prochaineRevue,
      avancement: valeur,
      statut: valeur === 100 ? "Terminée" : enRetard ? "En retard" : valeur === 0 ? "À lancer" : "En cours",
    };
  });
}

const CIBLE: Record<string, number> = { critique: 12, eleve: 9, modere: 4, faible: 4 };

/** Plans de traitement actifs, les urgences en tête. */
export async function getPortefeuillePlans(): Promise<PortefeuillePlans> {
  return modeApi() ? getPortefeuillePlansReel() : getPortefeuillePlansMock();
}

async function getPortefeuillePlansMock(): Promise<PortefeuillePlans> {
  "use cache";
  cacheLife("hours");
  const plans: PlanTraitement[] = risques
    .map((r) => ({ r, n: Number(r.id.slice(2)), e: etat(r, Number(r.id.slice(2))) }))
    .filter(({ r, e }) => r.plan.ton !== "neutre" && dansPerimetre(r, e.avancement))
    .map(({ r, n, e }) => {
      const proprietaire = proprietairesRisques.find((p) => p.utilisateurId === r.proprietaireId) ?? proprietairesRisques[0];
      const fiche = fichesRisques[r.id]?.plan;
      const facteur = r.residuel.niveau === "critique" ? 4 : r.residuel.niveau === "eleve" ? 2 : 1;
      return {
        id: `PT-${r.id.slice(2)}`,
        risqueId: r.id,
        risqueLibelle: r.libelle,
        categorie: r.categorie,
        categorieLibelle: categoriesRisques.find((c) => c.id === r.categorie)?.libelle ?? "",
        proprietaire,
        niveau: r.residuel.niveau,
        score: r.residuel.score,
        scoreCible: CIBLE[r.residuel.niveau],
        strategie: strategie(r, n),
        ...e,
        avancement: fiche?.avancement ?? e.avancement,
        echeance: r.prochaineRevue,
        budget: fiche ? 68 : facteur * (8 + ((n * 7) % 23)),
        actions: fiche?.actions.length ? fiche.actions : actions(r, proprietaire, e.statut, e.avancement, n),
      };
    })
    .sort((a, b) => ORDRE_STATUT[a.statut] - ORDRE_STATUT[b.statut] || b.score - a.score || a.id.localeCompare(b.id));
  return {
    plans,
    synthese: {
      total: plans.length,
      urgences: plans.filter((p) => p.statut === "urgence").length,
      retards: plans.filter((p) => p.statut === "retard").length,
      aDefinir: plans.filter((p) => p.statut === "a-definir").length,
      avancementMoyen: Math.round(plans.reduce((t, p) => t + p.avancement, 0) / plans.length),
      budget: plans.reduce((t, p) => t + p.budget, 0),
      actions: plans.reduce((t, p) => t + p.actions.length, 0),
    },
  };
}
