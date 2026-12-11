import "server-only";
import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";
import type { EtatOperation } from "@/features/risques/operation";

type Route = Parameters<typeof api>[0];

/**
 * Type d’un champ de formulaire envoyé dans le corps :
 * `s` texte, `n` nombre, `b` booléen (`true`/`on`), `l` liste séparée par des virgules ou des retours à la ligne, `j` JSON.
 */
export type TypeChamp = "s" | "n" | "b" | "l" | "j";

/** Description d’une opération : route, paramètres de chemin, corps et contrôles de saisie. */
export type SpecOperation = {
  route: Route;
  /** Paramètres de chemin, lus dans les champs du même nom. */
  params?: string[];
  corps?: Record<string, TypeChamp>;
  /** Paramètres de requête, lus dans les champs du même nom. */
  query?: Record<string, TypeChamp>;
  /** Dépôt de fichier : nom du champ fichier, envoyé brut avec `Content-Type` et `X-File-Name`. */
  fichier?: string;
  /** Corps calculé (structures imbriquées) ; fusionné avec `corps`. */
  calcul?: (form: FormData) => Record<string, unknown> | string;
  requis?: string[];
  /** Champs demandant 20 caractères au moins. */
  motifs?: string[];
  ok: string | ((reponse: unknown) => string);
  /** Messages propres à certains codes d’erreur de l’API. */
  erreurs?: Record<string, string>;
};

const valeur = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

function lireChamp(form: FormData, nom: string, type: TypeChamp): unknown {
  const v = valeur(form, nom);
  if (type === "b") return v === "true" || v === "on";
  if (!v) return undefined;
  if (type === "n") return Number(v);
  if (type === "l")
    return v
      .split(/[,;\n]/)
      .map((x) => x.trim())
      .filter(Boolean);
  if (type === "j") {
    try {
      return JSON.parse(v);
    } catch {
      return undefined;
    }
  }
  return v;
}

/** Exécute une opération décrite par sa spécification, puis revalide les pages du module. */
export async function executerSpec(spec: SpecOperation | undefined, etat: EtatOperation, form: FormData, chemin: string): Promise<EtatOperation> {
  const garder = { envoi: etat.envoi };
  if (!spec) return { erreur: "Opération inconnue.", ...garder };
  const manquant = (spec.requis ?? []).find((n) => !valeur(form, n));
  if (manquant) return { erreur: "Renseignez tous les champs obligatoires.", ...garder };
  if ((spec.motifs ?? []).some((n) => valeur(form, n).length < 20)) return { erreur: "Motif ou commentaire de 20 caractères au moins.", ...garder };
  const calcul = spec.calcul?.(form) ?? {};
  if (typeof calcul === "string") return { erreur: calcul, ...garder };
  const body = {
    ...Object.fromEntries(
      Object.entries(spec.corps ?? {})
        .map(([n, t]) => [n, lireChamp(form, n, t)])
        .filter(([, v]) => v !== undefined),
    ),
    ...calcul,
  };
  const params = Object.fromEntries((spec.params ?? []).map((n) => [n, valeur(form, n)]));
  const query = Object.fromEntries(
    Object.entries(spec.query ?? {})
      .map(([n, t]) => [n, lireChamp(form, n, t)])
      .filter(([, v]) => v !== undefined),
  );
  let depot = {};
  if (spec.fichier) {
    const f = form.get(spec.fichier);
    if (!(f instanceof File) || !f.size) return { erreur: "Joignez le fichier.", ...garder };
    depot = { corpsBrut: await f.arrayBuffer(), headers: { "Content-Type": f.type || "application/octet-stream", "X-File-Name": /^[ -~]*$/.test(f.name) ? f.name : encodeURIComponent(f.name) } };
  }
  try {
    const rep = await api(spec.route, { ...(spec.params ? { params } : {}), ...(spec.query ? { query } : {}), ...(spec.corps || spec.calcul ? { body } : {}), ...depot } as never);
    revalidatePath(chemin, "layout");
    return { ok: typeof spec.ok === "function" ? spec.ok(rep) : spec.ok, envoi: (etat.envoi ?? 0) + 1 };
  } catch (e) {
    unstable_rethrow(e);
    const propre = e instanceof ErreurApi && e.code ? spec.erreurs?.[e.code] : undefined;
    return { erreur: propre ?? libelleErreur(e), ...garder };
  }
}

/** Lecture ponctuelle depuis un panneau : données ou message d’erreur. */
export async function lecture<T>(f: () => Promise<T>): Promise<{ donnees?: T; erreur?: string }> {
  try {
    return { donnees: await f() };
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: libelleErreur(e) };
  }
}
