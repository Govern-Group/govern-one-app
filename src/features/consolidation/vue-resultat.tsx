"use client";

import Link from "next/link";
import { type Brut, liste, objet, premier, texte } from "@/lib/api/brut";
import { cn } from "@/lib/cn";
import type { ConsolidationApi } from "@/lib/api/analyse-reelle";
import { CARTE_G, LIEN_G, PremiersPas, TITRE_G } from "@/features/gouvernance/elements-api";
import { INDICATEURS, jourFr, METHODES, valeurLisible } from "./elements-consolidation";
import { useT } from "@/i18n/client";

/** Paires (clé, valeur) d’un bloc de résultat, qu’il soit un objet ou une liste d’objets { key, value }. */
function paires(v: unknown): [string, unknown, Brut][] {
  if (Array.isArray(v)) return (v as Brut[]).map((x) => [texte(premier(objet(x), "key", "indicator", "code", "label")), premier(objet(x), "value", "result", "amount") ?? x, objet(x)]);
  return Object.entries(objet(v)).map(([k, x]) => [k, x, objet(x)]);
}

/** Tableau générique d’une liste d’objets : les colonnes sont les clés rencontrées (8 au plus). */
function TableauBrut({ lignes, nomEntite }: { lignes: Brut[]; nomEntite: (id: string) => string }) {
  const t = useT();
  const cles = [...new Set(lignes.flatMap((l) => Object.keys(l)))].filter((k) => !k.startsWith("_") && k !== "id").slice(0, 8);
  const lib = (k: string) =>
    ({ entityId: "Entité", entity: "Entité", currency: "Devise", rate: "Taux", from: "De", to: "Vers", status: "Statut", method: "Méthode", key: "Indicateur" })[k] ?? INDICATEURS[k] ?? k;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-body-sm">
        <thead>
          <tr className="bg-surface-container-low text-left text-label-sm uppercase tracking-wide text-on-surface-variant">
            {cles.map((k) => (
              <th key={k} className="px-space-md py-space-sm font-semibold">
                {t(lib(k))}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lignes.map((l, i) => (
            <tr key={i} className="border-t border-line">
              {cles.map((k) => (
                <td key={k} className={cn("px-space-md py-space-sm", /^-?\d/.test(valeurLisible(l[k])) && "tabular")}>
                  {k === "entityId" ? nomEntite(texte(l[k])) : k === "key" ? t(INDICATEURS[texte(l[k])] ?? texte(l[k])) : valeurLisible(l[k])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Lecture d’une exécution : valeurs consolidées, détail par entité, distribution, rapprochement, taux, bandeaux, empreintes. */
export function ResultatExecution({ r, entites }: { r: Brut; entites: { id: string; nom: string }[] }) {
  const t = useT();
  const nomEntite = (id: string) => entites.find((e) => e.id === id)?.nom ?? id.slice(-6);
  const valeurs = paires(premier(r, "values", "results", "totals"));
  const parEntite = premier(r, "perEntity", "byEntity", "entities", "detail");
  const lignesEntites: Brut[] = Array.isArray(parEntite)
    ? (parEntite as Brut[]).map((x) => ({ ...objet(x), ...objet(objet(x).values) }))
    : Object.entries(objet(parEntite)).map(([k, x]) => ({ entityId: k, ...objet(objet(x).values ?? x) }));
  const blocs: [string, string, unknown][] = [
    ["Rapprochement", "rule", premier(r, "reconciliation")],
    ["Distribution", "bar_chart", premier(r, "distribution")],
    ["Taux appliqués", "currency_exchange", premier(r, "rates")],
    ["Entités exclues", "block", premier(r, "excluded", "exclusions")],
  ];
  const bandeaux = liste(premier(r, "banners", "notices")).map((b) => texte(b) || texte(premier(objet(b), "text", "message")));
  const empreintes = paires(premier(r, "hashes", "fingerprints"));
  return (
    <div className="flex flex-col gap-space-md">
      {bandeaux.filter(Boolean).map((b) => (
        <p key={b} className="flex items-start gap-space-xs rounded-lg bg-warning-tint p-space-sm text-body-sm text-warning">
          <span className="material-symbols-outlined text-icon-sm">info</span>
          {b}
        </p>
      ))}
      {valeurs.length > 0 && (
        <div className="grid gap-space-md sm:grid-cols-2 xl:grid-cols-4">
          {valeurs.map(([k, v, o]) => (
            <div key={k} className={cn(CARTE_G, "p-space-lg")}>
              <p className="text-label-sm font-semibold uppercase tracking-wide text-outline">{t(INDICATEURS[k] ?? k)}</p>
              <p className="tabular mt-1 text-headline-sm font-bold text-ink">{valeurLisible(v)}</p>
              {texte(o.method) && <p className="text-label-sm text-on-surface-variant">{t(METHODES[texte(o.method)] ?? texte(o.method))}</p>}
            </div>
          ))}
        </div>
      )}
      {lignesEntites.length > 0 && (
        <section className={cn(CARTE_G, "overflow-hidden")}>
          <h3 className={cn(TITRE_G, "p-space-lg")}>{t("Détail par entité")}</h3>
          <TableauBrut lignes={lignesEntites} nomEntite={nomEntite} />
        </section>
      )}
      <div className="grid gap-space-md lg:grid-cols-2">
        {blocs
          .filter(([, , v]) => v !== undefined && v !== null && (!Array.isArray(v) || v.length))
          .map(([l, i, v]) => (
            <section key={l} className={cn(CARTE_G, "overflow-hidden")}>
              <h3 className={cn(TITRE_G, "flex items-center gap-space-xs p-space-lg")}>
                <span className="material-symbols-outlined text-icon-sm text-forest">{i}</span>
                {t(l)}
              </h3>
              {Array.isArray(v) && typeof v[0] === "object" ? (
                <TableauBrut lignes={v as Brut[]} nomEntite={nomEntite} />
              ) : (
                <dl className="grid gap-space-xs px-space-lg pb-space-lg text-body-sm">
                  {paires(v).map(([k, x]) => (
                    <div key={k} className="flex gap-space-sm border-t border-line pt-space-xs">
                      <dt className="flex-1 text-on-surface-variant">{t(INDICATEURS[k] ?? k)}</dt>
                      <dd className="tabular font-semibold text-ink">{valeurLisible(x)}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </section>
          ))}
      </div>
      {empreintes.length > 0 && (
        <section className="rounded-xl bg-surface-container-low p-space-md">
          <p className="flex items-center gap-space-xs text-label-sm font-semibold uppercase tracking-wide text-outline">
            <span className="material-symbols-outlined text-icon-sm">fingerprint</span>
            {t("Empreintes")}
          </p>
          <dl className="mt-space-xs grid gap-1 text-label-sm">
            {empreintes.map(([k, v]) => (
              <div key={k} className="flex gap-space-sm">
                <dt className="w-32 shrink-0 text-on-surface-variant">{k}</dt>
                <dd className="min-w-0 truncate font-mono text-ink">{texte(v) || valeurLisible(v)}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {!valeurs.length && !lignesEntites.length && <p className="text-body-sm text-on-surface-variant">{t("Cette exécution ne porte pas encore de valeurs.")}</p>}
    </div>
  );
}

export function ResultatApi({ donnees }: { donnees: ConsolidationApi }) {
  const t = useT();
  const r = donnees.dernier;
  if (!r)
    return (
      <PremiersPas
        icone="insights"
        titre="Aucun résultat pour l’instant"
        texte="Le résultat apparaît ici après la première exécution d’un modèle approuvé : valeurs consolidées, détail par entité, rapprochement et taux."
        etapes={[
          ["Approuver un modèle", "Onglet Modèles."],
          ["Exécuter", "À une date d’arrêté."],
          ["Lire le résultat", "Figé, avec ses empreintes."],
        ]}
        action={
          <Link href="/consolidation" className={LIEN_G}>
            {t("Voir les modèles")}
            <span className="material-symbols-outlined text-icon-sm">arrow_forward</span>
          </Link>
        }
      />
    );
  return (
    <>
      <div className="flex flex-wrap items-center gap-space-md rounded-2xl bg-forest-darker px-space-lg py-space-md text-on-primary">
        <span className="material-symbols-outlined text-icon-md">lock</span>
        <p className="min-w-0 flex-1 text-body-sm">
          <span className="font-semibold">{texte(r._modeleNom) || t("Exécution")}</span>
          <span className="opacity-80">
            {" · "}
            {t("arrêtée au {d}", { d: jourFr(texte(premier(r, "asOf", "createdAt"))) })}
            {texte(r.reference) && ` · ${texte(r.reference)}`}
          </span>
        </p>
        <span className="text-label-sm opacity-80">{t("Résultat immuable")}</span>
      </div>
      <ResultatExecution r={r} entites={donnees.entites} />
    </>
  );
}
