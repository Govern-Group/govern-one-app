import type { Kri, StatutKri } from "@/types/risques-kri";

/** Statut d'un indicateur au regard de ses seuils (franchissement de la limite de tolérance = alerte). */
export function statutKri(kri: Pick<Kri, "sens" | "seuilVigilance" | "seuilAlerte">, valeur: number): StatutKri {
  if (kri.sens === "hausse") {
    if (valeur >= kri.seuilAlerte) return "alerte";
    return valeur >= kri.seuilVigilance ? "vigilance" : "normal";
  }
  if (valeur <= kri.seuilAlerte) return "alerte";
  return valeur < kri.seuilVigilance ? "vigilance" : "normal";
}
