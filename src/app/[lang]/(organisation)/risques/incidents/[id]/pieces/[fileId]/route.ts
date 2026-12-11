import { appelBrut, ErreurApi, libelleErreur } from "@/lib/server/backend";

/** Télécharger une pièce jointe d’incident (lecture journalisée par l’API). */
export async function GET(_: Request, { params }: { params: Promise<{ id: string; fileId: string }> }) {
  const { id, fileId } = await params;
  try {
    const reponse = await appelBrut("GET /incidents/{id}/attachments/{fileId}", { params: { id, fileId }, headers: { Accept: "*/*" } });
    return new Response(reponse.body, {
      headers: {
        "Content-Type": reponse.headers.get("content-type") ?? "application/octet-stream",
        "Content-Disposition": reponse.headers.get("content-disposition") ?? `attachment; filename="piece-${fileId}"`,
      },
    });
  } catch (e) {
    if (e instanceof ErreurApi) return new Response(libelleErreur(e), { status: e.statut, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    throw e;
  }
}
