import type { NextRequest } from "next/server";
import { relaiFichier } from "@/lib/server/relai";

/** Certificat de destruction signé d’un signalement. */
export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return relaiFichier("GET /whistleblowing/reports/{id}/certificate", { id }, `certificat-destruction-${id}.json`, "application/json");
}
