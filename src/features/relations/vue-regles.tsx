"use client";

import { type Brut, liste, objet, texte } from "@/lib/api/brut";
import { cn } from "@/lib/cn";
import type { RelationsApi } from "@/lib/api/analyse-reelle";
import { Op } from "@/features/commun/operation-champs";
import { CARTE_G, PremiersPas, TITRE_G } from "@/features/gouvernance/elements-api";
import { Chaine, jourFr, TYPES } from "./elements-relations";
import { operationRelations as action } from "./actions-relations";
import { useT } from "@/i18n/client";

export function ProposerRegle({ principal = true }: { principal?: boolean }) {
  return (
    <Op
      op="regle-proposer"
      titre="Proposer une règle de chaîne"
      bouton="Proposer une règle"
      icone="add_link"
      principal={principal}
      description="La règle entre en vigueur une fois approuvée par une autre personne que vous."
      action={action}
      champs={[
        { nom: "key", label: "Clé", requis: true, aide: "Ex. : incident-action-evidence", demi: true },
        { nom: "label", label: "Libellé", demi: true },
        { nom: "types", label: "Types d’objets dans l’ordre", requis: true, aide: `Séparés par des virgules, parmi : ${Object.keys(TYPES).join(", ")}.` },
        { nom: "reason", label: "Motif", type: "zone", motif: true, requis: true },
      ]}
    />
  );
}

function Version({ v, titre, ton }: { v: Brut; titre: string; ton: "forest" | "warning" }) {
  const t = useT();
  const types = liste(v.types).map(texte);
  return (
    <div className={cn("rounded-xl p-space-md", ton === "forest" ? "bg-surface-container-low" : "border border-dashed border-warning bg-warning-tint/30")}>
      <p className="flex flex-wrap items-center gap-space-xs text-label-sm">
        <span className={cn("font-semibold uppercase tracking-wide", ton === "forest" ? "text-forest" : "text-warning")}>{t(titre)}</span>
        <span className="tabular text-on-surface-variant">v{texte(v.version) || "1"}</span>
        {texte(v.effectiveAt) && <span className="text-on-surface-variant">· {t("en vigueur depuis le {d}", { d: jourFr(texte(v.effectiveAt)) })}</span>}
      </p>
      <div className="mt-space-sm">
        <Chaine types={types} />
      </div>
      {texte(v.reason) && <p className="mt-space-sm text-body-sm text-on-surface-variant">{texte(v.reason)}</p>}
    </div>
  );
}

export function ReglesApi({ donnees }: { donnees: RelationsApi }) {
  const t = useT();
  const { regles, ruptures, personnes } = donnees;
  if (!regles.length)
    return (
      <PremiersPas
        icone="account_tree"
        titre="Aucune règle de chaîne"
        texte="Une règle décrit la suite d’objets attendue (obligation → contrôle → preuve…). Les objets à qui il manque un maillon apparaissent dans les chaînes rompues."
        etapes={[
          ["Proposer", "Les types dans l’ordre."],
          ["Faire approuver", "Par une autre personne."],
          ["Suivre les ruptures", "Calculées en continu."],
        ]}
        action={<ProposerRegle />}
      />
    );
  const nom = (id: string) => (id === "system" ? t("Govern One") : (personnes.find((p) => p.id === id)?.nom ?? ""));
  return (
    <div className="grid items-start gap-space-md xl:grid-cols-[minmax(0,1fr)_300px]">
      <ul className="flex min-w-0 flex-col gap-space-md">
        {regles.map((r) => {
          const courante = objet(r.current);
          const attente = r.pending ? objet(r.pending) : null;
          const n = ruptures.filter((x) => texte(x.rule) === texte(r.key)).length;
          const approbation = objet(courante.approval);
          return (
            <li key={texte(r.key)} className={cn(CARTE_G, "flex flex-col gap-space-md p-space-lg")}>
              <div className="flex flex-wrap items-start gap-space-sm">
                <div className="min-w-0 flex-1">
                  <p className="text-body-lg font-bold text-ink">{texte(r.label) || texte(r.key)}</p>
                  <p className="font-mono text-label-sm text-on-surface-variant">{texte(r.key)}</p>
                </div>
                <span className={cn("rounded-full px-2 py-0.5 text-label-sm font-semibold", n ? "bg-danger-tint text-danger" : "bg-success-tint text-success")}>
                  {n ? t("{n} rupture(s)", { n }) : t("Aucune rupture")}
                </span>
              </div>
              {Object.keys(courante).length > 0 && <Version v={courante} titre="Version en vigueur" ton="forest" />}
              {attente && (
                <div className="flex flex-col gap-space-sm">
                  <Version v={attente} titre="Version proposée" ton="warning" />
                  <div className="flex justify-end">
                    <Op
                      op="regle-approuver"
                      titre="Approuver la règle"
                      bouton="Approuver"
                      icone="verified"
                      petit
                      principal
                      description="Par une autre personne que l’auteur de la proposition."
                      action={action}
                      caches={{ key: texte(r.key) }}
                      envoi="Approuver"
                    />
                  </div>
                </div>
              )}
              <p className="flex flex-wrap gap-space-md text-label-sm text-on-surface-variant">
                {texte(courante.authorId) && <span>{t("Auteur : {a}", { a: nom(texte(courante.authorId)) || "–" })}</span>}
                {texte(approbation.at) && <span>{t("Approuvée le {d}", { d: jourFr(texte(approbation.at)) })}</span>}
                <span>{t("{n} version(s)", { n: liste(r.versions).length || 1 })}</span>
              </p>
            </li>
          );
        })}
      </ul>
      <section className={cn(CARTE_G, "p-space-lg")}>
        <h2 className={TITRE_G}>{t("Comment ça marche")}</h2>
        <ul className="mt-space-md flex flex-col gap-space-md text-body-sm">
          {(
            [
              ["add_link", "Proposer", "Une suite de types d’objets, avec un motif."],
              ["how_to_reg", "Quatre yeux", "Une autre personne approuve ; la version précédente reste en vigueur jusque-là."],
              ["link_off", "Ruptures", "Tout objet publié à qui manque un maillon apparaît dans les chaînes rompues."],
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
  );
}
