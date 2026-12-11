// Contrôle final : parcourt toutes les routes, relève les erreurs console, les pages vides
// et les liens internes cassés. Usage : node scripts/crawl-routes.mjs (avec `npm run dev` lancé).
import { chromium } from "playwright-core";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const routes = [
  "/accueil", "/packs", "/plan-conformite", "/gouvernance/instances", "/gouvernance/reunions", "/gouvernance/decisions", "/gouvernance/politiques", "/gouvernance/delegations",
  "/risques", "/risques/cartographie", "/risques/kri", "/risques/incidents", "/risques/plans", "/risques/campagnes", "/risques/R-052", "/controle-interne/tests", "/controle-interne/matrice",
  "/audits/missions", "/audits/recommandations", "/anti-corruption/declarations", "/anti-corruption/signalements",
  "/actions", "/actions/a-valider", "/actions/reports", "/actions/suivies", "/actions/cloturees",
  "/preuves", "/preuves/demandes", "/preuves/documents", "/preuves/validite", "/preuves/conservation",
  "/rapports", "/rapports/generes", "/rapports/signer", "/rapports/envois", "/rapports/journal", "/govern-ai",
  "/tiers", "/tiers/due-diligences", "/tiers/questionnaires", "/tiers/contrats", "/tiers/alertes",
  "/vie-privee", "/vie-privee/analyses-impact", "/vie-privee/demandes", "/vie-privee/violations", "/vie-privee/sous-traitants", "/vie-privee/consentements",
  "/administration/utilisateurs", "/administration/roles", "/administration/entites", "/administration/securite", "/administration/offre", "/administration/export", "/startup", "/startup/passeport",
  "/partenaire/cohortes", "/partenaire/commissions", "/externe/signalement/groupe-atlantique",
  "/externe/questionnaire/qst-orange-cloud-2025", "/profil", "/dev/composants",
];

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? "chrome" });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const liens = new Set();
const problemes = [];
for (const route of routes) {
  const erreurs = [];
  const onConsole = (m) => m.type() === "error" && erreurs.push(m.text());
  const onErr = (e) => erreurs.push(e.message);
  page.on("console", onConsole);
  page.on("pageerror", onErr);
  const rep = await page.goto(base + route, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  const texte = (await page.locator("main").first().innerText().catch(() => "")).trim();
  for (const h of await page.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href")))) {
    if (h && h.startsWith("/")) liens.add(h.split("#")[0].split("?")[0] || "/");
  }
  page.off("console", onConsole);
  page.off("pageerror", onErr);
  const etat = { route, statut: rep?.status(), caracteres: texte.length, erreurs };
  if (etat.statut !== 200 || texte.length < 200 || erreurs.length) problemes.push(etat);
  console.log(`${etat.statut} ${route} · ${texte.length} car., ${erreurs.length} erreur(s)`);
}
const casses = [];
for (const l of liens) {
  const r = await fetch(base + l, { redirect: "follow" });
  if (r.status >= 400) casses.push(`${r.status} ${l}`);
}
await browser.close();
console.log(`\nLiens internes vérifiés : ${liens.size}`);
console.log(casses.length ? `Liens cassés :\n${casses.join("\n")}` : "Aucun lien cassé.");
console.log(problemes.length ? `Problèmes :\n${JSON.stringify(problemes, null, 1)}` : "Aucune erreur console, aucune page vide.");
