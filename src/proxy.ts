import { NextResponse, type NextRequest } from "next/server";

const COOKIE_SESSION = "g1_session";

/**
 * Contrôle optimiste : en mode API, une page applicative sans cookie de session
 * renvoie vers la connexion. La vraie vérification reste celle de l'API (401).
 */
export function proxy(request: NextRequest) {
  const api = (process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "").trim();
  if (!api || request.cookies.has(COOKIE_SESSION)) return NextResponse.next();
  const url = new URL("/connexion", request.url);
  const suite = request.nextUrl.pathname + request.nextUrl.search;
  if (suite !== "/" && suite !== "/accueil") url.searchParams.set("suite", suite);
  return NextResponse.redirect(url);
}

export const config = {
  // Tout sauf : connexion, déconnexion, pages externes publiques, outils de dev et fichiers statiques.
  matcher: ["/((?!connexion|deconnexion|externe|dev|_next|favicon\\.ico|images|.*\\.[a-z0-9]+$).*)"],
};
