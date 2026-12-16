/**
 * Récépissé de signalement en PDF, construit dans le navigateur (rien n’est envoyé au serveur).
 * Une page A4, police Helvetica standard en WinAnsi : accents français et apostrophe typographique compris.
 */

/** Caractères hors Latin-1 présents dans nos textes → octet WinAnsi. */
const WIN_ANSI: Record<string, number> = { "’": 0x92, "‘": 0x91, "“": 0x93, "”": 0x94, "…": 0x85, "–": 0x96, "—": 0x97, "€": 0x80, " ": 0xa0 };

function octets(texte: string): number[] {
  return [...texte].map((c) => {
    const code = c.charCodeAt(0);
    if (WIN_ANSI[c] !== undefined) return WIN_ANSI[c];
    return code < 256 ? code : 0x3f;
  });
}

/** Chaîne PDF littérale échappée, en octets WinAnsi. */
const litterale = (texte: string) =>
  String.fromCharCode(...octets(texte))
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");

/** Coupe un texte en lignes d’environ `max` caractères. */
function couper(texte: string, max: number) {
  const lignes: string[] = [];
  let courante = "";
  for (const mot of texte.split(" ")) {
    if ((courante + " " + mot).trim().length > max) {
      lignes.push(courante);
      courante = mot;
    } else courante = (courante + " " + mot).trim();
  }
  if (courante) lignes.push(courante);
  return lignes;
}

export type ContenuRecepisse = {
  titre: string;
  recuLe: string;
  libelleCode: string;
  code: string;
  libelleSecret: string;
  secret: string;
  avertissement: string;
  suite: string[];
};

export function recepissePdf(c: ContenuRecepisse): Blob {
  const flux: string[] = ["BT"];
  let y = 780;
  const ecrire = (texte: string, police: "F1" | "F2" | "F3", taille: number, ecart: number) => {
    flux.push(`/${police} ${taille} Tf 1 0 0 1 56 ${y} Tm (${litterale(texte)}) Tj`);
    y -= ecart;
  };
  ecrire(c.titre, "F2", 20, 26);
  ecrire(c.recuLe, "F1", 11, 40);
  ecrire(c.libelleCode, "F1", 10, 18);
  ecrire(c.code, "F3", 18, 34);
  ecrire(c.libelleSecret, "F1", 10, 18);
  ecrire(c.secret, "F3", 18, 40);
  for (const l of couper(c.avertissement, 90)) ecrire(l, "F1", 10, 15);
  y -= 15;
  for (const l of c.suite) for (const s of couper(l, 90)) ecrire(s, "F1", 10, 15);
  flux.push("ET");
  const contenu = flux.join("\n");

  const objets = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R >> >> /Contents 7 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>",
    `<< /Length ${contenu.length} >>\nstream\n${contenu}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const positions: number[] = [];
  objets.forEach((o, i) => {
    positions.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objets.length + 1}\n0000000000 65535 f \n${positions.map((p) => `${String(p).padStart(10, "0")} 00000 n \n`).join("")}`;
  pdf += `trailer\n<< /Size ${objets.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  // Chaque caractère de `pdf` est déjà un octet (0–255) : on l’écrit tel quel.
  return new Blob([Uint8Array.from(pdf, (ch) => ch.charCodeAt(0))], { type: "application/pdf" });
}
