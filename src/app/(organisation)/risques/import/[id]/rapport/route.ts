import { appelBrut, ErreurApi, libelleErreur } from "@/lib/server/backend";

/** Rapport d’erreurs CSV d’un import (formules neutralisées par l’API). */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const reponse = await appelBrut("GET /risks/imports/{importId}/report", { params: { importId: id }, headers: { Accept: "text/csv, */*" } });
    return new Response(reponse.body, {
      headers: {
        "Content-Type": reponse.headers.get("content-type") ?? "text/csv; charset=utf-8",
        "Content-Disposition": reponse.headers.get("content-disposition") ?? `attachment; filename="rapport-import-${id}.csv"`,
      },
    });
  } catch (e) {
    if (e instanceof ErreurApi) return new Response(libelleErreur(e), { status: e.statut, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    throw e;
  }
}
