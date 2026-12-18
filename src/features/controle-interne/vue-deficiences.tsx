"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import type { ControleInterneApi, DeficienceApi } from "@/lib/api/controle-interne-reel";
import { Op } from "@/features/commun/operation-champs";
import { Panneau, usePanneau } from "@/features/commun/panneau";
import { FicheBrute } from "@/features/commun/fiche-brute";
import { Vide } from "@/features/commun/blocs-module";
import { CARTE_G, Indicateur, PremiersPas, PucesFiltre, TITRE_G } from "@/features/gouvernance/elements-api";
import { CarteAnneau, GRAVITES, jourFr, libelle, Recherche, SOURCES } from "./elements-ci";
import * as A from "./actions-controle";
import { useT } from "@/i18n/client";

type Filtre = "ouvertes" | "graves" | "sans-action" | "closes";
const ETAPES = ["Déclarée", "Qualifiée", "En correction", "Re-test", "Clôturée"];
const close = (d: DeficienceApi) => d.statut === "closed" || d.statut === "accepted";
const grave = (d: DeficienceApi) => d.gravite === "high" || d.gravite === "critical";
/** Étape atteinte (1 à 5) d’après le statut, les actions liées et le re-test. */
const etape = (d: DeficienceApi) => (close(d) ? 5 : d.aRetest || d.retest ? 4 : d.actions.length ? 3 : d.statut !== "open" || (d.cause && d.recommandation) ? 2 : 1);
const GRAVITE: Record<string, { classe: string; bord: string }> = {
  critical: { classe: "bg-danger-tint text-danger", bord: "border-l-danger" },
  high: { classe: "bg-danger-tint text-danger", bord: "border-l-danger" },
  medium: { classe: "bg-warning-tint text-warning", bord: "border-l-warning" },
  low: { classe: "bg-surface-container-high text-on-surface-variant", bord: "border-l-outline-variant" },
};

function Declarer({ donnees }: { donnees: ControleInterneApi }) {
  return (
    <Op
      op="deficience-declarer"
      titre="Déclarer une déficience"
      icone="add"
      principal
      desactive={!donnees.controles.length}
      envoi="Déclarer la déficience"
      action={A.declarerDeficience}
      etapes={[
        {
          id: "constat",
          label: "Constat",
          description: "Le contrôle défaillant, d’où vient le constat et sa gravité.",
          champs: [
            {
              nom: "controlId",
              label: "Contrôle",
              type: "choix",
              requis: true,
              options: [{ value: "", label: "Choisir" }, ...donnees.controles.map((c) => ({ value: c.id, label: `${c.cle ? `${c.cle} · ` : ""}${c.titre}` }))],
            },
            { nom: "title", label: "Intitulé", requis: true },
            {
              nom: "source",
              label: "Origine",
              type: "choix",
              demi: true,
              options: [
                { value: "audit", label: "Audit" },
                { value: "self-assessment", label: "Auto-évaluation" },
              ],
            },
            { nom: "severity", label: "Gravité", type: "choix", options: GRAVITES, defaut: "medium", demi: true },
          ],
        },
        {
          id: "analyse",
          label: "Analyse",
          description: "Facultatif à ce stade : la qualification peut se faire ensuite.",
          champs: [
            { nom: "cause", label: "Cause", type: "zone" },
            { nom: "recommendation", label: "Recommandation", type: "zone" },
          ],
        },
      ]}
    />
  );
}

export function ActionsDeficiences({ donnees }: { donnees: ControleInterneApi }) {
  return <Declarer donnees={donnees} />;
}

export function DeficiencesApi({ donnees }: { donnees: ControleInterneApi }) {
  const t = useT();
  const { deficiences, controles } = donnees;
  const [filtre, setFiltre] = useState<Filtre>("ouvertes");
  const [q, setQ] = useState("");
  const [choisie, setChoisie] = useState<DeficienceApi | null>(null);
  const panneau = usePanneau(A.lireDeficience);
  const ctrl = (id: string) => controles.find((c) => c.id === id);

  if (!deficiences.length)
    return (
      <PremiersPas
        icone="report"
        titre="Aucune déficience"
        texte="Une déficience naît d’un test inefficace, d’un constat d’audit ou d’une auto-évaluation. Elle se qualifie, se corrige, puis se re-teste avant sa clôture."
        etapes={[
          ["Déclarer", "Contrôle concerné et origine."],
          ["Qualifier", "Gravité, cause, recommandation."],
          ["Corriger", "Action corrective liée."],
          ["Re-tester", "Clôture sur preuve du re-test."],
        ]}
        action={<Declarer donnees={donnees} />}
      />
    );

  const ouvertes = deficiences.filter((d) => !close(d));
  const m = q.trim().toLowerCase();
  const visibles = deficiences
    .filter((d) => {
      if (filtre === "ouvertes" && close(d)) return false;
      if (filtre === "graves" && (close(d) || !grave(d))) return false;
      if (filtre === "sans-action" && (close(d) || d.actions.length)) return false;
      if (filtre === "closes" && !close(d)) return false;
      const c = ctrl(d.controleId);
      return !m || [d.titre, d.reference, c?.cle ?? "", c?.titre ?? ""].some((v) => v.toLowerCase().includes(m));
    })
    .sort((a, b) => ["critical", "high", "medium", "low"].indexOf(a.gravite) - ["critical", "high", "medium", "low"].indexOf(b.gravite));

  return (
    <>
      <div className="grid gap-space-md sm:grid-cols-2 xl:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <CarteAnneau
          pct={((deficiences.length - ouvertes.length) / deficiences.length) * 100}
          titre="Déficiences clôturées"
          detail={t("{a} sur {b}", { a: deficiences.length - ouvertes.length, b: deficiences.length })}
        />
        <Indicateur icone="error" valeur={ouvertes.filter(grave).length} libelle="Graves, ouvertes" ton="danger" />
        <Indicateur icone="link_off" valeur={ouvertes.filter((d) => !d.actions.length).length} libelle="Sans action corrective" ton="warning" />
        <Indicateur icone="replay" valeur={ouvertes.filter((d) => d.aRetest || d.retest).length} libelle="Re-tests planifiés" ton="info" />
      </div>

      <section className={cn(CARTE_G, "overflow-hidden")}>
        <div className="flex flex-wrap items-center gap-space-sm px-space-lg py-space-md">
          <PucesFiltre<Filtre>
            label={t("Filtrer les déficiences")}
            actif={filtre}
            choisir={setFiltre}
            options={[
              { id: "ouvertes", libelle: "Ouvertes", n: ouvertes.length },
              { id: "graves", libelle: "Graves", n: ouvertes.filter(grave).length },
              { id: "sans-action", libelle: "Sans action", n: ouvertes.filter((d) => !d.actions.length).length },
              { id: "closes", libelle: "Clôturées", n: deficiences.length - ouvertes.length },
            ]}
          />
          <span className="flex-1" />
          <Recherche valeur={q} changer={setQ} placeholder="Intitulé, contrôle, référence…" />
        </div>
        {visibles.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="bg-surface-container-low text-left text-label-sm uppercase tracking-wide text-on-surface-variant">
                  <th className="px-space-md py-space-sm font-semibold">{t("Déficience")}</th>
                  <th className="px-space-md py-space-sm font-semibold">{t("Contrôle")}</th>
                  <th className="w-56 px-space-md py-space-sm font-semibold">{t("Avancement")}</th>
                  <th className="px-space-md py-space-sm font-semibold">{t("Action corrective")}</th>
                  <th className="px-space-md py-space-sm font-semibold">{t("Re-test")}</th>
                  <th className="w-10" />
                </tr>
              </thead>
              <tbody>
                {visibles.map((d) => {
                  const g = GRAVITE[d.gravite] ?? GRAVITE.low;
                  const n = etape(d);
                  const c = ctrl(d.controleId);
                  const s = SOURCES[d.source] ?? { libelle: d.source || "–", icone: "help" };
                  const ouvrir = () => {
                    setChoisie(d);
                    panneau.ouvrir(d.id, {});
                  };
                  return (
                    <tr key={d.id} onClick={ouvrir} className="cursor-pointer border-t border-line/60 text-body-sm hover:bg-surface-container-low">
                      <td className={cn("border-l-4 px-space-md py-space-sm", g.bord)}>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={cn("rounded-full px-2 py-0.5 text-label-sm font-semibold", g.classe)}>{t(libelle(GRAVITES, d.gravite))}</span>
                          <button type="button" onClick={ouvrir} className="text-left font-semibold text-ink hover:underline">
                            {d.titre}
                          </button>
                        </div>
                        <p className="mt-0.5 flex items-center gap-1 text-label-sm text-on-surface-variant">
                          <span className="material-symbols-outlined text-regular">{s.icone}</span>
                          {t(s.libelle)}
                          {d.reference && <span className="tabular">· {d.reference}</span>}
                        </p>
                      </td>
                      <td className="px-space-md py-space-sm">
                        <p className="tabular text-label-sm text-on-surface-variant">{c?.cle}</p>
                        <p className="line-clamp-1 text-ink">{c?.titre ?? "–"}</p>
                      </td>
                      <td className="px-space-md py-space-sm">
                        <span className="flex gap-1" aria-hidden="true">
                          {ETAPES.map((e, i) => (
                            <span key={e} className={cn("h-1.5 flex-1 rounded-full", i < n ? (n === 5 ? "bg-success" : "bg-info") : "bg-surface-container-high")} />
                          ))}
                        </span>
                        <p className={cn("mt-1 text-label-sm font-semibold", n === 5 ? "text-success" : "text-ink")}>{t(d.statut === "accepted" ? "Risque accepté" : ETAPES[n - 1])}</p>
                      </td>
                      <td className="px-space-md py-space-sm">
                        {d.actions.length ? (
                          <span className="inline-flex items-center gap-1 text-ink">
                            <span className="material-symbols-outlined text-icon-sm text-forest-secondary">assignment</span>
                            {t("{n} action(s) liée(s)", { n: d.actions.length })}
                          </span>
                        ) : close(d) ? (
                          "–"
                        ) : (
                          <span className="text-label-sm font-semibold text-warning">{t("À lier")}</span>
                        )}
                      </td>
                      <td className="tabular whitespace-nowrap px-space-md py-space-sm text-on-surface-variant">{d.retest ? jourFr(d.retest) : d.aRetest ? t("Planifié") : "–"}</td>
                      <td className="px-space-sm text-on-surface-variant">
                        <span className="material-symbols-outlined text-icon-sm">chevron_right</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-space-lg pb-space-lg">
            <Vide>{t("Aucune déficience dans cette catégorie.")}</Vide>
          </div>
        )}
      </section>

      <Panneau panneau={panneau} titre={choisie?.titre ?? ""} description={choisie?.reference} largeur="max-w-2xl">
        {(brut) =>
          choisie ? (
            <div className="flex flex-col gap-space-lg">
              <ol className="grid grid-cols-5 gap-1">
                {ETAPES.map((e, i) => (
                  <li key={e} className="flex flex-col gap-1">
                    <span className={cn("h-1.5 rounded-full", i < etape(choisie) ? "bg-info" : "bg-surface-container-high")} />
                    <span className={cn("text-label-sm", i < etape(choisie) ? "font-semibold text-ink" : "text-on-surface-variant")}>{t(e)}</span>
                  </li>
                ))}
              </ol>
              <dl className="grid gap-space-md sm:grid-cols-2">
                {[
                  ["Contrôle", ctrl(choisie.controleId)?.titre ?? "–"],
                  ["Gravité", t(libelle(GRAVITES, choisie.gravite))],
                  ["Origine", t((SOURCES[choisie.source] ?? { libelle: choisie.source }).libelle)],
                  ["Déclarée le", jourFr(choisie.creee)],
                  ["Cause", choisie.cause || "–"],
                  ["Recommandation", choisie.recommandation || "–"],
                ].map(([l, v]) => (
                  <div key={l}>
                    <dt className="text-label-sm text-on-surface-variant">{t(l)}</dt>
                    <dd className="mt-0.5 text-body-sm text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
              {!close(choisie) && <OperationsDeficience d={choisie} apres={panneau.actualiser} />}
              <section className="flex flex-col gap-space-sm">
                <h3 className={TITRE_G}>{t("Fiche complète")}</h3>
                <FicheBrute objet={brut} sauf={["title", "status", "severity", "cause", "recommendation", "history", "__v"]} compacte />
              </section>
            </div>
          ) : null
        }
      </Panneau>
    </>
  );
}

function OperationsDeficience({ d, apres }: { d: DeficienceApi; apres: () => void }) {
  const caches = { id: d.id };
  return (
    <div className="flex flex-wrap gap-space-sm">
      <Op
        op="deficience-qualifier"
        titre="Qualifier la déficience"
        bouton="Qualifier"
        icone="tune"
        principal={etape(d) < 2}
        envoi="Qualifier"
        action={A.qualifierDeficience}
        caches={caches}
        apres={apres}
        champs={[
          { nom: "severity", label: "Gravité", type: "choix", options: GRAVITES, defaut: d.gravite || "medium" },
          { nom: "cause", label: "Cause", type: "zone", requis: true, defaut: d.cause },
          { nom: "recommendation", label: "Recommandation", type: "zone", requis: true, defaut: d.recommandation },
          { nom: "reason", label: "Motif", type: "zone", aide: "Requis (20 caractères) si la gravité change." },
        ]}
      />
      <Op
        op="deficience-action"
        titre="Lier une action corrective"
        bouton="Lier une action"
        icone="add_link"
        principal={etape(d) === 2}
        envoi="Lier l’action"
        action={A.lierActionDeficience}
        caches={caches}
        apres={apres}
        champs={[{ nom: "actionId", label: "Identifiant de l’action", requis: true, aide: "Visible dans l’adresse de la fiche de l’action." }]}
      />
      <Op
        op="deficience-retest"
        titre="Planifier un re-test"
        bouton="Re-test"
        icone="event_repeat"
        principal={etape(d) === 3}
        envoi="Planifier le re-test"
        action={A.planifierRetest}
        caches={caches}
        apres={apres}
        champs={[{ nom: "dueDate", label: "Échéance", type: "date", requis: true }]}
      />
      <Op
        op="deficience-accepter"
        titre="Accepter le risque résiduel"
        bouton="Accepter le risque"
        icone="gavel"
        description="La déficience est close sans correction ; la décision est tracée."
        envoi="Accepter le risque"
        action={A.accepterDeficience}
        caches={caches}
        apres={apres}
        champs={[{ nom: "reason", label: "Motif", type: "zone", requis: true, motif: true }]}
      />
    </div>
  );
}
