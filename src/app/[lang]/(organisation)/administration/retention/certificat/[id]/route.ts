import { type NextRequest, NextResponse } from "next/server";
import { appelBrut, ErreurApi, libelleErreur } from "@/lib/server/backend";

/** Certificat de purge signé d’une liste (compteurs, validateurs, politique, avis ; jamais le contenu), téléchargé tel que l’API le signe. */
export async function GET(_requete: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const reponse = await appelBrut("GET /retention/purge-lists/{id}/certificate", { params: { id } });
    const type = reponse.headers.get("content-type") ?? "application/json";
    const extension = type.includes("pdf") ? "pdf" : type.includes("json") ? "json" : "txt";
    const entetes = new Headers({
      "Content-Type": type,
      "Content-Disposition": reponse.headers.get("content-disposition") ?? `attachment; filename="certificat-purge-${id}.${extension}"`,
      "Cache-Control": "no-store",
    });
    for (const [nom, valeur] of reponse.headers) if (/^x-(content|signature|audit)/i.test(nom)) entetes.set(nom, valeur);
    return new NextResponse(reponse.body, { headers: entetes });
  } catch (e) {
    if (e instanceof ErreurApi) return NextResponse.json({ erreur: libelleErreur(e) }, { status: e.statut });
    throw e;
  }
}
