// TEMP — lecture brute de l'API pour le câblage ; à supprimer.
import { appelBrut, ErreurApi } from "@/lib/server/backend";

export async function GET(req: Request) {
  const p = new URL(req.url).searchParams.get("p") ?? "/";
  const [chemin, qs] = p.split("?");
  const query = Object.fromEntries(new URLSearchParams(qs ?? ""));
  try {
    const r = await appelBrut(`GET ${chemin}` as never, { query } as never);
    return new Response(await r.text(), { headers: { "Content-Type": "application/json" } });
  } catch (e) {
    if (e instanceof ErreurApi) return Response.json({ statut: e.statut, details: e.details }, { status: 200 });
    throw e;
  }
}
