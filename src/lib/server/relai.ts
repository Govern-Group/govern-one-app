import "server-only";
import { NextResponse } from "next/server";
import { appelBrut, ErreurApi, libelleErreur } from "@/lib/server/backend";

type Route = Parameters<typeof appelBrut>[0];

/** Relaie un fichier de l’API (PDF scellé, export) : le jeton reste côté serveur, les en-têtes d’intégrité sont conservés. */
export async function relaiFichier(route: Route, params: Record<string, string>, nom: string, type = "application/pdf", query?: Record<string, string>) {
  try {
    const reponse = await appelBrut(route, { params, query, headers: { Accept: `${type}, */*` } } as never);
    const entetes = new Headers({
      "Content-Type": reponse.headers.get("content-type") ?? type,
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
