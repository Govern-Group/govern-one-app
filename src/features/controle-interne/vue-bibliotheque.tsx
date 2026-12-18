"use client";

import { useMemo, useState } from "react";
import { Avatar, Badge } from "@/components/ui";
import { cn } from "@/lib/cn";
import { type Brut, liste, nombre, objet, texte } from "@/lib/api/brut";
import type { ControleApi, ControleInterneApi } from "@/lib/api/controle-interne-reel";
import { Op } from "@/features/commun/operation-champs";
import { Panneau, usePanneau } from "@/features/commun/panneau";
import { Vide } from "@/features/commun/blocs-module";
import { CARTE_G, Indicateur, initiales, PremiersPas, PucesFiltre, TITRE_G } from "@/features/gouvernance/elements-api";
import { CarteAnneau, FREQUENCES, jourFr, libelle, NATURES, optionsPersonnes, PastilleEfficacite, Recherche, TYPES } from "./elements-ci";
import * as A from "./actions-controle";
import { useT } from "@/i18n/client";

type Filtre = "tous" | "cles" | "preventifs" | "detectifs" | "revoir";

/** Création d’un contrôle, en trois étapes. */
function NouveauControle({ donnees, principal = true }: { donnees: ControleInterneApi; principal?: boolean }) {
  return (
    <Op
      op="controle-creer"
      titre="Nouveau contrôle"
      icone="add"
      principal={principal}
      envoi="Créer le contrôle"
      action={A.creerControle}
      caches={{ entityId: donnees.entiteId }}
      etapes={[
        {
          id: "description",
          label: "Description",
          description: "Ce que le contrôle vérifie, et pourquoi.",
          champs: [
            { nom: "title", label: "Intitulé", requis: true },
            { nom: "objective", label: "Objectif", type: "zone", requis: true },
            { nom: "key", label: "Référence", aide: "Facultatif : générée sinon." },
          ],
        },
        {
          id: "qualification",
          label: "Qualification",
          description: "Type, nature, fréquence et responsable.",
          champs: [
            { nom: "type", label: "Type", type: "cartes", options: TYPES, defaut: "preventive" },
            { nom: "nature", label: "Nature", type: "choix", options: NATURES, demi: true },
            { nom: "frequency", label: "Fréquence", type: "choix", options: FREQUENCES, defaut: "monthly", demi: true },
            { nom: "ownerId", label: "Responsable", type: "choix", options: optionsPersonnes(donnees.personnes) },
          ],
        },
        {
          id: "liens",
          label: "Liens",
          description: "Le risque couvert et les obligations satisfaites alimentent la matrice.",
          champs: [
            {
              nom: "riskIds",
              label: "Risque couvert",
              type: "choix",
              options: [{ value: "", label: "Aucun pour l’instant" }, ...donnees.matrice.map((l) => ({ value: l.risqueId, label: `${l.reference} · ${l.risque}` }))],
            },
            { nom: "obligationKeys", label: "Obligations couvertes", aide: "Clés séparées par des virgules (ex. : OBL-BJ-0001)." },
          ],
        },
      ]}
    />
  );
}

/** Boutons du bandeau : importer, créer. */
export function ActionsBibliotheque({ donnees }: { donnees: ControleInterneApi }) {
  return (
    <>
      <Op
        op="controles-importer"
        titre="Importer des contrôles"
        bouton="Importer"
        icone="upload"
        description="Fichier CSV : une ligne par contrôle. La simulation vérifie le fichier sans rien créer."
        envoi="Importer"
        action={A.importerControles}
        caches={{ entityId: donnees.entiteId }}
        champs={[
          { nom: "fichier", label: "Fichier CSV", type: "fichier", requis: true },
          { nom: "dryRun", label: "Simulation seulement", type: "case", defaut: "true" },
        ]}
      />
      <NouveauControle donnees={donnees} />
    </>
  );
}

export function BibliothequeApi({ donnees }: { donnees: ControleInterneApi }) {
  const t = useT();
  const { controles, tests } = donnees;
  const [filtre, setFiltre] = useState<Filtre>("tous");
  const [q, setQ] = useState("");
  const [choisi, setChoisi] = useState<ControleApi | null>(null);
  const panneau = usePanneau(A.lireControle);

  const actifs = controles.filter((c) => c.statut !== "inactive" && c.statut !== "deactivated");
  const testes = actifs.filter((c) => c.efficacite !== "untested");
  const efficaces = testes.filter((c) => c.efficacite === "effective").length;
  const planifies = new Set(tests.filter((x) => x.statut !== "validated").map((x) => x.controleId));
  const sansTest = actifs.filter((c) => !planifies.has(c.id)).length;
  const aRevoir = controles.filter((c) => c.aRevoir).length;

  const visibles = useMemo(() => {
    const m = q.trim().toLowerCase();
    return controles.filter((c) => {
      if (filtre === "cles" && !c.estCle) return false;
      if (filtre === "preventifs" && c.type !== "preventive") return false;
      if (filtre === "detectifs" && c.type !== "detective") return false;
      if (filtre === "revoir" && !c.aRevoir) return false;
      return !m || [c.cle, c.titre, c.responsable].some((v) => v.toLowerCase().includes(m));
    });
  }, [controles, filtre, q]);

  if (!controles.length)
    return (
      <PremiersPas
        icone="library_books"
        titre="Constituez votre bibliothèque de contrôles"
        texte="Partez des contrôles recommandés par vos packs, importez votre fichier existant ou créez vos contrôles un par un."
        etapes={[
          ["Activer un pack", "Les contrôles recommandés apparaissent dans l’onglet Recommandations."],
          ["Importer", "Fichier CSV, avec simulation avant création."],
          ["Qualifier", "Nature, fréquence et responsable."],
          ["Lier", "Aux risques et aux obligations."],
        ]}
        action={<NouveauControle donnees={donnees} />}
      />
    );

  const ouvrir = (c: ControleApi) => {
    setChoisi(c);
    panneau.ouvrir(c.id, {});
  };

  return (
    <>
      {aRevoir > 0 && (
        <div className="flex flex-wrap items-center gap-space-md rounded-2xl border border-warning-line bg-warning-tint px-space-lg py-space-md">
          <span className="material-symbols-outlined text-warning">published_with_changes</span>
          <div className="min-w-0 flex-1">
            <p className="text-body-md font-semibold text-ink">{t("{n} contrôle(s) touché(s) par une nouvelle version de pack", { n: aRevoir })}</p>
            <p className="text-body-sm text-on-surface-variant">{t("Leur texte n’a pas été modifié. Réexaminez-les, puis levez le signal de revue depuis leur fiche.")}</p>
          </div>
          <button
            type="button"
            onClick={() => setFiltre("revoir")}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-warning-line bg-surface-container-lowest px-space-md text-label-md font-semibold text-ink"
          >
            <span className="material-symbols-outlined text-icon-sm">flag</span>
            {t("Voir ces contrôles")}
          </button>
        </div>
      )}

      <div className="grid gap-space-md sm:grid-cols-2 xl:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <CarteAnneau
          pct={testes.length ? (efficaces / testes.length) * 100 : null}
          titre="Contrôles efficaces"
          detail={testes.length ? t("{a} sur {b} contrôles testés", { a: efficaces, b: testes.length }) : t("Aucun test validé pour l’instant")}
        />
        <Indicateur icone="verified_user" valeur={actifs.length} libelle={t("Contrôles actifs, dont {n} clés", { n: actifs.filter((c) => c.estCle).length })} ton="forest" />
        <Indicateur icone="event_busy" valeur={sansTest} libelle="Sans test planifié" ton="warning" />
        <Indicateur icone="gpp_bad" valeur={actifs.filter((c) => c.efficacite === "ineffective").length} libelle="Inefficaces" ton="danger" />
      </div>

      <section className={cn(CARTE_G, "overflow-hidden")}>
        <div className="flex flex-wrap items-center gap-space-sm px-space-lg py-space-md">
          <PucesFiltre<Filtre>
            label={t("Filtrer les contrôles")}
            actif={filtre}
            choisir={setFiltre}
            options={[
              { id: "tous", libelle: "Tous", n: controles.length },
              { id: "cles", libelle: "Clés", n: controles.filter((c) => c.estCle).length },
              { id: "preventifs", libelle: "Préventifs", n: controles.filter((c) => c.type === "preventive").length },
              { id: "detectifs", libelle: "Détectifs", n: controles.filter((c) => c.type === "detective").length },
              { id: "revoir", libelle: "À réexaminer", n: aRevoir },
            ]}
          />
          <span className="flex-1" />
          <Recherche valeur={q} changer={setQ} placeholder="Référence, intitulé, responsable…" />
        </div>
        {visibles.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px]">
              <thead>
                <tr className="bg-surface-container-low text-left text-label-sm uppercase tracking-wide text-on-surface-variant">
                  <th className="px-space-md py-space-sm font-semibold">{t("Référence")}</th>
                  <th className="px-space-md py-space-sm font-semibold">{t("Contrôle")}</th>
                  <th className="px-space-md py-space-sm font-semibold">{t("Nature")}</th>
                  <th className="px-space-md py-space-sm font-semibold">{t("Fréquence")}</th>
                  <th className="px-space-md py-space-sm font-semibold">{t("Responsable")}</th>
                  <th className="px-space-md py-space-sm font-semibold">{t("Efficacité")}</th>
                  <th className="px-space-md py-space-sm font-semibold">{t("Dernière validation")}</th>
                  <th className="w-10" />
                </tr>
              </thead>
              <tbody>
                {visibles.map((c) => (
                  <tr key={c.id} onClick={() => ouvrir(c)} className="cursor-pointer border-t border-line/60 text-body-sm hover:bg-surface-container-low">
                    <td className="tabular px-space-md py-space-sm text-on-surface-variant">{c.cle || "–"}</td>
                    <td className="max-w-md px-space-md py-space-sm">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button type="button" onClick={() => ouvrir(c)} className="text-left font-semibold text-ink hover:underline">
                          {c.titre}
                        </button>
                        {c.estCle && (
                          <Badge tone="success">
                            <span className="material-symbols-outlined text-compact">key</span>
                            {t("Clé")}
                          </Badge>
                        )}
                        {c.aRevoir && <Badge tone="warning">{t("À réexaminer")}</Badge>}
                      </div>
                      {c.objectif && <p className="mt-0.5 line-clamp-1 text-label-sm text-on-surface-variant">{c.objectif}</p>}
                    </td>
                    <td className="whitespace-nowrap px-space-md py-space-sm text-on-surface-variant">
                      <span className="material-symbols-outlined mr-1 align-middle text-icon-sm">{TYPES.find((x) => x.value === c.type)?.icone ?? "tune"}</span>
                      {t(libelle(TYPES, c.type))} · {t(libelle(NATURES, c.nature)).toLowerCase()}
                    </td>
                    <td className="whitespace-nowrap px-space-md py-space-sm text-on-surface-variant">{t(libelle(FREQUENCES, c.frequence))}</td>
                    <td className="px-space-md py-space-sm">
                      {c.responsable ? (
                        <span className="flex items-center gap-space-xs whitespace-nowrap">
                          <Avatar initiales={initiales(c.responsable)} size="sm" />
                          {c.responsable}
                        </span>
                      ) : (
                        "–"
                      )}
                    </td>
                    <td className="px-space-md py-space-sm">
                      <PastilleEfficacite v={c.efficacite} />
                    </td>
                    <td className="tabular whitespace-nowrap px-space-md py-space-sm text-on-surface-variant">{jourFr(c.derniereValidation)}</td>
                    <td className="px-space-sm text-on-surface-variant">
                      <span className="material-symbols-outlined text-icon-sm">chevron_right</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-space-lg pb-space-lg">
            <Vide>{t("Aucun contrôle ne correspond à ces critères.")}</Vide>
          </div>
        )}
      </section>

      <Panneau panneau={panneau} titre={choisi?.titre ?? ""} description={choisi?.cle} largeur="max-w-2xl">
        {(d) => (choisi ? <FicheControle c={choisi} d={d} donnees={donnees} apres={panneau.actualiser} /> : null)}
      </Panneau>
    </>
  );
}

function FicheControle({ c, d, donnees, apres }: { c: ControleApi; d: Brut; donnees: ControleInterneApi; apres: () => void }) {
  const t = useT();
  const caches = { id: c.id };
  const versions = liste(d.versions);
  const plan = objet(d.testPlan);
  const risques = c.risques.map((id) => donnees.matrice.find((l) => l.risqueId === id)).map((l, i) => (l ? `${l.reference} · ${l.risque}` : c.risques[i]));
  const tests = donnees.tests.filter((x) => x.controleId === c.id);
  const ligne = (l: string, v: React.ReactNode) => (
    <div>
      <dt className="text-label-sm text-on-surface-variant">{t(l)}</dt>
      <dd className="mt-0.5 text-body-sm text-ink">{v || "–"}</dd>
    </div>
  );
  return (
    <div className="flex flex-col gap-space-lg">
      <div className="flex flex-wrap items-center gap-space-xs">
        <PastilleEfficacite v={c.efficacite} />
        {c.estCle && <Badge tone="success">{t("Contrôle clé")}</Badge>}
        {c.aRevoir && <Badge tone="warning">{t("À réexaminer")}</Badge>}
        {c.version !== null && <Badge tone="neutral">v{c.version}</Badge>}
      </div>
      <dl className="grid gap-space-md sm:grid-cols-2">
        <div className="sm:col-span-2">{ligne("Objectif", c.objectif)}</div>
        {ligne("Type et nature", `${t(libelle(TYPES, c.type))} · ${t(libelle(NATURES, c.nature)).toLowerCase()}`)}
        {ligne("Fréquence", t(libelle(FREQUENCES, c.frequence)))}
        {ligne("Responsable", c.responsable)}
        {ligne("Dernière validation", jourFr(c.derniereValidation))}
        {ligne("Risques couverts", risques.join(" ; "))}
        {ligne("Obligations", c.obligations.join(", "))}
      </dl>

      <div className="flex flex-wrap gap-space-sm">
        <Op
          op="test-plan"
          titre="Plan de test"
          icone="event_available"
          principal
          envoi="Enregistrer le plan"
          action={A.planifierTests}
          caches={caches}
          apres={apres}
          etapes={[
            {
              id: "echantillon",
              label: "Échantillon",
              description: "Ce qui est testé, et combien d’éléments par test.",
              champs: [
                { nom: "population", label: "Population", requis: true, aide: "Ex. : virements de plus de 10 millions XOF du trimestre.", defaut: texte(plan.population) },
                { nom: "sampleSize", label: "Taille d’échantillon", type: "nombre", requis: true, defaut: nombre(plan.sampleSize)?.toString() },
              ],
            },
            {
              id: "calendrier",
              label: "Calendrier",
              description: "Les échéances se génèrent à partir de la première.",
              champs: [
                {
                  nom: "frequency",
                  label: "Fréquence",
                  type: "choix",
                  options: FREQUENCES.filter((f) => ["monthly", "quarterly", "semiannual", "annual"].includes(f.value)),
                  defaut: texte(plan.frequency) || "quarterly",
                  demi: true,
                },
                { nom: "firstDue", label: "Première échéance", type: "date", requis: true, demi: true },
                { nom: "testerId", label: "Testeur", type: "choix", requis: true, options: optionsPersonnes(donnees.personnes) },
              ],
            },
          ]}
        />
        <Op
          op="controle-version"
          titre="Nouvelle version"
          icone="history"
          envoi="Créer la version"
          action={A.versionnerControle}
          caches={caches}
          apres={apres}
          champs={[
            { nom: "title", label: "Intitulé", defaut: c.titre },
            { nom: "objective", label: "Objectif", type: "zone", defaut: c.objectif },
            { nom: "frequency", label: "Fréquence", type: "choix", options: FREQUENCES, defaut: c.frequence },
            { nom: "reason", label: "Motif", type: "zone", requis: true, motif: true },
          ]}
        />
        <Op
          op="controle-reaffecter"
          titre="Réaffecter le contrôle"
          bouton="Réaffecter"
          icone="person"
          envoi="Réaffecter"
          action={A.reaffecterControle}
          caches={caches}
          apres={apres}
          champs={[
            { nom: "ownerId", label: "Nouveau responsable", type: "choix", requis: true, options: optionsPersonnes(donnees.personnes) },
            { nom: "reason", label: "Motif", type: "zone", requis: true, motif: true },
          ]}
        />
        {c.aRevoir && (
          <Op
            op="controle-revue"
            titre="Lever le signal de revue"
            bouton="Lever la revue"
            icone="flag"
            envoi="Lever le signal"
            action={A.leverRevue}
            caches={caches}
            apres={apres}
            champs={[{ nom: "reason", label: "Motif", type: "zone", requis: true, motif: true }]}
          />
        )}
        <Op
          op="controle-desactiver"
          titre="Désactiver le contrôle"
          bouton="Désactiver"
          icone="block"
          description="Le contrôle sort de la matrice ; son historique de tests est conservé."
          envoi="Désactiver"
          action={A.desactiverControle}
          caches={caches}
          apres={apres}
          champs={[{ nom: "reason", label: "Motif", type: "zone", requis: true, motif: true }]}
        />
      </div>

      <section className="flex flex-col gap-space-sm">
        <h3 className={TITRE_G}>{t("Tests")}</h3>
        {tests.length ? (
          <ul className="flex flex-col divide-y divide-line/60 rounded-xl border border-line">
            {tests.slice(0, 6).map((x) => (
              <li key={x.id} className="flex items-center gap-space-sm px-space-md py-space-sm text-body-sm">
                <span className="tabular text-on-surface-variant">{x.reference}</span>
                <span className="flex-1" />
                <span className="tabular text-on-surface-variant">{jourFr(x.echeance)}</span>
                <Badge tone={x.statut === "validated" ? "success" : x.statut === "submitted" ? "warning" : x.enRetard ? "danger" : "muted"}>{t(STATUT_TEST[x.statut] ?? x.statut)}</Badge>
              </li>
            ))}
          </ul>
        ) : (
          <Vide>{t("Aucun test : définissez le plan de test.")}</Vide>
        )}
      </section>

      <section className="flex flex-col gap-space-sm">
        <h3 className={TITRE_G}>{t("Versions")}</h3>
        {versions.length ? (
          <ul className="flex flex-col gap-space-xs">
            {versions.map((v, i) => (
              <li key={i} className="rounded-lg bg-surface-container-low px-space-md py-space-sm text-body-sm">
                <span className="tabular font-semibold">v{texte(v.number ?? v.version) || i + 1}</span> · {texte(v.title)}
                {texte(v.reason) && <span className="text-on-surface-variant"> · {texte(v.reason)}</span>}
              </li>
            ))}
          </ul>
        ) : (
          <Vide>{t("Une seule version.")}</Vide>
        )}
      </section>
    </div>
  );
}

export const STATUT_TEST: Record<string, string> = {
  planned: "Planifié",
  "in-progress": "En cours",
  submitted: "Soumis",
  validated: "Validé",
  returned: "Renvoyé",
  overdue: "En retard",
};
