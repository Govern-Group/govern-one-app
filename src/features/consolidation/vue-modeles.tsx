"use client";

import { type Brut, id as idDe, liste, objet, texte } from "@/lib/api/brut";
import { cn } from "@/lib/cn";
import type { ConsolidationApi } from "@/lib/api/analyse-reelle";
import { Op } from "@/features/commun/operation-champs";
import { CARTE_G, Indicateur, PremiersPas, TITRE_G } from "@/features/gouvernance/elements-api";
import { etapesModele } from "./vue-consolidation-api";
import { Cycle, etapeVersion, INDICATEURS, jourFr, METHODES, PERIODES, TAUX, versionCourante } from "./elements-consolidation";
import { operationConsolidation as action } from "./actions-consolidation";
import { useT } from "@/i18n/client";

export function NouveauModele({ entites, principal = true }: { entites: { id: string; nom: string }[]; principal?: boolean }) {
  return (
    <Op
      op="creer"
      titre="Créer un modèle de consolidation"
      bouton="Nouveau modèle"
      icone="add"
      principal={principal}
      action={action}
      etapes={etapesModele({ scope: { entityIds: entites.map((e) => e.id) } }, entites)}
      envoi="Créer le modèle"
    />
  );
}

function CarteModele({ m, donnees }: { m: Brut; donnees: ConsolidationApi }) {
  const t = useT();
  const id = idDe(m);
  const v = versionCourante(m);
  const p = objet(v.params);
  const etape = etapeVersion(v);
  const scope = objet(p.scope);
  const entites = liste(scope.entityIds).map((e) => donnees.entites.find((x) => x.id === texte(e))?.nom ?? texte(e).slice(-6));
  const indicateurs = liste(p.indicators);
  const periode = objet(p.period);
  const att = objet(v.attestation);
  const bandeau = texte(objet(v.banner).text);
  const caches = { id };
  const nbExec = donnees.executions.filter((x) => x._modele === id).length;
  return (
    <li className={cn(CARTE_G, "flex flex-col gap-space-md p-space-lg")}>
      <div className="flex flex-wrap items-start gap-space-sm">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-tint text-forest">
          <span className="material-symbols-outlined text-icon-md">account_tree</span>
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-body-lg font-bold text-ink">{texte(p.name) || texte(m.name) || texte(m.reference)}</p>
          <p className="tabular text-label-sm text-on-surface-variant">
            {texte(m.reference)} · {t("version {n}", { n: texte(v.version) || "1" })}
            {texte(v.createdAt) && ` · ${t("créée le {d}", { d: jourFr(texte(v.createdAt)) })}`}
          </p>
        </div>
        <span className="rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm font-semibold text-on-surface-variant">{t("{n} exécution(s)", { n: nbExec })}</span>
      </div>
      <Cycle etape={etape} />
      <div className="grid gap-space-sm md:grid-cols-2">
        <div className="rounded-lg bg-surface-container-low p-space-sm">
          <p className="text-label-sm font-semibold uppercase tracking-wide text-outline">{t("Périmètre")}</p>
          <p className="mt-1 flex flex-wrap gap-1">
            {entites.length ? (
              entites.map((e) => (
                <span key={e} className="rounded-full border border-line bg-surface-container-lowest px-2 py-0.5 text-label-sm text-ink">
                  {e}
                </span>
              ))
            ) : (
              <span className="text-body-sm text-on-surface-variant">–</span>
            )}
            {scope.includeChildren === true && <span className="rounded-full bg-info-tint px-2 py-0.5 text-label-sm font-semibold text-info">{t("+ entités filles")}</span>}
          </p>
        </div>
        <div className="rounded-lg bg-surface-container-low p-space-sm">
          <p className="text-label-sm font-semibold uppercase tracking-wide text-outline">{t("Indicateurs")}</p>
          <p className="mt-1 flex flex-wrap gap-1">
            {indicateurs.length ? (
              indicateurs.map((i) => (
                <span key={texte(i.key)} className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-container-lowest px-2 py-0.5 text-label-sm text-ink">
                  {t(INDICATEURS[texte(i.key)] ?? texte(i.key))}
                  <span className="text-on-surface-variant">· {t(METHODES[texte(i.method)] ?? texte(i.method))}</span>
                </span>
              ))
            ) : (
              <span className="text-body-sm text-on-surface-variant">–</span>
            )}
          </p>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-space-sm text-body-sm md:grid-cols-4">
        {[
          ["Devise", texte(p.presentationCurrency) || "–"],
          ["Conversion", t(TAUX[texte(p.rateRule)] ?? (texte(p.rateRule) || "–"))],
          ["Période", texte(periode.from) ? `${t(PERIODES[texte(periode.kind)] ?? texte(periode.kind))} · ${jourFr(texte(periode.from))} → ${jourFr(texte(periode.to))}` : "–"],
          ["Méthodes divergentes", t(texte(p.methodMismatch) === "block" ? "Bloquer" : "Signaler")],
        ].map(([l, x]) => (
          <div key={l}>
            <dt className="text-label-sm text-on-surface-variant">{t(l)}</dt>
            <dd className="font-semibold text-ink">{x}</dd>
          </div>
        ))}
      </dl>
      {(bandeau || texte(att.firm)) && (
        <p className={cn("flex items-start gap-space-xs rounded-lg p-space-sm text-body-sm", texte(att.firm) ? "bg-success-tint text-success" : "bg-warning-tint text-warning")}>
          <span className="material-symbols-outlined text-icon-sm">{texte(att.firm) ? "workspace_premium" : "info"}</span>
          <span>{texte(att.firm) ? t("Attesté par {c} (réf. {r}), déclaration non vérifiée par Govern One.", { c: texte(att.firm), r: texte(att.reference) }) : bandeau}</span>
        </p>
      )}
      <div className="flex flex-wrap items-center gap-space-xs border-t border-line pt-space-md">
        {etape === 1 && (
          <>
            <Op op="modifier" titre="Modifier le brouillon" bouton="Modifier" icone="edit" petit action={action} caches={caches} etapes={etapesModele(p, donnees.entites)} />
            <Op op="demander-approbation" titre="Demander l’approbation" bouton="Demander l’approbation" icone="send" petit principal action={action} caches={caches} envoi="Demander" />
          </>
        )}
        {etape === 2 && (
          <Op
            op="approuver"
            titre="Approuver le modèle"
            bouton="Approuver"
            icone="verified"
            petit
            principal
            description="Par une personne distincte de l’auteur, avec une authentification forte récente."
            action={action}
            caches={caches}
            envoi="Approuver"
          />
        )}
        {etape >= 3 && (
          <>
            <Op
              op="executer"
              titre="Lancer une exécution"
              bouton="Exécuter"
              icone="play_arrow"
              petit
              principal
              description="Le résultat est figé à la date d’arrêté et ne change plus."
              action={action}
              caches={caches}
              champs={[
                { nom: "asOf", label: "Date d’arrêté", type: "date", aide: "Par défaut : fin de période ou aujourd’hui." },
                { nom: "entityIds", label: "Restreindre aux entités", aide: "Facultatif : identifiants séparés par des virgules." },
              ]}
            />
            {etape === 3 && (
              <Op
                op="attestation"
                titre="Déclarer l’attestation d’un expert-comptable"
                bouton="Attestation"
                icone="workspace_premium"
                petit
                action={action}
                caches={{ id, v: texte(v.version) || "1" }}
                champs={[
                  { nom: "firm", label: "Cabinet", requis: true },
                  { nom: "reference", label: "Référence", requis: true, demi: true },
                  { nom: "date", label: "Date", type: "date", requis: true, demi: true },
                ]}
              />
            )}
            <Op
              op="nouvelle-version"
              titre="Nouvelle version"
              bouton="Nouvelle version"
              icone="add"
              petit
              action={action}
              caches={caches}
              envoi="Ouvrir"
              description="Ouvre un brouillon à partir de cette version ; la version approuvée reste en vigueur."
            />
          </>
        )}
      </div>
    </li>
  );
}

export function ModelesApi({ donnees }: { donnees: ConsolidationApi }) {
  const t = useT();
  const { modeles } = donnees;
  if (!modeles.length)
    return (
      <PremiersPas
        icone="account_tree"
        titre="Aucun modèle de consolidation"
        texte="Un modèle fixe le périmètre d’entités, les indicateurs et leur méthode d’agrégation, la devise et la période. Il est approuvé par une autre personne que son auteur avant toute exécution."
        etapes={[
          ["Définir", "Périmètre, indicateurs, devise."],
          ["Faire approuver", "Par une autre personne."],
          ["Exécuter", "Résultat figé à la date d’arrêté."],
          ["Faire attester", "Par un expert-comptable."],
        ]}
        action={<NouveauModele entites={donnees.entites} />}
      />
    );
  const etapes = modeles.map((m) => etapeVersion(versionCourante(m)));
  return (
    <>
      <div className="grid gap-space-md md:grid-cols-2 xl:grid-cols-4">
        <Indicateur icone="edit_note" valeur={etapes.filter((e) => e === 1).length} libelle={t("Brouillons")} ton="info" />
        <Indicateur icone="pending_actions" valeur={etapes.filter((e) => e === 2).length} libelle={t("Approbations demandées")} ton="warning" />
        <Indicateur icone="verified" valeur={etapes.filter((e) => e >= 3).length} libelle={t("Modèles exécutables")} ton="forest" />
        <Indicateur icone="workspace_premium" valeur={etapes.filter((e) => e === 4).length} libelle={t("Attestés")} ton="success" />
      </div>
      <div className="grid items-start gap-space-md xl:grid-cols-[minmax(0,1fr)_320px]">
        <ul className="flex min-w-0 flex-col gap-space-md">
          {modeles.map((m) => (
            <CarteModele key={idDe(m)} m={m} donnees={donnees} />
          ))}
        </ul>
        <section className={cn(CARTE_G, "p-space-lg")}>
          <h2 className={TITRE_G}>{t("Règles du cycle")}</h2>
          <ul className="mt-space-md flex flex-col gap-space-md text-body-sm">
            {(
              [
                ["edit_note", "Brouillon modifiable", "Le modèle se corrige librement tant que l’approbation n’est pas demandée."],
                ["how_to_reg", "Quatre yeux", "L’approbateur est une autre personne que l’auteur, authentifiée fortement depuis peu."],
                ["lock", "Version figée", "Une version approuvée ne change plus : toute évolution ouvre une nouvelle version."],
                ["workspace_premium", "Attestation déclarée", "Le cabinet et la référence sont déclarés ; Govern One ne les vérifie pas."],
                ["counter_9", "20 modèles actifs", "2 à 200 entités par modèle ; période de 366 jours au plus, close au plus tard aujourd’hui."],
              ] as const
            ).map(([i, l, d]) => (
              <li key={l} className="flex gap-space-sm">
                <span className="material-symbols-outlined text-icon-sm text-forest">{i}</span>
                <p>
                  <span className="block font-semibold text-ink">{t(l)}</span>
                  <span className="text-on-surface-variant">{t(d)}</span>
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
