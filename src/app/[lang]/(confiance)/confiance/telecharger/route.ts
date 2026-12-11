import { type NextRequest, NextResponse } from "next/server";
import { appelBrut, ErreurApi, libelleErreur } from "@/lib/server/backend";

/**
 * Téléchargement d’un document du Trust Center par lien signé (`GET /trust/download`) :
 * PDF filigrané au nom de l’évaluateur, reprise par plages (Range) relayée.
 */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const query = Object.fromEntries(["sig", "exp", "d", "r"].map((k) => [k, q.get(k) ?? ""]));
  if (!query.sig || !query.exp) return NextResponse.json({ erreur: "Lien incomplet." }, { status: 400 });
  const plage = req.headers.get("range");
  try {
    const reponse = await appelBrut("GET /trust/download", { authentifie: false, query, headers: { Accept: "application/pdf, */*", ...(plage ? { Range: plage } : {}) } } as never);
    const entetes = new Headers({ "Content-Type": reponse.headers.get("content-type") ?? "application/pdf", "Cache-Control": "no-store" });
    for (const h of ["content-disposition", "content-length", "content-range", "accept-ranges"]) {
      const v = reponse.headers.get(h);
      if (v) entetes.set(h, v);
    }
    if (!entetes.has("content-disposition")) entetes.set("Content-Disposition", 'attachment; filename="document-govern-one.pdf"');
    return new NextResponse(reponse.body, { status: reponse.status, headers: entetes });
  } catch (e) {
    if (e instanceof ErreurApi) {
      const message = e.statut === 410 ? "Lien expiré ou accès révoqué : générez un nouveau lien depuis votre espace." : libelleErreur(e);
      return NextResponse.json({ erreur: message }, { status: e.statut });
    }
    throw e;
  }
}
