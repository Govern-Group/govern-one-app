"use client";

import Link from "next/link";
import { useState } from "react";
import { type Brut, liste, objet, texte } from "@/lib/api/brut";
import { cn } from "@/lib/cn";
import type { RelationsApi } from "@/lib/api/analyse-reelle";
import { CARTE_G, Indicateur, LIEN_G, PucesFiltre, TITRE_G } from "@/features/gouvernance/elements-api";
import { Chaine, PuceType, typeDe } from "./elements-relations";
import { useT } from "@/i18n/client";

const typesRegle = (r: Brut) => liste(objet(r.current).types ?? r.types).map(texte);
/** Objet à placer au centre de la carte : celui du lien fourni par l’API, sinon type:id. */
const centreDe = (x: Brut) => new URLSearchParams(texte(x.link).split("?")[1] ?? "").get("centre") || `${texte(x.type)}:${texte(x.id)}`;
const libelleRegle = (r: Brut) => texte(r.label) || texte(r.key);

export function RupturesApi({ donnees }: { donnees: RelationsApi }) {
  const t = useT();
  const { ruptures, regles, entites, calculeLe, inactives } = donnees;
  const [filtre, setFiltre] = useState("toutes");
  const nomEntite = (id: string) => entites.find((e) => e.id === id)?.nom ?? "";

  if (!ruptures.length)
    return (
      <div className={cn(CARTE_G, "flex items-start gap-space-md p-space-xl")}>
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-success-tint text-success">
          <span className="material-symbols-outlined text-icon-lg">link</span>
        </span>
        <div>
          <p className={TITRE_G}>{t("Toutes les chaînes sont complètes")}</p>
          <p className="mt-1 text-body-sm text-on-surface-variant">
            {t("Aucun objet ne manque d’un maillon attendu par les règles en vigueur.")}
            {calculeLe && ` ${t("Calculé le {d}.", { d: new Date(calculeLe).toLocaleString("fr-FR") })}`}
          </p>
        </div>
      </div>
    );

  const groupes = regles
    .map((r) => ({ r, lignes: ruptures.filter((x) => texte(x.rule) === texte(r.key)) }))
    .concat([{ r: { key: "", label: "Autres règles" } as Brut, lignes: ruptures.filter((x) => !regles.some((r) => texte(r.key) === texte(x.rule))) }])
    .filter((g) => g.lignes.length);
  const visibles = groupes.filter((g) => filtre === "toutes" || texte(g.r.key) === filtre);
  const parType = [...new Set(ruptures.map((r) => texte(r.type)))].map((ty) => [ty, ruptures.filter((r) => texte(r.type) === ty).length] as const);

  return (
    <>
      <div className="grid gap-space-md md:grid-cols-2 xl:grid-cols-4">
        <Indicateur icone="link_off" valeur={ruptures.length} libelle={t("Chaînes rompues")} ton="danger" />
        <Indicateur icone="account_tree" valeur={groupes.length} libelle={t("Règles concernées")} ton="warning" />
        <Indicateur icone="scatter_plot" valeur={ruptures.filter((r) => texte(r.kind) === "orphan").length} libelle={t("Objets orphelins")} ton="info" />
        <Indicateur icone="schedule" valeur={calculeLe ? new Date(calculeLe).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : "–"} libelle={t("Dernier calcul")} ton="forest" />
      </div>
      <div className="grid items-start gap-space-md xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex min-w-0 flex-col gap-space-md">
          {groupes.length > 1 && (
            <PucesFiltre
              label={t("Filtrer par règle")}
              actif={filtre}
              choisir={setFiltre}
              options={[{ id: "toutes", libelle: t("Toutes"), n: ruptures.length }, ...groupes.map((g) => ({ id: texte(g.r.key), libelle: t(libelleRegle(g.r)), n: g.lignes.length }))]}
            />
          )}
          {visibles.map(({ r, lignes }) => {
            const types = typesRegle(r);
            return (
              <section key={texte(r.key) || "autres"} className={cn(CARTE_G, "overflow-hidden")}>
                <div className="flex flex-wrap items-center gap-space-sm p-space-lg">
                  <div className="min-w-0 flex-1">
                    <h2 className={TITRE_G}>{t(libelleRegle(r))}</h2>
                    {types.length > 0 && (
                      <div className="mt-space-xs">
                        <Chaine types={types} />
                      </div>
                    )}
                  </div>
                  <span className="rounded-full bg-danger-tint px-2 py-0.5 text-label-sm font-semibold text-danger">{t("{n} rupture(s)", { n: lignes.length })}</span>
                </div>
                <ul>
                  {lignes.map((x, i) => {
                    const manquant = texte(x.missing);
                    const ent = nomEntite(texte(x.entityId));
                    return (
                      <li key={`${texte(x.id)}-${i}`} className="flex flex-wrap items-center gap-space-md border-t border-line px-space-lg py-space-md">
                        <div className="min-w-0 flex-1">
                          <p className="flex flex-wrap items-center gap-space-xs">
                            <PuceType type={texte(x.type)} />
                            <span className="tabular font-mono text-label-sm font-bold text-ink">{texte(x.reference)}</span>
                            {texte(x.kind) === "orphan" && <span className="rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm text-on-surface-variant">{t("Orphelin")}</span>}
                          </p>
                          <p className="mt-0.5 truncate text-body-sm text-ink">{texte(x.label)}</p>
                          <p className="text-label-sm text-on-surface-variant">
                            {t("Manque : {m}", { m: t(typeDe(manquant).libelle).toLowerCase() })}
                            {ent && ` · ${ent}`}
                          </p>
                        </div>
                        {types.length > 0 && (
                          <div className="hidden lg:block">
                            <Chaine types={types} present={texte(x.type)} manquant={manquant} />
                          </div>
                        )}
                        <Link href={`/relations?centre=${encodeURIComponent(centreDe(x))}`} className={LIEN_G}>
                          {t("Voir sur la carte")}
                          <span className="material-symbols-outlined text-icon-sm">hub</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
        <div className="flex flex-col gap-space-md">
          <section className={cn(CARTE_G, "p-space-lg")}>
            <h2 className={TITRE_G}>{t("Par type d’objet")}</h2>
            <ul className="mt-space-md flex flex-col gap-space-sm">
              {parType.map(([ty, n]) => (
                <li key={ty} className="flex items-center gap-space-sm text-body-sm">
                  <PuceType type={ty} />
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-container-high">
                    <span className="block h-full rounded-full bg-danger" style={{ width: `${(n / ruptures.length) * 100}%` }} />
                  </span>
                  <span className="tabular w-5 text-right font-semibold">{n}</span>
                </li>
              ))}
            </ul>
          </section>
          <section className={cn(CARTE_G, "p-space-lg")}>
            <h2 className={TITRE_G}>{t("Comment réparer")}</h2>
            <p className="mt-1 text-body-sm text-on-surface-variant">
              {t("Ouvrez l’objet dans son module et reliez-lui le maillon manquant (un contrôle à un risque, une preuve à un contrôle…). Les brouillons ne comptent pas.")}
            </p>
            {inactives.length > 0 && <p className="mt-space-sm text-label-sm text-warning">{t("{n} règle(s) inactive(s) ignorée(s).", { n: inactives.length })}</p>}
          </section>
        </div>
      </div>
    </>
  );
}
