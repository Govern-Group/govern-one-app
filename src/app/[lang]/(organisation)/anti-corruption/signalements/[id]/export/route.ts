import { type NextRequest, NextResponse } from "next/server";
import { appelBrut, ErreurApi, libelleErreur } from "@/lib/server/backend";

/**
 * Export d’un signalement (formulaire POST, motif dans le corps) : interdit par défaut, réservé à l’instructeur
 * du dossier qui détient la permission d’export ; journalisé par l’API avant la remise.
 */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const reason = String((await req.formData()).get("reason") ?? "").trim();
  if (reason.length < 20) return NextResponse.json({ erreur: "Motif de 20 caractères au moins." }, { status: 400 });
  try {
    const reponse = await appelBrut("POST /whistleblowing/reports/{id}/export", { params: { id }, body: { reason } } as never);
    const nom = `signalement-${id}.json`;
    return new NextResponse(reponse.body, {
      status: 200,
      headers: {
        "Content-Type": reponse.headers.get("content-type") ?? "application/json",
        "Content-Disposition": `attachment; filename="${nom}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    if (e instanceof ErreurApi) return NextResponse.json({ erreur: libelleErreur(e) }, { status: e.statut });
    throw e;
  }
}
