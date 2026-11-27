import { NextResponse, type NextRequest } from "next/server";
import { api, modeApi } from "@/lib/server/backend";
import { fermerSession, lireJeton, lireSession } from "@/lib/server/session";

/**
 * Déconnexion : ferme la session côté API (si elle est encore valide) puis efface le cookie.
 * `?motif=expiree` : appelée après un 401 de l'API, sans rappeler l'API.
 */
export async function GET(request: NextRequest) {
  const motif = request.nextUrl.searchParams.get("motif") === "expiree" ? "expiree" : "deconnecte";
  const session = await lireSession();
  if (session && motif === "deconnecte" && modeApi()) {
    const { sid } = lireJeton(session.token);
    if (sid) {
      try {
        await api("DELETE /users/me/sessions/{sid}", { params: { sid } });
      } catch {
        /* la session est peut-être déjà fermée côté API */
      }
    }
  }
  await fermerSession();
  return NextResponse.redirect(new URL(`/connexion?motif=${motif}`, request.url));
}
