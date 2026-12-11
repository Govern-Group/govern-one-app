import "server-only";
import { actionsOperationnelles } from "@/mocks/data/actions";
import { bibliothequePreuves } from "@/mocks/data/preuves";
import { apercuRapport } from "@/mocks/data/rapports";
import { registreTiers } from "@/mocks/data/tiers";
import { viePrivee } from "@/mocks/data/vie-privee";
import { ongletsViePrivee } from "@/mocks/data/vie-privee-onglets";
import { correspond } from "@/features/recherche/index-pages";
import type { ResultatObjet } from "./recherche-types";
import { getRisques } from "./risques";

/** Recherche sur les données de démonstration : mêmes familles et même forme que la recherche réelle. */
export async function rechercherDemo(
  termes: string[],
): Promise<ResultatObjet[]> {
  const risques = await getRisques();
  const ok = (...champs: (string | undefined)[]) =>
    correspond(termes, ...champs);
  return [
    ...risques
      .filter((r) => ok(r.reference ?? r.id, r.libelle, r.categorieLibelle))
      .map((r) => ({
        type: "Risques",
        icone: "crisis_alert",
        reference: r.reference ?? r.id,
        titre: r.libelle,
        detail: r.categorieLibelle,
        chemin: "Risques › Registre des risques",
        module: "Risques",
        href: `/risques/${r.id}`,
      })),
    ...actionsOperationnelles
      .filter((a) =>
        ok(a.id, a.titre, a.titreCourt, a.responsable, a.objet.libelle),
      )
      .map((a) => ({
        type: "Actions",
        icone: "task_alt",
        reference: a.id,
        titre: a.titreCourt ?? a.titre,
        detail: `${a.responsable} · ${a.objet.libelle}`,
        statut: a.echeance,
        chemin: "Mes actions",
        module: "Mes actions",
        href: a.onglets.includes("cloturees")
          ? "/actions/cloturees"
          : a.onglets.includes("a-valider")
            ? "/actions/a-valider"
            : "/actions",
      })),
    ...bibliothequePreuves.pieces
      .filter((p) => ok(p.id, p.nom, p.type))
      .map((p) => ({
        type: "Preuves",
        icone: "description",
        reference: p.id,
        titre: p.nom,
        detail: `${p.type} · ${p.version}`,
        chemin: "Preuves & documents › Coffre de preuves",
        module: "Preuves & documents",
        href: "/preuves",
      })),
    ...registreTiers.tiers
      .filter((x) => ok(x.id, x.numero, x.nom, x.service, x.type))
      .map((x) => ({
        type: "Tiers",
        icone: "supervised_user_circle",
        reference: x.id,
        titre: x.nom,
        detail: x.service,
        chemin: "Tiers › Registre des tiers",
        module: "Tiers",
        href: "/tiers",
      })),
    ...viePrivee.traitements
      .filter((x) => ok(x.id, x.nom, x.finalite, x.responsable))
      .map((x) => ({
        type: "Traitements",
        icone: "folder_special",
        reference: x.id,
        titre: x.nom,
        detail: `${x.finalite} · ${x.responsable}`,
        chemin: "Vie privée › Registre des traitements",
        module: "Vie privée",
        href: "/vie-privee",
      })),
    ...viePrivee.demandes
      .filter((x) => ok(x.id, x.objet, x.demandeur))
      .map((x) => ({
        type: "Demandes des personnes",
        icone: "person_search",
        reference: x.id,
        titre: x.objet,
        detail: x.demandeur,
        statut: x.echeance,
        chemin: "Vie privée › Demandes des personnes",
        module: "Vie privée",
        href: "/vie-privee/demandes",
      })),
    ...[
      {
        ref: viePrivee.violation.id,
        titre: viePrivee.violation.description,
        statut: "En cours",
      },
      ...ongletsViePrivee.violationsCloses.map((v) => ({
        ref: v.ref,
        titre: v.titre,
        statut: "Clôturée",
      })),
    ]
      .filter((v) => ok(v.ref, v.titre, "violation"))
      .map((v) => ({
        type: "Violations",
        icone: "gpp_maybe",
        reference: v.ref,
        titre: v.titre,
        statut: v.statut,
        chemin: "Vie privée › Violations de données",
        module: "Vie privée",
        href: "/vie-privee/violations",
      })),
    ...apercuRapport.modeles
      .filter((m) => ok(m.id, m.titre, m.description, m.reference, m.domaine))
      .map((m) => ({
        type: "Rapports",
        icone: "summarize",
        reference: m.id,
        titre: m.titre,
        detail: m.description,
        chemin: "Rapports › Modèles de rapport",
        module: "Rapports",
        href: "/rapports",
      })),
  ];
}
