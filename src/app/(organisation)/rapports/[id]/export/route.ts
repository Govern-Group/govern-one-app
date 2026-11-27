import { type NextRequest, NextResponse } from "next/server";
import { appelBrut, ErreurApi, libelleErreur } from "@/lib/server/backend";

/** Export PDF signé d’un rapport (`GET /reports/{id}/export`) : le jeton reste côté serveur. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const reponse = await appelBrut("GET /reports/{id}/export", { params: { id }, headers: { Accept: "application/pdf, */*" } });
    const nom = req.nextUrl.searchParams.get("nom") || `rapport-${id}.pdf`;
    const entetes = new Headers({
      "Content-Type": reponse.headers.get("content-type") ?? "application/pdf",
      "Content-Disposition": `attachment; filename="${nom.replace(/[^\x20-\x7e]|"/g, "_")}"; filename*=UTF-8''${encodeURIComponent(nom)}`,
      "Cache-Control": "no-store",
    });
    for (const h of ["x-content-sha256", "x-signature-manifest"]) {
      const v = reponse.headers.get(h);
      if (v) entetes.set(h, v);
    }
    return new NextResponse(reponse.body, { status: 200, headers: entetes });
  } catch (e) {
    if (e instanceof ErreurApi) return NextResponse.json({ erreur: libelleErreur(e) }, { status: e.statut });
    throw e;
  }
}
