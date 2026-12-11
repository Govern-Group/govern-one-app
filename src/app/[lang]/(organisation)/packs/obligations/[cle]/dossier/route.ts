import { type NextRequest, NextResponse } from "next/server";
import { appelBrut, ErreurApi, libelleErreur } from "@/lib/server/backend";

/** Dossier de preuve signé (PDF) d’une obligation à une date (`GET /obligations/{key}/chain/dossier`). */
export async function GET(req: NextRequest, { params }: { params: Promise<{ cle: string }> }) {
  const { cle } = await params;
  const date = req.nextUrl.searchParams.get("date") ?? "";
  const entityId = req.nextUrl.searchParams.get("entityId") ?? "";
  try {
    const reponse = await appelBrut("GET /obligations/{key}/chain/dossier", {
      params: { key: cle },
      query: { ...(date ? { date } : {}), ...(entityId ? { entityId } : {}) } as never,
      headers: { Accept: "application/pdf, */*" },
    });
    const nom = `dossier-${cle}${date ? `-${date}` : ""}.pdf`;
    const entetes = new Headers({
      "Content-Type": reponse.headers.get("content-type") ?? "application/pdf",
      "Content-Disposition": `attachment; filename="${nom.replace(/[^\x20-\x7e]|"/g, "_")}"`,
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
