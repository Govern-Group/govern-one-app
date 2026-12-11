import { NextResponse, type NextRequest } from "next/server";
import { lireSession } from "@/lib/server/session";

/** Page publique de vérification des documents signés par l’organisation connectée (adresse à partager avec les destinataires). */
export async function GET(req: NextRequest) {
  const session = await lireSession();
  if (!session) return NextResponse.redirect(new URL("/connexion", req.url));
  return NextResponse.redirect(new URL(`/verification/${encodeURIComponent(session.tenantId)}`, req.url));
}
