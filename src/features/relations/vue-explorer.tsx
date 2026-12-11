"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { type Brut, liste, objet, texte } from "@/lib/api/brut";
import { cn } from "@/lib/cn";
import type { RelationsApi } from "@/lib/api/analyse-reelle";
import { CARTE_G, PremiersPas, TITRE_G } from "@/features/gouvernance/elements-api";
import { Bascule, jourFr, PuceType, RELATIONS, TYPES, typeDe } from "./elements-relations";
import { lireCarte } from "./actions-relations";
import { useT } from "@/i18n/client";

type Noeud = { cle: string; type: string; reference: string; libelle: string; statut: string; date: string; criticite: string; profondeur: number };
type Lien = { de: string; vers: string; relation: string };

const LARGEUR = 920;
const HAUTEUR = 760;
const RAYONS = [0, 150, 265, 360];

/** Disposition radiale : un anneau par profondeur, les enfants regroupés dans l’ordre angulaire de leur parent. */
function disposer(noeuds: Noeud[], liens: Lien[], centre: string) {
  const pos = new Map<string, { x: number; y: number; a: number }>();
  const cx = LARGEUR / 2;
  const cy = HAUTEUR / 2;
  pos.set(centre, { x: cx, y: cy, a: 0 });
  const max = Math.max(0, ...noeuds.map((n) => n.profondeur));
  for (let p = 1; p <= Math.min(max, 3); p++) {
    const anneau = noeuds.filter((n) => n.profondeur === p && n.cle !== centre);
    const parent = (n: Noeud) => {
      const l = liens.find((x) => (x.de === n.cle && pos.has(x.vers)) || (x.vers === n.cle && pos.has(x.de)));
      return l ? (pos.get(l.de === n.cle ? l.vers : l.de)?.a ?? 0) : 0;
    };
    const tries = anneau.map((n) => ({ n, a: parent(n) })).sort((a, b) => a.a - b.a || a.n.type.localeCompare(b.n.type));
    tries.forEach(({ n }, i) => {
      const a = -Math.PI / 2 + (i / tries.length) * 2 * Math.PI + (p % 2 ? 0 : Math.PI / Math.max(tries.length, 1));
      pos.set(n.cle, { x: cx + RAYONS[p] * Math.cos(a), y: cy + RAYONS[p] * Math.sin(a), a: (a + 2.5 * Math.PI) % (2 * Math.PI) });
    });
  }
  return pos;
}

export function ExplorerApi({ donnees }: { donnees: RelationsApi }) {
  const t = useT();
  const { objets } = donnees;
  const demande = useSearchParams().get("centre");
  const [centre, setCentre] = useState(() => demande || objets.find((o) => o.type === "risk")?.cle || objets[0]?.cle || "");
  const [profondeur, setProfondeur] = useState<"1" | "2" | "3">("2");
  const [vue, setVue] = useState<"graphe" | "liste">("graphe");
  const [masques, setMasques] = useState<string[]>([]);
  const [choisi, setChoisi] = useState<string | null>(null);
  const [res, setRes] = useState<{ donnees?: unknown; erreur?: string } | null>(null);
  const [enCours, lire] = useTransition();

  useEffect(() => {
    if (!centre) return;
    lire(async () => setRes(await lireCarte(centre, profondeur)));
  }, [centre, profondeur]);

  const carte = objet(res?.donnees);
  const tous: Noeud[] = useMemo(
    () =>
      liste(carte.nodes).map((n: Brut) => ({
        cle: texte(n.key),
        type: texte(n.type),
        reference: texte(n.reference),
        libelle: texte(n.label),
        statut: texte(n.status),
        date: texte(n.date),
        criticite: texte(n.criticality),
        profondeur: Number(n.depth) || 0,
      })),
    [carte.nodes],
  );
  const tousLiens: Lien[] = useMemo(() => liste(carte.edges).map((e) => ({ de: texte(e.from), vers: texte(e.to), relation: texte(e.relation) })), [carte.edges]);
  const visibles = tous.filter((n) => n.cle === centre || !masques.includes(n.type));
  const cles = new Set(visibles.map((n) => n.cle));
  const liens = tousLiens.filter((l) => cles.has(l.de) && cles.has(l.vers));
  const pos = useMemo(() => disposer(visibles, liens, centre), [visibles, liens, centre]);
  const types = [...new Set(tous.map((n) => n.type))];
  const selection = tous.find((n) => n.cle === (choisi ?? centre));
  const voisins = selection ? tousLiens.filter((l) => l.de === selection.cle || l.vers === selection.cle) : [];
  const parType = Object.keys(TYPES).filter((ty) => objets.some((o) => o.type === ty));

  if (!objets.length)
    return (
      <PremiersPas
        icone="hub"
        titre="Rien à cartographier pour l’instant"
        texte="La carte relie obligations, risques, contrôles, preuves, incidents et actions. Elle se remplit à mesure que les modules sont renseignés."
        etapes={[
          ["Renseigner les risques", "Et leurs contrôles."],
          ["Relier les preuves", "Aux contrôles."],
          ["Explorer", "Depuis n’importe quel objet."],
        ]}
      />
    );

  return (
    <>
      <section className={cn(CARTE_G, "flex flex-wrap items-end gap-space-md p-space-lg")}>
        <label className="flex min-w-72 flex-1 flex-col gap-1 text-label-sm text-on-surface-variant">
          {t("Objet au centre")}
          <select
            value={centre}
            onChange={(e) => {
              setCentre(e.target.value);
              setChoisi(null);
            }}
            className="h-10 rounded-lg border border-line bg-surface-container-lowest px-space-sm text-body-sm text-ink"
          >
            {!objets.some((o) => o.cle === centre) && <option value={centre}>{centre}</option>}
            {parType.map((ty) => (
              <optgroup key={ty} label={t(typeDe(ty).libelle)}>
                {objets
                  .filter((o) => o.type === ty)
                  .map((o) => (
                    <option key={o.cle} value={o.cle}>
                      {o.reference ? `${o.reference} · ` : ""}
                      {o.libelle.slice(0, 80)}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
        <div className="flex flex-col gap-1 text-label-sm text-on-surface-variant">
          <span aria-hidden="true">{t("Profondeur")}</span>
          <Bascule
            label={t("Profondeur")}
            valeur={profondeur}
            changer={setProfondeur}
            options={[
              { id: "1", libelle: "1" },
              { id: "2", libelle: "2" },
              { id: "3", libelle: "3" },
            ]}
          />
        </div>
        <div className="flex flex-col gap-1 text-label-sm text-on-surface-variant">
          <span aria-hidden="true">{t("Affichage")}</span>
          <Bascule
            label={t("Affichage")}
            valeur={vue}
            changer={setVue}
            options={[
              { id: "graphe", libelle: t("Carte") },
              { id: "liste", libelle: t("Liste") },
            ]}
          />
        </div>
        <a
          href={`/relations/export?center=${encodeURIComponent(centre)}`}
          className="inline-flex h-10 items-center gap-space-xs rounded-lg border border-line px-space-md text-body-sm font-semibold text-ink hover:bg-surface-container-low"
        >
          <span className="material-symbols-outlined text-icon-sm">download</span>
          {t("Exporter (CSV)")}
        </a>
        {types.length > 1 && (
          <div className="flex w-full flex-wrap items-center gap-space-xs border-t border-line pt-space-md">
            <span className="mr-space-xs text-label-sm text-on-surface-variant">{t("Types affichés :")}</span>
            {types.map((ty) => {
              const actif = !masques.includes(ty);
              return (
                <button
                  key={ty}
                  type="button"
                  aria-pressed={actif}
                  onClick={() => setMasques((m) => (actif ? [...m, ty] : m.filter((x) => x !== ty)))}
                  className={cn("rounded-full transition-opacity", !actif && "opacity-40")}
                >
                  <PuceType type={ty} />
                </button>
              );
            })}
          </div>
        )}
      </section>

      <div className="grid items-start gap-space-md xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className={cn(CARTE_G, "relative min-w-0 overflow-hidden")} aria-busy={enCours}>
          {enCours && <div className="absolute inset-x-0 top-0 h-1 animate-pulse bg-forest-secondary" />}
          {res?.erreur ? (
            <p className="p-space-xl text-center text-body-sm text-error">{res.erreur}</p>
          ) : !tous.length ? (
            <p className="p-space-xl text-center text-body-sm text-on-surface-variant">{enCours || !res ? t("Lecture de la carte…") : t("Aucune relation visible depuis cet objet.")}</p>
          ) : vue === "graphe" ? (
            <svg viewBox={`0 0 ${LARGEUR} ${HAUTEUR}`} className="block h-auto w-full bg-surface-container-lowest" role="img" aria-label={t("Carte des relations")}>
              {RAYONS.slice(1, Math.min(4, Number(profondeur) + 1)).map((r) => (
                <circle key={r} cx={LARGEUR / 2} cy={HAUTEUR / 2} r={r} className="fill-none stroke-line" strokeDasharray="4 6" />
              ))}
              {liens.map((l, i) => {
                const a = pos.get(l.de);
                const b = pos.get(l.vers);
                if (!a || !b) return null;
                const vif = selection && (l.de === selection.cle || l.vers === selection.cle);
                return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={vif ? "stroke-forest" : "stroke-outline-variant"} strokeWidth={vif ? 2 : 1} />;
              })}
              {visibles.map((n) => {
                const p = pos.get(n.cle);
                if (!p) return null;
                const estCentre = n.cle === centre;
                const estChoisi = n.cle === selection?.cle;
                const r = estCentre ? 26 : 15;
                // Libellé affiché si l’anneau laisse environ 90 px par objet ; sinon au survol (title).
                const dense = visibles.filter((x) => x.profondeur === n.profondeur).length * 90 > 2 * Math.PI * RAYONS[Math.min(n.profondeur, 3)];
                return (
                  <g key={n.cle} transform={`translate(${p.x} ${p.y})`} className="cursor-pointer" onClick={() => setChoisi(n.cle)}>
                    <title>{`${n.reference ? `${n.reference} · ` : ""}${n.libelle}`}</title>
                    {estChoisi && <circle r={r + 6} className="fill-forest-tint" />}
                    <circle r={r} className={cn(typeDe(n.type).noeud, "stroke-surface-container-lowest")} strokeWidth={3} />
                    <text textAnchor="middle" dominantBaseline="central" className="material-symbols-outlined pointer-events-none fill-on-primary" fontSize={estCentre ? 24 : 15}>
                      {typeDe(n.type).icone}
                    </text>
                    {(!dense || estCentre || estChoisi) && (
                      <text y={r + 14} textAnchor="middle" className={cn("pointer-events-none fill-ink", estCentre ? "font-bold" : "")} fontSize={estCentre ? 13 : 11}>
                        {(n.reference || n.libelle).slice(0, estCentre ? 40 : 18)}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          ) : (
            <ul className="flex flex-col p-space-md">
              {liste(carte.list).map((l, i) => (
                <li key={i} className="flex items-center gap-space-sm border-b border-line py-space-xs text-body-sm last:border-0" style={{ paddingLeft: `${(Number(l.level) || 0) * 24}px` }}>
                  {(Number(l.level) || 0) > 0 && <span className="material-symbols-outlined text-icon-xs text-outline">subdirectory_arrow_right</span>}
                  <PuceType type={texte(l.type)} />
                  <button type="button" onClick={() => setChoisi(texte(l.key))} className="min-w-0 flex-1 truncate text-left text-ink hover:underline">
                    {texte(l.label)}
                  </button>
                  {texte(l.relation) && <span className="text-label-sm text-on-surface-variant">{t(RELATIONS[texte(l.relation)] ?? texte(l.relation))}</span>}
                </li>
              ))}
            </ul>
          )}
          {tous.length > 0 && (
            <p className="border-t border-line px-space-lg py-space-sm text-label-sm text-on-surface-variant">
              {t("{n} objets, {l} relations · seuls les objets que vous pouvez consulter sont affichés.", { n: visibles.length, l: liens.length })}
            </p>
          )}
        </section>

        <aside className={cn(CARTE_G, "p-space-lg")}>
          {selection ? (
            <>
              <PuceType type={selection.type} />
              <p className="mt-space-sm text-body-lg font-bold text-ink">{selection.libelle}</p>
              {selection.reference && <p className="tabular text-label-sm text-on-surface-variant">{selection.reference}</p>}
              <dl className="mt-space-md grid grid-cols-2 gap-space-sm text-body-sm">
                {[
                  ["Statut", selection.statut || "–"],
                  ["Criticité", selection.criticite || "–"],
                  ["Date", jourFr(selection.date)],
                  ["Profondeur", String(selection.profondeur)],
                ].map(([l, v]) => (
                  <div key={l} className="rounded-lg bg-surface-container-low p-space-sm">
                    <dt className="text-label-sm text-on-surface-variant">{t(l)}</dt>
                    <dd className="font-semibold text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
              <h3 className={cn(TITRE_G, "mt-space-lg")}>{t("Relations ({n})", { n: voisins.length })}</h3>
              <ul className="mt-space-sm flex max-h-72 flex-col gap-space-xs overflow-y-auto">
                {voisins.map((l, i) => {
                  const autre = tous.find((n) => n.cle === (l.de === selection.cle ? l.vers : l.de));
                  if (!autre) return null;
                  return (
                    <li key={i}>
                      <button
                        type="button"
                        onClick={() => setChoisi(autre.cle)}
                        className="flex w-full items-center gap-space-xs rounded-lg px-space-xs py-1 text-left text-body-sm hover:bg-surface-container-low"
                      >
                        <span className={cn("material-symbols-outlined text-icon-sm", typeDe(autre.type).puce.split(" ")[1])}>{typeDe(autre.type).icone}</span>
                        <span className="min-w-0 flex-1 truncate">{autre.reference || autre.libelle}</span>
                        {l.relation && <span className="text-label-sm text-on-surface-variant">{t(RELATIONS[l.relation] ?? l.relation)}</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
              {selection.cle !== centre && (
                <button
                  type="button"
                  onClick={() => {
                    setCentre(selection.cle);
                    setChoisi(null);
                  }}
                  className="mt-space-md inline-flex h-9 w-full items-center justify-center gap-space-xs rounded-lg bg-forest text-body-sm font-semibold text-on-primary hover:bg-forest-dark"
                >
                  <span className="material-symbols-outlined text-icon-sm">center_focus_strong</span>
                  {t("Centrer la carte ici")}
                </button>
              )}
            </>
          ) : (
            <p className="text-body-sm text-on-surface-variant">{t("Choisissez un objet sur la carte pour voir ses relations.")}</p>
          )}
        </aside>
      </div>
    </>
  );
}
