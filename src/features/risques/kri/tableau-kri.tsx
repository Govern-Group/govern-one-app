"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { Badge, Button, Drawer, Field, Input, Textarea, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatNombre } from "@/lib/format";
import { statutKri } from "@/lib/kri";
import type { CategorieRisque } from "@/types/risques";
import type { FrequenceKri, KriDetaille, StatutKri } from "@/types/risques-kri";
import { BoutonReinitialiser, ChampRecherche, ENTETE_TABLEAU, Initiales, ListeDeroulante } from "../filtres-vue";
import { CourbeKri, formatValeurKri, sensSeuil, STATUT_KRI } from "./commun";
import { GestionKriApi } from "./gestion-kri";
import { EtatKriApi, SaisieKriApi } from "./saisie-kri";

/** Valeur courante, ou tiret pour un KRI de l’API encore jamais mesuré. */
const valeurAffichee = (k: KriDetaille) => (k.historique.length ? formatValeurKri(k.valeur, k.unite) : "—");

type Props = { kris: KriDetaille[]; periodes: string[]; categories: CategorieRisque[]; /** Responsables possibles (API réelle). */ responsables?: { value: string; label: string }[] };

const FREQUENCES: FrequenceKri[] = ["Quotidienne", "Hebdomadaire", "Mensuelle", "Trimestrielle"];
const STATUTS: StatutKri[] = ["alerte", "non-mesure", "vigilance", "normal"];

/** Indicateur après prise en compte des mesures saisies pendant la session. */
function appliquerMesure(k: KriDetaille, mesure: number | undefined): KriDetaille {
  if (mesure === undefined) return k;
  const historique = [...k.historique.slice(0, -1), mesure];
  const precedente = historique[historique.length - 2];
  return {
    ...k,
    historique,
    valeur: mesure,
    statut: statutKri(k, mesure),
    variation: precedente ? Math.round(((mesure - precedente) / precedente) * 1000) / 10 : 0,
    derniereMesure: "17/03/2025",
    aTemps: true,
  };
}

function Variation({ kri }: { kri: KriDetaille }) {
  if (kri.variation === 0) return <span className="font-caption text-caption text-outline">Stable</span>;
  const defavorable = kri.variation > 0 === (kri.sens === "hausse");
  return (
    <span className={cn("inline-flex items-center gap-0.5 font-caption text-caption tabular", defavorable ? "text-error" : "text-secondary")}>
      <span className="material-symbols-outlined text-icon-xs">{kri.variation > 0 ? "arrow_upward" : "arrow_downward"}</span>
      {formatNombre(Math.abs(kri.variation))} %
    </span>
  );
}

/** Filtres, tableau des indicateurs et tiroir de détail avec saisie d'une mesure. */
export function TableauKri({ kris, periodes, categories, responsables = [] }: Props) {
  const toast = useToast();
  const [recherche, setRecherche] = useState("");
  const [categorie, setCategorie] = useState("");
  const [statut, setStatut] = useState("");
  const [frequence, setFrequence] = useState("");
  const [mesures, setMesures] = useState<Record<string, number>>({});
  const [ouvert, setOuvert] = useState<string | null>(null);

  const liste = useMemo(() => kris.map((k) => appliquerMesure(k, mesures[k.code])), [kris, mesures]);
  const filtres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return liste.filter(
      (k) =>
        (!q || [k.code, k.libelle, k.risqueId, k.risqueLibelle, k.proprietaire.nom, k.source].some((t) => t.toLowerCase().includes(q))) &&
        (!categorie || k.categorie === categorie) &&
        (!statut || k.statut === statut) &&
        (!frequence || k.frequence === frequence),
    );
  }, [liste, recherche, categorie, statut, frequence]);
  const selection = liste.find((k) => k.code === ouvert) ?? null;

  const reinitialiser = () => {
    setRecherche("");
    setCategorie("");
    setStatut("");
    setFrequence("");
  };

  const enregistrer = (kri: KriDetaille, valeur: number) => {
    setMesures((m) => ({ ...m, [kri.code]: valeur }));
    const nouveau = statutKri(kri, valeur);
    toast({
      title: `Mesure enregistrée pour ${kri.code}`,
      description:
        nouveau === "alerte"
          ? `${formatValeurKri(valeur, kri.unite)} : limite de tolérance franchie, ${kri.proprietaire.nom} et le Comité des Risques sont notifiés.`
          : `${formatValeurKri(valeur, kri.unite)} : ${STATUT_KRI[nouveau].libelle.toLowerCase()}. Horodatage ajouté à la piste d'audit.`,
      tone: nouveau === "alerte" ? "danger" : nouveau === "vigilance" ? "warning" : "success",
    });
  };

  return (
    <>
      <div className="space-y-space-md rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-space-xl shadow-xs">
        <div className="grid grid-cols-1 items-center gap-space-sm md:grid-cols-12">
          <div className="md:col-span-6">
            <ChampRecherche label="Rechercher un indicateur" placeholder="Rechercher par code, libellé, risque lié, propriétaire, source..." value={recherche} onChange={setRecherche} />
          </div>
          <div className="md:col-span-2">
            <ListeDeroulante label="Catégorie" value={categorie} onChange={setCategorie}>
              <option value="">Toutes catégories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.libelle}
                </option>
              ))}
            </ListeDeroulante>
          </div>
          <div className="md:col-span-2">
            <ListeDeroulante label="Statut" value={statut} onChange={setStatut}>
              <option value="">Tous statuts</option>
              {STATUTS.map((s) => (
                <option key={s} value={s}>
                  {STATUT_KRI[s].libelle}
                </option>
              ))}
            </ListeDeroulante>
          </div>
          <div className="md:col-span-2">
            <ListeDeroulante label="Fréquence" value={frequence} onChange={setFrequence}>
              <option value="">Toutes fréquences</option>
              {FREQUENCES.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </ListeDeroulante>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-space-sm border-t border-outline-variant/20 pt-space-xs font-caption text-caption text-outline">
          <div className="flex flex-wrap items-center gap-space-md">
            <span className="font-semibold text-primary tabular">{filtres.length} indicateurs affichés</span>
            <span>•</span>
            {STATUTS.map((s) => (
              <span key={s} className="flex items-center gap-1">
                <span className={cn("h-2 w-2 rounded-full", STATUT_KRI[s].fond)} />
                <span className="tabular">{filtres.filter((k) => k.statut === s).length}</span> {STATUT_KRI[s].libelle}
              </span>
            ))}
          </div>
          <BoutonReinitialiser onClick={reinitialiser} />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-outline-variant/40 bg-surface-container-lowest shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className={ENTETE_TABLEAU}>
                <th className="w-24 px-4" scope="col">
                  Code
                </th>
                <th className="min-w-56 px-3" scope="col">
                  Indicateur &amp; risque lié
                </th>
                <th className="min-w-40 px-3" scope="col">
                  Propriétaire
                </th>
                <th className="min-w-28 px-3 text-right" scope="col">
                  Valeur
                </th>
                <th className="w-36 px-3" scope="col">
                  Tendance &amp; seuils
                </th>
                <th className="min-w-36 px-3" scope="col">
                  Statut &amp; collecte
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30 font-body-sm text-body-sm text-on-surface">
              {filtres.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-space-xl text-center font-caption text-caption text-outline">
                    Aucun indicateur ne correspond aux filtres sélectionnés.
                  </td>
                </tr>
              )}
              {filtres.map((k) => {
                const s = STATUT_KRI[k.statut];
                const alerte = k.statut === "alerte";
                return (
                  <tr
                    key={k.code}
                    onClick={() => setOuvert(k.code)}
                    className={cn(
                      "group cursor-pointer transition-colors",
                      alerte ? "border-l-4 border-l-error bg-error-container/10 hover:bg-error-container/20" : "hover:bg-surface-container-low/40",
                    )}
                  >
                    <td className="px-4">
                      <button
                        type="button"
                        className={cn("font-mono font-semibold whitespace-nowrap hover:underline", alerte ? "text-error" : "text-primary")}
                        onClick={(e) => {
                          e.stopPropagation();
                          setOuvert(k.code);
                        }}
                      >
                        {k.code}
                      </button>
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-label-md text-label-md font-semibold text-on-surface group-hover:text-primary">{k.libelle}</div>
                      <div className="mt-0.5 flex min-w-0 items-center gap-1 font-caption text-caption text-outline">
                        <Link href={`/risques/${k.risqueId}`} onClick={(e) => e.stopPropagation()} className="shrink-0 font-semibold text-secondary hover:underline">
                          {k.risqueReference ?? k.risqueId}
                        </Link>
                        <span className="line-clamp-1">{k.risqueLibelle}</span>
                      </div>
                    </td>
                    <td className="px-3">
                      <div className="flex items-center gap-2">
                        <Initiales initiales={k.proprietaire.initiales} />
                        <div className="min-w-0">
                          <div className="truncate font-label-sm text-label-sm font-semibold">{k.proprietaire.nom}</div>
                          <div className="truncate font-caption text-caption text-outline">{k.entiteLibelle}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 text-right">
                      <div className={cn("font-label-md text-label-md font-bold whitespace-nowrap tabular", alerte ? "text-error" : "text-primary")}>{valeurAffichee(k)}</div>
                      <Variation kri={k} />
                    </td>
                    <td className="px-3">
                      <CourbeKri valeurs={k.historique} kri={k} statut={k.statut} className="h-8 w-28" />
                      <div className="mt-1 font-caption text-caption whitespace-nowrap tabular">
                        <span className="text-warning">
                          Vig. {sensSeuil(k)} {formatNombre(k.seuilVigilance)}
                        </span>
                        <span className="text-outline"> • </span>
                        <span className="text-error">
                          Lim. {sensSeuil(k)} {formatNombre(k.seuilAlerte)}
                        </span>
                      </div>
                    </td>
                    <td className="px-3">
                      {k.api && k.api.etat !== "active" ? (
                        <EtatKriApi etat={k.api.etat} />
                      ) : (
                        <Badge tone={s.ton} icon={s.icone} size="sm">
                          {s.libelle}
                        </Badge>
                      )}
                      <div className={cn("mt-1 font-caption text-caption", k.aTemps ? "text-outline" : "font-semibold text-error")}>
                        {k.aTemps ? `${k.frequence} • ${k.derniereMesure}` : `${k.frequence} • collecte en retard`}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <DetailKri kri={selection} periodes={periodes} responsables={responsables} onClose={() => setOuvert(null)} onMesure={enregistrer} />
    </>
  );
}

function DetailKri({
  kri,
  periodes,
  responsables,
  onClose,
  onMesure,
}: {
  kri: KriDetaille | null;
  periodes: string[];
  responsables: { value: string; label: string }[];
  onClose: () => void;
  onMesure: (k: KriDetaille, v: number) => void;
}) {
  const toast = useToast();
  const [valeur, setValeur] = useState("");
  const [commentaire, setCommentaire] = useState("");
  const [erreur, setErreur] = useState("");

  const soumettre = (e: FormEvent) => {
    e.preventDefault();
    if (!kri) return;
    const nombre = Number(valeur.replace(/\s/g, "").replace(",", "."));
    if (!valeur.trim() || Number.isNaN(nombre)) {
      setErreur("Saisissez une valeur numérique.");
      return;
    }
    onMesure(kri, nombre);
    setValeur("");
    setCommentaire("");
    setErreur("");
  };

  const s = kri ? STATUT_KRI[kri.statut] : null;
  const periodesKri = kri?.api ? kri.api.periodes : periodes;
  return (
    <Drawer
      open={!!kri}
      onClose={onClose}
      width="max-w-2xl"
      title={kri ? `${kri.code} • ${kri.libelle}` : ""}
      description={kri ? `${kri.categorieLibelle} • ${kri.entiteLibelle}` : undefined}
      footer={
        kri && (
          <>
            <Button variant="secondary" size="sm" icon="open_in_new" href={`/risques/${kri.risqueId}`}>
              Fiche du risque {kri.risqueReference ?? kri.risqueId}
            </Button>
            {!kri.api && (
              <Button
                size="sm"
                icon="campaign"
                onClick={() =>
                  toast({
                    title: `${kri.code} escaladé au Comité des Risques`,
                    description: `Inscription à l'ordre du jour de la prochaine séance ; ${kri.proprietaire.nom} est notifié.`,
                  })
                }
              >
                Escalader au Comité des Risques
              </Button>
            )}
          </>
        )
      }
    >
      {kri && s && (
        <div className="space-y-space-lg">
          <div className="flex flex-wrap items-end justify-between gap-space-md">
            <div>
              <div className="font-label-sm text-label-sm font-semibold tracking-wider text-outline uppercase">Dernière mesure • {kri.derniereMesure}</div>
              <div className={cn("font-headline-xl text-headline-xl font-bold tabular", kri.statut === "alerte" ? "text-error" : "text-primary")}>{valeurAffichee(kri)}</div>
            </div>
            <div className="flex flex-wrap items-center gap-space-xs">
              {kri.api && <EtatKriApi etat={kri.api.etat} />}
              <Badge tone={s.ton} icon={s.icone} size="md">
                {s.libelle}
              </Badge>
            </div>
          </div>

          <div className="rounded-lg border border-outline-variant/40 bg-surface-container-low/50 p-space-md">
            <CourbeKri valeurs={kri.historique} kri={kri} statut={kri.statut} grand />
            <div className="mt-space-xs flex justify-between font-caption text-caption text-outline">
              {periodesKri.map((p) => (
                <span key={p}>{p}</span>
              ))}
            </div>
            <div className="mt-space-sm flex flex-wrap gap-space-md border-t border-outline-variant/30 pt-space-sm font-caption text-caption tabular">
              <span className="text-warning">
                ┄ Vigilance {sensSeuil(kri)} {formatValeurKri(kri.seuilVigilance, kri.unite)}
              </span>
              <span className="text-error">
                ╌ Limite de tolérance {sensSeuil(kri)} {formatValeurKri(kri.seuilAlerte, kri.unite)}
              </span>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-x-space-lg gap-y-space-md sm:grid-cols-2">
            {(
              [
                [
                  "Risque lié",
                  <Link key="r" href={`/risques/${kri.risqueId}`} className="font-semibold text-secondary hover:underline">{`${kri.risqueReference ?? kri.risqueId} — ${kri.risqueLibelle}`}</Link>,
                ],
                ["Propriétaire", kri.proprietaire.role ? `${kri.proprietaire.nom} (${kri.proprietaire.role})` : kri.proprietaire.nom],
                ["Fréquence de collecte", `${kri.frequence} • ${kri.collecte}`],
                ["Source de la donnée", kri.source],
              ] as const
            ).map(([terme, valeur]) => (
              <div key={terme}>
                <dt className="font-label-sm text-label-sm font-semibold tracking-wider text-outline uppercase">{terme}</dt>
                <dd className="mt-0.5 font-body-sm text-body-sm text-on-surface">{valeur}</dd>
              </div>
            ))}
          </dl>

          {kri.commentaire && (
            <div className="flex gap-space-sm rounded-lg border border-outline-variant/40 p-space-md">
              <span className="material-symbols-outlined text-icon-md text-secondary">sticky_note_2</span>
              <p className="font-body-sm text-body-sm text-on-surface-variant">{kri.commentaire}</p>
            </div>
          )}

          <div>
            <h3 className="font-label-md text-label-md font-semibold text-primary">Historique des mesures</h3>
            <table className="mt-space-xs w-full text-left font-body-sm text-body-sm">
              <tbody className="divide-y divide-outline-variant/30">
                {kri.api && kri.api.mesures.length === 0 && (
                  <tr>
                    <td className="py-1.5 text-outline">Aucune mesure saisie.</td>
                  </tr>
                )}
                {(kri.api
                  ? kri.api.mesures.map((m) => ({ v: m.valeur ?? 0, p: new Date(m.periode).toLocaleDateString("fr-FR"), st: m.statut })).reverse()
                  : kri.historique.map((v, i) => ({ v, p: periodes[i], st: statutKri(kri, v) }))
                )
                  .reverse()
                  .map(({ v, p, st }, i) => (
                    <tr key={`${p}-${i}`}>
                      <td className="py-1.5 text-on-surface-variant">{p}</td>
                      <td className="py-1.5 text-right font-semibold tabular">{formatValeurKri(v, kri.unite)}</td>
                      <td className="py-1.5 pl-space-md text-right">
                        <span className={cn("inline-flex items-center gap-1 font-caption text-caption", st === "alerte" ? "text-error" : st === "vigilance" ? "text-warning" : "text-secondary")}>
                          <span className={cn("h-1.5 w-1.5 rounded-full", STATUT_KRI[st].fond)} />
                          {STATUT_KRI[st].libelle}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {kri.api ? (
            <>
              <SaisieKriApi kri={kri} />
              <GestionKriApi kri={kri} responsables={responsables} />
            </>
          ) : (
            <form onSubmit={soumettre} className="space-y-space-sm rounded-lg border border-outline-variant/40 p-space-md">
              <h3 className="font-label-md text-label-md font-semibold text-primary">Saisir une nouvelle mesure</h3>
              <div className="grid grid-cols-1 gap-space-sm sm:grid-cols-3">
                <Field label={`Valeur (${kri.unite})`} htmlFor="kri-valeur" error={erreur || undefined}>
                  <Input id="kri-valeur" inputMode="decimal" value={valeur} invalid={!!erreur} onChange={(e) => setValeur(e.target.value)} placeholder={formatNombre(kri.valeur)} />
                </Field>
                <Field label="Commentaire" htmlFor="kri-commentaire" className="sm:col-span-2">
                  <Textarea id="kri-commentaire" rows={1} value={commentaire} onChange={(e) => setCommentaire(e.target.value)} placeholder="Contexte de la mesure, justificatif..." />
                </Field>
              </div>
              <div className="flex justify-end">
                <Button type="submit" size="sm" variant="secondary" icon="save">
                  Enregistrer la mesure
                </Button>
              </div>
            </form>
          )}
        </div>
      )}
    </Drawer>
  );
}
