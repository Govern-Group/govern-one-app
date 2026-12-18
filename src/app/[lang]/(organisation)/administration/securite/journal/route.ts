import { type NextRequest, NextResponse } from "next/server";
import { appelBrut, ErreurApi, libelleErreur } from "@/lib/server/backend";

/** Filtres acceptés par l’API et transmis tels quels depuis l’adresse de téléchargement. */
const FILTRES = ["from", "to", "actor", "event", "action", "targetType", "targetId", "outcome", "entityId"] as const;

/** En-têtes de preuve renvoyés par l’API, conservés sur le fichier téléchargé. */
const PREUVES = ["X-Content-SHA256", "X-Signature-Manifest", "X-Audit-Checkpoint"];

/**
 * Export du journal d’audit signé par l’API (`GET /audit-logs/export`) : CSV dans l’ordre de la chaîne,
 * avec empreinte et hash de chaque entrée, manifeste de signature et point de contrôle signé.
 * 50 000 entrées au plus (au-delà : 422 EXPORT_TROP_VOLUMINEUX, réduire la période). Le jeton reste côté serveur.
 */
export async function GET(requete: NextRequest) {
  const query = Object.fromEntries(FILTRES.map((k) => [k, requete.nextUrl.searchParams.get(k) ?? undefined]));
  try {
    const reponse = await appelBrut("GET /audit-logs/export", { query, headers: { Accept: "text/csv" } });
    const date = new Date().toISOString().slice(0, 10);
    const entetes = new Headers({
      "Content-Type": reponse.headers.get("content-type") ?? "text/csv; charset=utf-8",
      "Content-Disposition": reponse.headers.get("content-disposition") ?? `attachment; filename="journal-audit-signe-${date}.csv"`,
      "Cache-Control": "no-store",
    });
    for (const nom of PREUVES) {
      const v = reponse.headers.get(nom);
      if (v) entetes.set(nom, v);
    }
    return new NextResponse(reponse.body, { headers: entetes });
  } catch (e) {
    if (e instanceof ErreurApi) {
      const erreur = e.code === "EXPORT_TROP_VOLUMINEUX" ? "Plus de 50 000 entrées : réduisez la période de l’export." : libelleErreur(e);
      return NextResponse.json({ erreur }, { status: e.statut });
    }
    throw e;
  }
}
