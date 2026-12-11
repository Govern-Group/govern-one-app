"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import type { ControleInterneApi, LigneMatrice } from "@/lib/api/controle-interne-reel";
import { Vide } from "@/features/commun/blocs-module";
import { CARTE_G, Indicateur, PremiersPas, PucesFiltre, TITRE_G } from "@/features/gouvernance/elements-api";
import { CarteAnneau, EFFICACITE, Recherche } from "./elements-ci";
import { useT } from "@/i18n/client";

type Couverture = "couverte" | "partielle" | "non-testee" | "aucune";
type Filtre = "toutes" | "aucune" | "a-renforcer";

/** Couverture d’un risque : au moins un contrôle efficace, des contrôles testés mais insuffisants, non testés, ou aucun. */
const couverture = (l: LigneMatrice): Couverture => {
  if (!l.controles.length) return "aucune";
  if (l.controles.some((c) => c.efficacite === "effective")) return "couverte";
  if (l.controles.every((c) => c.efficacite === "untested")) return "non-testee";
  return "partielle";
};
const COUVERTURE: Record<Couverture, { libelle: string; icone: string; classe: string }> = {
  couverte: { libelle: "Couvert", icone: "check_circle", classe: "bg-success-tint text-success" },
  partielle: { libelle: "Partiel", icone: "error", classe: "bg-warning-tint text-warning" },
  "non-testee": { libelle: "Non testé", icone: "help", classe: "bg-surface-container-high text-on-surface-variant" },
  aucune: { libelle: "Non couvert", icone: "cancel", classe: "bg-danger-tint text-danger" },
};

export function MatriceApi({ donnees }: { donnees: ControleInterneApi }) {
  const t = useT();
  const { matrice, anomalies } = donnees;
  const [filtre, setFiltre] = useState<Filtre>("toutes");
  const [q, setQ] = useState("");

  if (!matrice.length)
    return (
      <PremiersPas
        icone="grid_on"
        titre="La matrice se remplit avec vos liens"
        texte="Chaque risque de l’entité apparaît ici avec les contrôles qui le couvrent. Les risques sans contrôle remontent en anomalies."
        etapes={[
          ["Identifier les risques", "Dans le registre des risques."],
          ["Créer des contrôles", "Ou accepter des recommandations."],
          ["Lier", "Le risque couvert, depuis la fiche du contrôle."],
          ["Tester", "L’efficacité colore la matrice."],
        ]}
      />
    );

  const couverts = matrice.filter((l) => couverture(l) === "couverte").length;
  const avecControle = matrice.filter((l) => l.controles.length).length;
  const m = q.trim().toLowerCase();
  const visibles = matrice.filter((l) => {
    const c = couverture(l);
    if (filtre === "aucune" && c !== "aucune") return false;
    if (filtre === "a-renforcer" && (c === "couverte" || c === "aucune")) return false;
    return !m || [l.reference, l.risque, ...l.controles.map((x) => x.reference)].some((v) => v.toLowerCase().includes(m));
  });

  const listesAnomalies = [
    { icone: "warning", titre: "Risques sans contrôle", n: anomalies.risquesSansControle.length, liste: anomalies.risquesSansControle, ton: "danger" as const },
    {
      icone: "gpp_bad",
      titre: "Contrôles clés non efficaces",
      n: anomalies.clesNonEfficaces.length,
      liste: anomalies.clesNonEfficaces.map((x) => `${x.reference} (${t(EFFICACITE[x.efficacite].libelle).toLowerCase()})`),
      ton: "warning" as const,
    },
    { icone: "link_off", titre: "Contrôles liés à aucun risque", n: anomalies.controlesSansRisque.length, liste: anomalies.controlesSansRisque, ton: "muted" as const },
  ];
  const TEINTE = {
    danger: "border-danger-line bg-danger-tint text-danger",
    warning: "border-warning-line bg-warning-tint text-warning",
    muted: "border-line bg-surface-container-low text-on-surface-variant",
  };

  return (
    <>
      <div className="grid gap-space-md sm:grid-cols-2 xl:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <CarteAnneau pct={(couverts / matrice.length) * 100} titre="Risques couverts par un contrôle efficace" detail={t("{a} sur {b} risques", { a: couverts, b: matrice.length })} />
        <Indicateur icone="link" valeur={avecControle} libelle="Risques avec au moins un contrôle" ton="forest" />
        <Indicateur icone="warning" valeur={anomalies.risquesSansControle.length} libelle="Risques sans contrôle" ton="danger" />
        <Indicateur icone="gpp_bad" valeur={anomalies.clesNonEfficaces.length} libelle="Contrôles clés non efficaces" ton="warning" />
      </div>

      <div className="grid items-start gap-space-lg xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className={cn(CARTE_G, "overflow-hidden")}>
          <div className="flex flex-wrap items-center gap-space-sm px-space-lg py-space-md">
            <PucesFiltre<Filtre>
              label={t("Filtrer la matrice")}
              actif={filtre}
              choisir={setFiltre}
              options={[
                { id: "toutes", libelle: "Tous les risques", n: matrice.length },
                { id: "aucune", libelle: "Non couverts", n: matrice.filter((l) => couverture(l) === "aucune").length },
                { id: "a-renforcer", libelle: "À renforcer", n: matrice.filter((l) => ["partielle", "non-testee"].includes(couverture(l))).length },
              ]}
            />
            <span className="flex-1" />
            <Recherche valeur={q} changer={setQ} placeholder="Risque ou contrôle…" />
          </div>
          <div className="flex flex-wrap gap-space-md px-space-lg pb-space-sm text-label-sm text-on-surface-variant">
            {(["effective", "partially-effective", "ineffective", "untested"] as const).map((e) => (
              <span key={e} className="inline-flex items-center gap-1">
                <span className={cn("h-2 w-2 rounded-sm", EFFICACITE[e].point)} />
                {t(EFFICACITE[e].libelle)}
              </span>
            ))}
          </div>
          {visibles.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px]">
                <thead>
                  <tr className="bg-surface-container-low text-left text-label-sm uppercase tracking-wide text-on-surface-variant">
                    <th className="px-space-md py-space-sm font-semibold">{t("Risque")}</th>
                    <th className="px-space-md py-space-sm font-semibold">{t("Contrôles")}</th>
                    <th className="w-36 px-space-md py-space-sm font-semibold">{t("Couverture")}</th>
                  </tr>
                </thead>
                <tbody>
                  {visibles.map((l) => {
                    const c = COUVERTURE[couverture(l)];
                    return (
                      <tr key={l.risqueId} className={cn("border-t border-line/60 text-body-sm", !l.controles.length && "bg-danger-tint/40")}>
                        <td className="px-space-md py-space-sm">
                          <p className="tabular text-label-sm text-on-surface-variant">{l.reference}</p>
                          <p className="font-semibold text-ink">{l.risque || "–"}</p>
                        </td>
                        <td className="px-space-md py-space-sm">
                          {l.controles.length ? (
                            <span className="flex flex-wrap gap-1.5">
                              {l.controles.map((x) => (
                                <span
                                  key={x.id}
                                  title={t(EFFICACITE[x.efficacite].libelle)}
                                  className={cn("tabular inline-flex items-center gap-1 rounded-md border-l-[3px] px-2 py-0.5 text-label-sm font-semibold text-ink", EFFICACITE[x.efficacite].puce)}
                                >
                                  {x.estCle && <span className="material-symbols-outlined text-[13px]">key</span>}
                                  {x.reference}
                                </span>
                              ))}
                            </span>
                          ) : (
                            <span className="text-label-sm italic text-danger">{t("Aucun contrôle")}</span>
                          )}
                        </td>
                        <td className="px-space-md py-space-sm">
                          <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-label-sm font-semibold", c.classe)}>
                            <span className="material-symbols-outlined text-[14px]">{c.icone}</span>
                            {t(c.libelle)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-space-lg pb-space-lg">
              <Vide>{t("Aucun risque ne correspond à ces critères.")}</Vide>
            </div>
          )}
        </section>

        <aside className={cn(CARTE_G, "p-space-lg")}>
          <h2 className={TITRE_G}>{t("Anomalies")}</h2>
          <p className="text-label-sm text-on-surface-variant">{t("Calculées à chaque lecture de la matrice.")}</p>
          <ul className="mt-space-md flex flex-col gap-space-sm">
            {listesAnomalies.map((a) => (
              <li key={a.titre} className={cn("rounded-xl border px-space-md py-space-sm", a.n ? TEINTE[a.ton] : TEINTE.muted)}>
                <div className="flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-icon-sm">{a.icone}</span>
                  <span className="flex-1 text-body-sm font-semibold text-ink">{t(a.titre)}</span>
                  <span className="tabular text-body-lg font-bold">{a.n}</span>
                </div>
                <p className="tabular mt-1 text-label-sm text-on-surface-variant">{a.n ? a.liste.slice(0, 6).join(", ") + (a.n > 6 ? "…" : "") : t("Aucune.")}</p>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </>
  );
}
