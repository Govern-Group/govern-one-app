"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";

export type EtatCockpit = { erreur?: string; ok?: string; envoi?: number };

const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

const MESSAGES: Record<string, string> = {
  KPI_EXISTS: "Un indicateur porte déjà cette clé.",
  KPI_INVALIDE: "Indicateur invalide : vérifiez la mesure, ses paramètres et les seuils.",
};

function echec(e: unknown, envoi?: number): EtatCockpit {
  unstable_rethrow(e);
  const code = e instanceof ErreurApi ? e.code : undefined;
  return { erreur: (code && MESSAGES[code]) || libelleErreur(e), envoi };
}

const reussite = (etat: EtatCockpit, ok: string): EtatCockpit => {
  revalidatePath("/accueil");
  return { ok, envoi: (etat.envoi ?? 0) + 1 };
};

const refus = (etat: EtatCockpit, erreur: string): EtatCockpit => ({ erreur, envoi: etat.envoi });

/** Définir un indicateur de pilotage à partir du catalogue (mesuré aussitôt, puis chaque jour). */
export async function definirIndicateur(etat: EtatCockpit, form: FormData): Promise<EtatCockpit> {
  const label = champ(form, "label");
  const metric = champ(form, "metric");
  const direction = champ(form, "direction") === "up" ? "up" : "down";
  const vert = Number(champ(form, "green").replace(",", "."));
  const rouge = Number(champ(form, "red").replace(",", "."));
  const key =
    champ(form, "key") ||
    label
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40);
  if (label.length < 3) return refus(etat, "Libellé : 3 caractères au moins.");
  if (!metric) return refus(etat, "Choisissez la mesure.");
  if (!Number.isFinite(vert) || !Number.isFinite(rouge)) return refus(etat, "Indiquez les seuils vert et rouge.");
  if (direction === "down" ? vert > rouge : vert < rouge)
    return refus(
      etat,
      direction === "down" ? "Plus bas est meilleur : le seuil vert doit être inférieur ou égal au seuil rouge." : "Plus haut est meilleur : le seuil vert doit être supérieur ou égal au seuil rouge.",
    );
  const params: Record<string, unknown> = {};
  const minScore = champ(form, "minScore");
  if (minScore) params.minScore = Number(minScore);
  try {
    await api("POST /kpis", { body: { key, label, metric, direction, thresholds: { green: vert, red: rouge }, params: Object.keys(params).length ? params : undefined } });
    return reussite(etat, "Indicateur défini et mesuré : il apparaît dans votre tableau de bord.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}

/** Mesurer tous les indicateurs maintenant (en plus de la mesure quotidienne). */
export async function mesurerIndicateurs(etat: EtatCockpit): Promise<EtatCockpit> {
  try {
    await api("POST /kpis/measure");
    return reussite(etat, "Mesure effectuée : valeurs et statuts à jour.");
  } catch (e) {
    return echec(e, etat.envoi);
  }
}
