import type { NextRequest } from "next/server";
import { relaiFichier } from "@/lib/server/relai";

/** PDF scellé d’un rapport d’audit (niveau de diffusion intégral). */
export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return relaiFichier("GET /audits/reports/{id}/pdf", { id }, `rapport-audit-${id}.pdf`);
}
