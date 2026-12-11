import "server-only";
import { connection } from "next/server";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";
import { type Brut, liste, objet } from "@/lib/api/brut";

/** Lecture publique (sans compte) : objet ou liste brute, `null` si la ressource est absente. */
const lire = async (route: Parameters<typeof api>[0], params?: Record<string, string>) => (await api(route, { authentifie: false, params } as never)) as unknown;
const ouNull = (p: Promise<unknown>) => p.catch(() => null);

export type TrustPublic = { page: Brut; versions: Brut[]; documents: Brut[]; accord: Brut | null; localisation: Brut[]; version: string };

/** Page sécurité publique de Govern One : version publiée (ou demandée), historique, documents, accord, localisation des données. */
export async function getTrustPublic(version: string): Promise<{ donnees?: TrustPublic; erreur?: string }> {
  await connection();
  try {
    const [page, versions, documents, accord, localisation] = await Promise.all([
      version ? lire("GET /trust/versions/{v}", { v: version }) : lire("GET /trust"),
      ouNull(lire("GET /trust/versions")),
      ouNull(lire("GET /trust/documents")),
      ouNull(lire("GET /trust/nda")),
      ouNull(lire("GET /trust/data-location")),
    ]);
    const a = objet(accord);
    return {
      donnees: {
        page: objet(page),
        versions: liste(versions),
        documents: liste(documents),
        // Sans accord en vigueur, l’API répond une erreur (ACCORD_ABSENT) : aucune demande possible.
        accord: Object.keys(a).length && !a.code ? a : null,
        localisation: liste(localisation),
        version,
      },
    };
  } catch (e) {
    return { erreur: e instanceof ErreurApi && e.statut === 404 ? "Cette version n’existe pas ou n’est pas publiée." : libelleErreur(e) };
  }
}

/** Documents accordés à un évaluateur (lien nominatif de 30 jours). */
export async function getAccesTrust(token: string): Promise<{ donnees?: Brut; erreur?: string }> {
  await connection();
  try {
    return { donnees: objet(await lire("GET /trust/access/{token}", { token })) };
  } catch (e) {
    const code = (e as { code?: string }).code;
    return { erreur: code === "ACCES_REFUSE" ? "Accès révoqué, expiré ou inconnu. Demandez un nouveau lien depuis la page sécurité." : libelleErreur(e) };
  }
}

/** Clés publiques de signature d’une organisation (les clés retirées restent publiées). */
export async function getClesSignature(organisation: string): Promise<{ donnees?: Brut[]; erreur?: string }> {
  await connection();
  try {
    return { donnees: liste(await lire("GET /signatures/{tenantId}/keys", { tenantId: organisation })) };
  } catch (e) {
    return { erreur: libelleErreur(e) };
  }
}
