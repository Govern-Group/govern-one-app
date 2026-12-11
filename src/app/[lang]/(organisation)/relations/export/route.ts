import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { relaiFichier } from "@/lib/server/relai";

/** Export CSV de la liste de relations affichée (même filtre de visibilité que la carte). */
export async function GET(req: NextRequest) {
  const center = req.nextUrl.searchParams.get("center") ?? "";
  if (!center) return NextResponse.json({ erreur: "Objet central requis." }, { status: 400 });
  return relaiFichier("GET /relations-map/export", {}, "relations.csv", "text/csv", { center, depth: req.nextUrl.searchParams.get("depth") ?? "2" });
}
