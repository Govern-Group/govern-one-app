import { type NextRequest, NextResponse } from "next/server";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";

const TAILLE_MAX = 25 * 1024 * 1024;

/**
 * Manifeste de signature : JSON collé tel quel, ou valeur base64 de l’en-tête `X-Signature-Manifest`.
 * Rend l’objet, ou `null` s’il est illisible.
 */
function lireManifeste(texte: string): Record<string, unknown> | null {
  const essais = [
    texte,
    (() => {
      try {
        return Buffer.from(texte.replace(/\s/g, ""), "base64").toString("utf8");
      } catch {
        return "";
      }
    })(),
  ];
  for (const t of essais) {
    try {
      const o = JSON.parse(t) as unknown;
      if (o && typeof o === "object" && !Array.isArray(o)) return o as Record<string, unknown>;
    } catch {
      /* essai suivant */
    }
  }
  return null;
}

/**
 * Vérification publique d’un document signé (`POST /signatures/{tenantId}/verify`) :
 * signature du manifeste et, si le document est joint, son empreinte. Route (et non action serveur)
 * pour accepter un PDF au-delà de la limite de corps des actions.
 */
export async function POST(req: NextRequest, { params }: RouteContext<"/[lang]/verification/[organisation]/verifier">) {
  const { organisation } = await params;
  const form = await req.formData();
  // Manifeste collé, ou fichier .signature.json déposé.
  const fichierManifeste = form.get("fichierManifeste");
  const texteManifeste = fichierManifeste instanceof File && fichierManifeste.size > 0 ? await fichierManifeste.text() : String(form.get("manifeste") ?? "");
  const manifest = lireManifeste(texteManifeste.trim());
  if (!manifest) return NextResponse.json({ erreur: "Manifeste illisible : collez le JSON du manifeste ou la valeur base64 de l’en-tête X-Signature-Manifest." }, { status: 400 });
  const fichier = form.get("document");
  let contentBase64: string | undefined;
  if (fichier instanceof File && fichier.size > 0) {
    if (fichier.size > TAILLE_MAX) return NextResponse.json({ erreur: "Document trop volumineux (25 Mo au plus)." }, { status: 413 });
    contentBase64 = Buffer.from(await fichier.arrayBuffer()).toString("base64");
  }
  try {
    const r = await api("POST /signatures/{tenantId}/verify", { authentifie: false, params: { tenantId: organisation }, body: { manifest, ...(contentBase64 ? { contentBase64 } : {}) } } as never);
    return NextResponse.json({ resultat: r, contenuJoint: !!contentBase64 });
  } catch (e) {
    if (e instanceof ErreurApi) return NextResponse.json({ erreur: libelleErreur(e) }, { status: e.statut });
    throw e;
  }
}
