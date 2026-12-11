import { NextResponse } from "next/server";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";
import type { UserView } from "@/types/api.gen";

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));
const MAX_ENTREES = 10_000;

/** Cellule CSV (séparateur « ; », guillemets doublés, neutralisation des formules). */
function cellule(v: unknown) {
  let s = texte(v);
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Export CSV du journal d’audit (`GET /audit-logs`, paginé par `beforeSeq`) : le jeton reste côté serveur. */
export async function GET() {
  try {
    const utilisateurs = await api("GET /users").catch(() => [] as UserView[]);
    const nom = (id: string) => utilisateurs.find((u) => u._id === id)?.name ?? id;
    const entrees: Brut[] = [];
    let avant: number | undefined;
    while (entrees.length < MAX_ENTREES) {
      const page = (await api("GET /audit-logs", { query: { limit: 200, ...(avant ? { beforeSeq: avant } : {}) } })) as unknown;
      const lot = (Array.isArray(page) ? page : []) as Brut[];
      if (!lot.length) break;
      entrees.push(...lot);
      const plusPetit = Math.min(...lot.map((e) => Number(e.seq)).filter(Number.isFinite));
      if (!Number.isFinite(plusPetit) || plusPetit <= 1 || plusPetit === avant) break;
      avant = plusPetit;
    }
    const entete = ["N°", "Date (UTC)", "Acteur", "Action", "Objet", "Référence", "Résultat", "Motif", "Adresse IP", "Empreinte"];
    const lignes = entrees.map((e) => {
      const acteur = (e.actor ?? {}) as Brut;
      const cible = (e.target ?? {}) as Brut;
      return [
        e.seq,
        e.at,
        acteur.userId ? nom(texte(acteur.userId)) : texte(acteur.type),
        e.action,
        cible.type,
        cible.reference ?? cible.id,
        e.outcome === "denied" ? "refusé" : "réussi",
        e.reason,
        texte(e.sourceIp).replace(/^::ffff:/, ""),
        e.hash,
      ]
        .map(cellule)
        .join(";");
    });
    // BOM UTF-8 : accents corrects à l’ouverture dans Excel.
    const corps = `﻿${[entete.join(";"), ...lignes].join("\r\n")}\r\n`;
    const date = new Date().toISOString().slice(0, 10);
    return new NextResponse(corps, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="journal-audit-${date}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    if (e instanceof ErreurApi) return NextResponse.json({ erreur: libelleErreur(e) }, { status: e.statut });
    throw e;
  }
}
