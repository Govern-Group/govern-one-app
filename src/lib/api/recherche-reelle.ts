import "server-only";
import { connection } from "next/server";
import { api } from "@/lib/server/backend";
import { getCoffrePreuves } from "./preuves-reelles";
import { getRisquesReels } from "./risques-reels";
import { correspond } from "@/features/recherche/index-pages";
import type { ResultatObjet } from "./recherche-types";
import { getTRequete } from "@/i18n/serveur";

/*
 * Recherche transverse : l’API n’a pas de moteur de recherche ; on filtre les objets
 * consultables de l’Édition (risques, actions, preuves, obligations, rapports) sur leur référence et leur intitulé.
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");
const liste = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[]; obligations?: unknown[] } | null)?.items ?? (v as { obligations?: unknown[] } | null)?.obligations ?? [])) as Brut[];

const MAX_PAR_TYPE = 20;
const date = (v: unknown) => texte(v).slice(0, 10).split("-").reverse().join("/");

/** Objets réels correspondant à tous les termes, limités à 20 par famille ; seuls les modules de l’offre sont interrogés. */
export async function rechercherReel(termes: string[], modules: string[]): Promise<ResultatObjet[]> {
  const tr = await getTRequete();
  await connection();
  if (!termes.length) return [];
  const ok = (...champs: string[]) => correspond(termes, ...champs);
  const inclus = (m: string) => modules.includes(m);

  const [risques, actions, coffre, obligations, rapports] = await Promise.all([
    inclus("risks") ? getRisquesReels().catch(() => []) : Promise.resolve([]),
    inclus("actions") ? (api("GET /actions") as Promise<unknown>).then(liste).catch(() => [] as Brut[]) : Promise.resolve([] as Brut[]),
    inclus("evidence") ? getCoffrePreuves().catch(() => null) : Promise.resolve(null),
    inclus("regulatory") ? (api("GET /regulatory/obligations") as Promise<unknown>).then(liste).catch(() => [] as Brut[]) : Promise.resolve([] as Brut[]),
    inclus("reporting") ? (api("GET /reports") as Promise<unknown>).then(liste).catch(() => [] as Brut[]) : Promise.resolve([] as Brut[]),
  ]);

  const familles: ResultatObjet[][] = [
    risques
      .filter((r) => ok(r.reference ?? "", r.libelle, r.description, r.categorieLibelle))
      .map((r) => ({ type: "Risques", icone: "crisis_alert", reference: r.reference ?? "", titre: r.libelle, detail: r.categorieLibelle, chemin: "Risques › Registre des risques", module: "Risques", href: `/risques/${r.id}` })),
    actions
      .filter((a) => ok(texte(a.reference), texte(a.title), texte(a.description)))
      .map((a) => ({
        type: "Actions",
        icone: "task_alt",
        reference: texte(a.reference),
        titre: texte(a.title),
        detail: texte(a.description).slice(0, 160),
        statut: texte(a.dueDate) ? tr("Échéance {d}", { d: date(a.dueDate) }) : undefined,
        chemin: "Mes actions",
        module: "Mes actions",
        href: "/actions",
      })),
    (coffre?.preuves ?? [])
      .filter((p) => ok(p.reference, p.nom))
      .map((p) => ({ type: "Preuves", icone: "description", reference: p.reference, titre: p.nom, detail: tr("Déposée le {d}", { d: p.depotLe }), chemin: "Preuves & documents › Coffre de preuves", module: "Preuves & documents", href: "/preuves" })),
    obligations
      .filter((o) => ok(texte(o.article), texte(o.key), texte(o.title), texte(o.statement)))
      .map((o) => ({
        type: "Obligations",
        icone: "gavel",
        reference: texte(o.article) || texte(o.key),
        titre: texte(o.title),
        detail: texte(o.statement).slice(0, 160),
        chemin: `Packs réglementaires${texte((o.pack as Brut | undefined)?.key) ? ` › ${texte((o.pack as Brut).key)}` : ""}`,
        module: "Packs réglementaires",
        href: "/packs",
      })),
    rapports
      .filter((r) => ok(texte(r.reference), texte(r.title), texte(r.templateKey)))
      .map((r) => ({ type: "Rapports", icone: "summarize", reference: texte(r.reference), titre: texte(r.title), chemin: "Rapports › Rapports générés", module: "Rapports", href: "/rapports/generes" })),
  ];
  return familles.flatMap((f) => f.slice(0, MAX_PAR_TYPE));
}
