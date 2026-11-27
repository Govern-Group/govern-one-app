import { appelBrut, ErreurApi, libelleErreur } from "@/lib/server/backend";

/** Gabarit XLSX d’import du registre des risques (`GET /risks/imports/template`). */
export async function GET() {
  try {
    const reponse = await appelBrut("GET /risks/imports/template", { headers: { Accept: "*/*" } });
    return new Response(reponse.body, {
      headers: {
        "Content-Type": reponse.headers.get("content-type") ?? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": reponse.headers.get("content-disposition") ?? 'attachment; filename="gabarit-import-risques.xlsx"',
      },
    });
  } catch (e) {
    if (e instanceof ErreurApi) return new Response(libelleErreur(e), { status: e.statut, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    throw e;
  }
}
