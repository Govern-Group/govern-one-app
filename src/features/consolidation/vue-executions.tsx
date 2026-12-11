"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Drawer } from "@/components/ui";
import { type Brut, id as idDe, liste, premier, texte } from "@/lib/api/brut";
import { cn } from "@/lib/cn";
import type { ConsolidationApi, ExecutionConsolidation } from "@/lib/api/analyse-reelle";
import { CARTE_G, Indicateur, LIEN_G, PremiersPas, TITRE_G } from "@/features/gouvernance/elements-api";
import { EtatExecution, jourFr } from "./elements-consolidation";
import { ResultatExecution } from "./vue-resultat";
import { lireExecution } from "./actions-consolidation";
import { useT } from "@/i18n/client";

const date = (x: Brut) => texte(premier(x, "asOf", "createdAt"));

export function ExecutionsApi({ donnees }: { donnees: ConsolidationApi }) {
  const t = useT();
  const { executions, personnes } = donnees;
  const [ouverte, setOuverte] = useState<ExecutionConsolidation | null>(null);
  const [res, setRes] = useState<{ donnees?: unknown; erreur?: string } | null>(null);
  const [enCours, lire] = useTransition();
  const ouvrir = (x: ExecutionConsolidation) => {
    setOuverte(x);
    setRes(null);
    lire(async () => setRes(await lireExecution(idDe(x))));
  };

  if (!executions.length)
    return (
      <PremiersPas
        icone="play_circle"
        titre="Aucune exécution"
        texte="Une exécution consolide les entités du modèle à une date d’arrêté. Elle est lancée depuis un modèle approuvé ; son résultat est figé."
        etapes={[
          ["Approuver un modèle", "Par une autre personne que l’auteur."],
          ["Exécuter", "Date d’arrêté, entités facultatives."],
          ["Lire le résultat", "Valeurs, détail, rapprochement."],
        ]}
        action={
          <Link href="/consolidation" className={LIEN_G}>
            {t("Voir les modèles")}
            <span className="material-symbols-outlined text-icon-sm">arrow_forward</span>
          </Link>
        }
      />
    );

  const modeles = new Set(executions.map((x) => x._modele)).size;
  const auteur = (x: Brut) => {
    const a = texte(premier(x, "authorId", "launchedBy", "userId"));
    return personnes.find((p) => p.id === a)?.nom ?? "";
  };
  return (
    <>
      <div className="grid gap-space-md md:grid-cols-3">
        <Indicateur icone="play_circle" valeur={executions.length} libelle={t("Exécutions")} ton="forest" />
        <Indicateur icone="account_tree" valeur={modeles} libelle={t("Modèles exécutés")} ton="info" />
        <Indicateur icone="event" valeur={jourFr(date(executions[0]))} libelle={t("Dernier arrêté")} ton="success" />
      </div>
      <div className="grid items-start gap-space-md xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className={cn(CARTE_G, "min-w-0 overflow-hidden")}>
          <h2 className={cn(TITRE_G, "p-space-lg")}>{t("Toutes les exécutions")}</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-body-sm">
              <thead>
                <tr className="bg-surface-container-low text-left text-label-sm uppercase tracking-wide text-on-surface-variant">
                  <th className="px-space-md py-space-sm font-semibold">{t("Arrêté au")}</th>
                  <th className="px-space-md py-space-sm font-semibold">{t("Modèle")}</th>
                  <th className="px-space-md py-space-sm font-semibold">{t("Entités")}</th>
                  <th className="px-space-md py-space-sm font-semibold">{t("Lancée par")}</th>
                  <th className="px-space-md py-space-sm font-semibold">{t("État")}</th>
                </tr>
              </thead>
              <tbody>
                {executions.map((x) => (
                  <tr key={idDe(x)} onClick={() => ouvrir(x)} className="cursor-pointer border-t border-line hover:bg-surface-container-low">
                    <td className="tabular px-space-md py-space-sm font-semibold text-ink">{jourFr(date(x))}</td>
                    <td className="px-space-md py-space-sm">
                      <span className="block text-ink">{x._modeleNom}</span>
                      {texte(x.reference) && <span className="tabular text-label-sm text-on-surface-variant">{texte(x.reference)}</span>}
                    </td>
                    <td className="tabular px-space-md py-space-sm">{liste(premier(x, "entityIds", "entities")).length || "–"}</td>
                    <td className="px-space-md py-space-sm">{auteur(x) || "–"}</td>
                    <td className="px-space-md py-space-sm">
                      <EtatExecution v={texte(x.status)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className={cn(CARTE_G, "p-space-lg")}>
          <h2 className={cn(TITRE_G, "flex items-center gap-space-xs")}>
            <span className="material-symbols-outlined text-icon-md text-forest">lock</span>
            {t("Résultats immuables")}
          </h2>
          <ul className="mt-space-md flex list-disc flex-col gap-space-xs pl-space-lg text-body-sm text-on-surface-variant">
            <li>{t("Arrêté en fin de jour dans le fuseau de chaque entité.")}</li>
            <li>{t("Les entités hors validité à la date d’arrêté sont exclues.")}</li>
            <li>{t("Au-delà de 100 entités, l’exécution se poursuit en arrière-plan.")}</li>
            <li>{t("Le résultat porte ses empreintes : il ne peut être modifié.")}</li>
          </ul>
        </section>
      </div>
      <Drawer open={!!ouverte} onClose={() => setOuverte(null)} title={ouverte ? t("Exécution du {d}", { d: jourFr(date(ouverte)) }) : ""} description={ouverte?._modeleNom} width="max-w-4xl">
        {enCours || !res ? (
          <p aria-busy="true" className="text-body-sm text-on-surface-variant">
            {t("Lecture du résultat…")}
          </p>
        ) : res.erreur ? (
          <p className="text-body-sm text-error">{res.erreur}</p>
        ) : (
          <ResultatExecution r={(res.donnees ?? {}) as Brut} entites={donnees.entites} />
        )}
      </Drawer>
    </>
  );
}
