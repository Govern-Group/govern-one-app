import { type NextRequest, NextResponse } from "next/server";
import { appelBrut, ErreurApi, libelleErreur } from "@/lib/server/backend";

/** Manifeste de signature détachée d’un rapport figé (`GET /reports/{id}/signature`), à vérifier avec la clé publique. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const reponse = await appelBrut("GET /reports/{id}/signature", { params: { id } });
    const nom = req.nextUrl.searchParams.get("nom") || `rapport-${id}.signature.json`;
    return new NextResponse(reponse.body, {
      status: 200,
      headers: {
        "Content-Type": reponse.headers.get("content-type") ?? "application/json",
        "Content-Disposition": `attachment; filename="${nom.replace(/[^\x20-\x7e]|"/g, "_")}"; filename*=UTF-8''${encodeURIComponent(nom)}`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    if (e instanceof ErreurApi) return NextResponse.json({ erreur: libelleErreur(e) }, { status: e.statut });
    throw e;
  }
}
