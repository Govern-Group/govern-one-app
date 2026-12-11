import "server-only";
import { connection } from "next/server";
import { api } from "@/lib/server/backend";
import { getCoffrePreuves } from "./preuves-reelles";
import { getRisquesReels } from "./risques-reels";
import { getIdentiteConnectee } from "./session";
import { getTRequete } from "@/i18n/serveur";

/*
 * Recherche transverse : l’API n’a pas de moteur de recherche ; on filtre les objets
 * consultables de l’Édition (risques, actions, preuves, obligations, rapports) sur leur référence et leur intitulé.
 */

type Brut = Record<string, unknown>;
const texte = (v: unknown) => (typeof v === "string" ? v : "");
const liste = (v: unknown) => (Array.isArray(v) ? v : ((v as { items?: unknown[]; obligations?: unknown[] } | null)?.items ?? (v as { obligations?: unknown[] } | null)?.obligations ?? [])) as Brut[];

export type ResultatRecherche = { type: string; icone: string; reference: string; titre: string; detail: string; href: string };
export type GroupeResultats = { type: string; icone: string; resultats: ResultatRecherche[] };

/** Minuscules sans accents, pour comparer « échéance » et « echeance ». */
const normaliser = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

const MAX_PAR_TYPE = 20;

export async function rechercher(q: string): Promise<GroupeResultats[]> {
  const tr = await getTRequete();
  await connection();
  const termes = normaliser(q).split(/\s+/).filter(Boolean);
  if (!termes.length) return [];
  const correspond = (...champs: string[]) => {
    const texteComplet = normaliser(champs.join(" "));
    return termes.every((t) => texteComplet.includes(t));
  };
  const moi = await getIdentiteConnectee();
  const inclus = (m: string) => moi.modules.includes(m);

  const [risques, actions, coffre, obligations, rapports] = await Promise.all([
    inclus("risks") ? getRisquesReels().catch(() => []) : Promise.resolve([]),
    inclus("actions") ? (api("GET /actions") as Promise<unknown>).then(liste).catch(() => [] as Brut[]) : Promise.resolve([] as Brut[]),
    inclus("evidence") ? getCoffrePreuves().catch(() => null) : Promise.resolve(null),
    inclus("regulatory") ? (api("GET /regulatory/obligations") as Promise<unknown>).then(liste).catch(() => [] as Brut[]) : Promise.resolve([] as Brut[]),
    inclus("reporting") ? (api("GET /reports") as Promise<unknown>).then(liste).catch(() => [] as Brut[]) : Promise.resolve([] as Brut[]),
  ]);

  const groupes: GroupeResultats[] = [
    {
      type: "Risques",
      icone: "crisis_alert",
      resultats: risques
        .filter((r) => correspond(r.reference ?? "", r.libelle, r.description, r.categorieLibelle))
        .map((r) => ({ type: "Risque", icone: "crisis_alert", reference: r.reference ?? "", titre: r.libelle, detail: r.categorieLibelle, href: `/risques/${r.id}` })),
    },
    {
      type: "Actions",
      icone: "task_alt",
      resultats: actions
        .filter((a) => correspond(texte(a.reference), texte(a.title), texte(a.description)))
        .map((a) => ({
          type: "Action",
          icone: "task_alt",
          reference: texte(a.reference),
          titre: texte(a.title),
          detail: texte(a.dueDate) ? `Échéance ${texte(a.dueDate).split("-").reverse().join("/")}` : "",
          href: "/actions",
        })),
    },
    {
      type: "Preuves",
      icone: "folder_supervised",
      resultats: (coffre?.preuves ?? [])
        .filter((p) => correspond(p.reference, p.nom))
        .map((p) => ({ type: "Preuve", icone: "description", reference: p.reference, titre: p.nom, detail: tr("Déposée le {d}", { d: p.depotLe }), href: "/preuves" })),
    },
    {
      type: "Obligations",
      icone: "menu_book",
      resultats: obligations
        .filter((o) => correspond(texte(o.article), texte(o.key), texte(o.title), texte(o.statement)))
        .map((o) => ({
          type: "Obligation",
          icone: "gavel",
          reference: texte(o.article) || texte(o.key),
          titre: texte(o.title),
          detail: texte((o.pack as Brut | undefined)?.key),
          href: "/packs",
        })),
    },
    {
      type: "Rapports",
      icone: "summarize",
      resultats: rapports
        .filter((r) => correspond(texte(r.reference), texte(r.title), texte(r.templateKey)))
        .map((r) => ({ type: "Rapport", icone: "summarize", reference: texte(r.reference), titre: texte(r.title), detail: "", href: "/rapports" })),
    },
  ];
  return groupes.filter((g) => g.resultats.length).map((g) => ({ ...g, resultats: g.resultats.slice(0, MAX_PAR_TYPE) }));
}
