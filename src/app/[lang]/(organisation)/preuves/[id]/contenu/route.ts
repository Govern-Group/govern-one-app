import { type NextRequest, NextResponse } from "next/server";
import { appelBrut, ErreurApi, libelleErreur } from "@/lib/server/backend";

/** Téléchargement d’une preuve (`GET /evidence/{id}/content`, journalisé côté API) : le jeton reste côté serveur. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const reponse = await appelBrut("GET /evidence/{id}/content", { params: { id }, headers: { Accept: "*/*" } });
    const nom = req.nextUrl.searchParams.get("nom") || `preuve-${id}`;
    const entetes = new Headers({
      "Content-Type": reponse.headers.get("content-type") ?? "application/octet-stream",
      "Content-Disposition": `attachment; filename="${nom.replace(/[^\x20-\x7e]|"/g, "_")}"; filename*=UTF-8''${encodeURIComponent(nom)}`,
      "Cache-Control": "no-store",
    });
    const empreinte = reponse.headers.get("x-content-sha256");
    if (empreinte) entetes.set("X-Content-SHA256", empreinte);
    return new NextResponse(reponse.body, { status: 200, headers: entetes });
  } catch (e) {
    if (e instanceof ErreurApi) return NextResponse.json({ erreur: libelleErreur(e) }, { status: e.statut });
    throw e;
  }
}
