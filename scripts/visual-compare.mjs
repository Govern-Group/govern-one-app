// Comparaison visuelle d'un écran avec sa maquette Stitch.
// Usage : node scripts/visual-compare.mjs <slug> <route> [largeur=1280] [hauteurTranche=1000]
// Prérequis : `npm run dev` lancé (BASE_URL, par défaut http://localhost:3000).
// Produit dans .captures/<slug>/ : mine.png (capture pleine page) et cmp-N.png
// (tranches côte à côte : maquette à gauche, implémentation à droite).
import { chromium } from "playwright-core";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";

const [slug, routeArg, largeurArg, trancheArg] = process.argv.slice(2);
// La route peut être donnée sans « / » initial (Git Bash réécrit les chemins absolus).
const route = routeArg && !routeArg.startsWith("/") ? "/" + routeArg : routeArg;
if (!slug || !route) {
  console.error("Usage : node scripts/visual-compare.mjs <slug> <route> [largeur] [hauteurTranche]");
  process.exit(1);
}
const largeur = Number(largeurArg ?? 1280);
const tranche = Number(trancheArg ?? 1000);
const base = process.env.BASE_URL ?? "http://localhost:3000";
const sortie = path.join(".captures", slug);
mkdirSync(sortie, { recursive: true });

const ref = readFileSync(path.join("design", "screens", slug, "screen.png"));
const refW = ref.readUInt32BE(16);
const refH = ref.readUInt32BE(20);
const refHauteur = Math.round((refH * largeur) / refW);

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? "chrome" });
const page = await browser.newPage({ viewport: { width: largeur, height: 900 } });
const erreurs = [];
page.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));
page.on("pageerror", (e) => erreurs.push(e.message));
await page.goto(base + route, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(400);
const minePath = path.join(sortie, "mine.png");
await page.screenshot({ path: minePath, fullPage: true });
const mine = readFileSync(minePath);
const mineH = mine.readUInt32BE(20);

const hauteur = Math.max(refHauteur, mineH);
const n = Math.ceil(hauteur / tranche);
const cmp = await browser.newPage({ viewport: { width: largeur * 2 + 16, height: tranche } });
const b64 = (buf) => "data:image/png;base64," + buf.toString("base64");
for (let i = 0; i < n; i++) {
  const y = i * tranche;
  await cmp.setContent(`<html><body style="margin:0;display:flex;gap:16px;background:#f0f">
    <div style="width:${largeur}px;height:${tranche}px;background:url(${b64(ref)}) 0 -${y}px / ${largeur}px ${refHauteur}px no-repeat #ccc"></div>
    <div style="width:${largeur}px;height:${tranche}px;background:url(${b64(mine)}) 0 -${y}px / ${largeur}px ${mineH}px no-repeat #ccc"></div>
  </body></html>`);
  await cmp.screenshot({ path: path.join(sortie, `cmp-${i + 1}.png`) });
}
await browser.close();
console.log(JSON.stringify({ slug, route, maquette: { hauteur: refHauteur }, capture: { hauteur: mineH }, tranches: n, erreurs }, null, 1));
