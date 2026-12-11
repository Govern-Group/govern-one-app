import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { relaiFichier } from "@/lib/server/relai";

type Route = Parameters<typeof relaiFichier>[0];

/** Fichiers de Gouvernance téléchargeables : liste fermée (pas de route arbitraire). */
const FICHIERS: Record<string, { route: Route; params: string[]; nom: (p: Record<string, string>) => string; type?: string }> = {
  ics: { route: "GET /governance/meetings/{id}/convocations/{version}/ics", params: ["id", "version"], nom: (p) => `convocation-${p.id}-v${p.version}.ics`, type: "text/calendar" },
  convocation: { route: "GET /governance/instance-docs/meetings/{id}/convocation", params: ["id"], nom: (p) => `convocation-${p.id}.pdf` },
  document: { route: "GET /governance/instance-docs/documents/{docId}", params: ["docId"], nom: (p) => `document-${p.docId}`, type: "application/octet-stream" },
  "pv-pdf": { route: "GET /governance/minutes/{id}/pdf", params: ["id"], nom: (p) => `proces-verbal-${p.id}.pdf` },
  "pv-docx": { route: "GET /governance/minutes/{id}/docx", params: ["id"], nom: (p) => `proces-verbal-${p.id}.docx`, type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" },
  "politique-annexe": { route: "GET /policies/{id}/versions/{v}/annexes/{n}", params: ["id", "v", "n"], nom: (p) => `annexe-${p.id}-v${p.v}-${p.n}`, type: "application/octet-stream" },
  "diffusion-export": { route: "GET /policies/distributions/{id}/export", params: ["id"], nom: (p) => `attestations-${p.id}.csv`, type: "text/csv" },
};

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const f = FICHIERS[q.get("type") ?? ""];
  if (!f) return NextResponse.json({ erreur: "Fichier inconnu." }, { status: 404 });
  const params = Object.fromEntries(f.params.map((n) => [n, q.get(n) ?? ""]));
  if (Object.values(params).some((v) => !v)) return NextResponse.json({ erreur: "Paramètres manquants." }, { status: 400 });
  return relaiFichier(f.route, params, f.nom(params), f.type);
}
