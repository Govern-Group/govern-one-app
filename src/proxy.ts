import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_LANGUE, estLangue, langueNavigateur } from "@/i18n/langues";

const COOKIE_SESSION = "g1_session";

/** Pages accessibles sans session : connexion, liens reçus par courriel, pages externes et publiques, outils de dev. */
const PUBLIQUES = /^\/(connexion|deconnexion|invitation|reinitialisation|inscription|externe|confiance|verification|dev)(\/|$)/;

/**
 * 1. Contrôle optimiste : en mode API, une page applicative sans cookie de session renvoie vers la connexion
 *    (la vraie vérification reste celle de l'API, 401).
 *    Inversement, la page de connexion renvoie vers l’accueil quand une session est déjà ouverte.
 * 2. Langue : l’adresse reste sans préfixe ; la page est servie, par réécriture interne, sous `/fr/…` ou `/en/…`
 *    selon la langue du compte (cookie posé à la connexion et au changement de langue), sinon celle du navigateur.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const segment = pathname.split("/")[1];
  if (estLangue(segment)) return NextResponse.next();

  const api = (process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "").trim();
  // Session déjà ouverte : la page de connexion renvoie vers l’espace connecté (une session expirée passe
  // d’abord par /deconnexion, qui efface le cookie : pas de boucle).
  if (api && /^\/connexion\/?$/.test(pathname) && request.cookies.has(COOKIE_SESSION)) {
    const suite = request.nextUrl.searchParams.get("suite") ?? "";
    const cible = suite.startsWith("/") && !suite.startsWith("//") && !suite.startsWith("/connexion") ? suite : "/accueil";
    return NextResponse.redirect(new URL(cible, request.url));
  }
  if (api && !PUBLIQUES.test(pathname) && !request.cookies.has(COOKIE_SESSION)) {
    const url = new URL("/connexion", request.url);
    const suite = pathname + search;
    if (suite !== "/" && suite !== "/accueil") url.searchParams.set("suite", suite);
    return NextResponse.redirect(url);
  }

  const memo = request.cookies.get(COOKIE_LANGUE)?.value;
  const langue = estLangue(memo) ? memo : langueNavigateur(request.headers.get("accept-language"));
  return NextResponse.rewrite(new URL(`/${langue}${pathname}${search}`, request.url));
}

export const config = {
  matcher: ["/((?!_next|favicon\\.ico|images|.*\\.[a-z0-9]+$).*)"],
};
