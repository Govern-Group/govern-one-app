import "server-only";
import { redirect } from "next/navigation";
import { getLangueRequete } from "@/i18n/serveur";
import type { Routes } from "@/types/api.gen";
import { lireSession } from "./session";

/** URL de l'API réelle, ou `null` : l'application tourne alors sur les données mockées (src/mocks). */
export function urlApi(): string | null {
  const url = (process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "").trim();
  return url ? url.replace(/\/$/, "") : null;
}

export const modeApi = () => urlApi() !== null;

/** Erreur renvoyée par l'API : `code` est le code métier stable (PERMISSION_DENIED, NOT_IN_EDITION…). */
export class ErreurApi extends Error {
  constructor(
    readonly statut: number,
    readonly code: string | undefined,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "ErreurApi";
  }
}

type Valeur = string | number | boolean | null | undefined;
type Options<K extends keyof Routes> = {
  params?: Record<string, string | number>;
  query?: Record<string, Valeur | Valeur[]>;
  body?: Routes[K]["body"];
  /** `false` pour une route publique (connexion, canal de signalement…). */
  authentifie?: boolean;
  headers?: Record<string, string>;
  /** Corps binaire (dépôt de fichier) : `Content-Type` est alors fourni dans `headers`. */
  corpsBrut?: BodyInit;
};

function construireUrl(base: string, chemin: string, params?: Options<never>["params"], query?: Options<never>["query"]) {
  const rempli = chemin.replace(/\{(\w+)\}/g, (_, nom: string) => {
    const v = params?.[nom];
    if (v === undefined) throw new Error(`Paramètre de chemin manquant : ${nom} (${chemin})`);
    return encodeURIComponent(String(v));
  });
  const url = new URL(base + rempli);
  for (const [k, v] of Object.entries(query ?? {})) {
    for (const x of Array.isArray(v) ? v : [v]) if (x !== undefined && x !== null && x !== "") url.searchParams.append(k, String(x));
  }
  return url;
}

function messageErreur(corps: unknown, statut: number): string {
  const m = (corps as { message?: unknown } | null)?.message;
  if (Array.isArray(m)) return m.join(" ; ");
  if (typeof m === "string") return m;
  return `Erreur ${statut}`;
}

/**
 * Appel typé de l'API : `api("GET /risks/{id}", { params: { id } })`.
 * Ajoute `Authorization` et `X-TENANT-ID` depuis la session ; un jeton refusé (401)
 * renvoie vers la page de connexion.
 */
export async function api<K extends keyof Routes>(route: K, opts: Options<K> = {}): Promise<Routes[K]["response"]> {
  const reponse = await appelBrut(route, opts);
  if (reponse.status === 204) return undefined as Routes[K]["response"];
  const type = reponse.headers.get("content-type") ?? "";
  return (type.includes("json") ? await reponse.json() : await reponse.text()) as Routes[K]["response"];
}

/** Variante qui rend la réponse brute (téléchargements PDF, CSV…). */
export async function appelBrut<K extends keyof Routes>(route: K, opts: Options<K> = {}): Promise<Response> {
  const base = urlApi();
  if (!base) throw new Error("API_URL n'est pas configurée : l'application est en mode données mockées.");
  const [methode, chemin] = (route as string).split(" ");
  // Langue de l’utilisateur transmise à l’API (messages et contenus dans cette langue quand elle les propose).
  const headers: Record<string, string> = { Accept: "application/json", "Accept-Language": await getLangueRequete(), ...opts.headers };

  if (opts.authentifie !== false) {
    const session = await lireSession();
    if (!session) redirect("/connexion");
    headers.Authorization = `Bearer ${session.token}`;
    headers["X-TENANT-ID"] = session.tenantId;
  }

  let corps: BodyInit | undefined = opts.corpsBrut;
  if (opts.body !== undefined) {
    headers["Content-Type"] = "application/json";
    corps = JSON.stringify(opts.body);
  }

  const reponse = await fetch(construireUrl(base, chemin, opts.params, opts.query), {
    method: methode,
    headers,
    body: corps,
    cache: "no-store",
  });

  if (reponse.ok) return reponse;

  let erreur: unknown = null;
  try {
    erreur = await reponse.json();
  } catch {
    /* corps non JSON */
  }
  const code = (erreur as { code?: string } | null)?.code;
  if (reponse.status === 401 && opts.authentifie !== false && code !== "MFA_CODE_INVALID") {
    redirect("/deconnexion?motif=expiree");
  }
  throw new ErreurApi(reponse.status, code, messageErreur(erreur, reponse.status), erreur);
}

/** Message utilisateur pour une erreur d'API (affiché dans les formulaires et notifications). */
export function libelleErreur(e: unknown): string {
  if (!(e instanceof ErreurApi)) return "Le service est momentanément indisponible. Réessayez dans un instant.";
  switch (e.code) {
    case "PERMISSION_DENIED":
      return "Vous n’avez pas la permission d’effectuer cette action.";
    case "NOT_IN_EDITION":
      return "Cette fonction n’est pas incluse dans l’Édition de votre organisation.";
    case "QUOTA_EXCEEDED":
      return "Le quota de votre Édition est atteint.";
    case "SOD_VIOLATION":
      return "Séparation des tâches : vous ne pouvez pas valider ce que vous avez vous-même réalisé.";
    case "RECENT_MFA_REQUIRED":
      return "Cette action demande une confirmation récente de votre second facteur.";
    default:
      return [e.message, ...reglesEnErreur(e.details)].join(" ");
  }
}

/** Règles de saisie non respectées, quand l’API les détaille (`errors: [{ field, rule }]`). */
function reglesEnErreur(details: unknown): string[] {
  const erreurs = (details as { errors?: unknown } | undefined)?.errors;
  if (!Array.isArray(erreurs)) return [];
  return erreurs
    .map((x) => x as { field?: unknown; rule?: unknown })
    .filter((x) => typeof x.field === "string" && typeof x.rule === "string")
    .map((x) => `${x.field} : ${x.rule}.`);
}
