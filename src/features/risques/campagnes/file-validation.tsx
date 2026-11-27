"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, RiskChip, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { ProprietaireRisque, TendanceRisque } from "@/types/risques";
import type { RevueRisque } from "@/types/risques-campagnes";
import { BoutonReinitialiser, ChampRecherche, ENTETE_TABLEAU, Initiales, ListeDeroulante } from "../filtres-vue";

type Decision = "validee" | "renvoyee";
type Vue = "a-valider" | "toutes";

const TENDANCE: Record<TendanceRisque, { icone: string; libelle: string; classe: string }> = {
  hausse: { icone: "trending_up", libelle: "En hausse", classe: "text-error" },
  stable: { icone: "trending_flat", libelle: "Stable", classe: "text-outline" },
  baisse: { icone: "trending_down", libelle: "En baisse", classe: "text-secondary" },
};

const PAS = 20;

/** File de validation de 2nde ligne et liste complète des revues de la campagne. */
export function FileValidation({ revues, proprietaires }: { revues: RevueRisque[]; proprietaires: ProprietaireRisque[] }) {
  const toast = useToast();
  const [vue, setVue] = useState<Vue>("a-valider");
  const [recherche, setRecherche] = useState("");
  const [proprietaire, setProprietaire] = useState("");
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [limite, setLimite] = useState(PAS);

  const enAttente = revues.filter((r) => r.statut === "soumise" && !decisions[r.risqueId]);
  const filtres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return revues.filter(
      (r) =>
        (vue === "toutes" || r.statut === "soumise") &&
        (!q || [r.risqueId, r.libelle, r.proprietaire.nom].some((t) => t.toLowerCase().includes(q))) &&
        (!proprietaire || r.proprietaire.utilisateurId === proprietaire),
    );
  }, [revues, vue, recherche, proprietaire]);
  const visibles = filtres.slice(0, limite);

  const decider = (r: RevueRisque, d: Decision) => {
    setDecisions((x) => ({ ...x, [r.risqueId]: d }));
    toast(
      d === "validee"
        ? { title: `Revue de ${r.risqueId} validée`, description: `Cotation ${r.score}/25 figée pour la campagne T1 2025.` }
        : { title: `Revue de ${r.risqueId} renvoyée`, description: `${r.proprietaire.nom} est invité à compléter son argumentaire.`, tone: "warning" },
    );
  };
  const toutValider = () => {
    setDecisions((x) => ({ ...x, ...Object.fromEntries(enAttente.map((r) => [r.risqueId, "validee" as const])) }));
    toast({ title: `${enAttente.length} revues validées`, description: "La campagne est prête pour la présentation au Comité des Risques du 27/03/2025." });
  };

  const onglet = (id: Vue, libelle: string, nombre: number) => (
    <button
      type="button"
      onClick={() => {
        setVue(id);
        setLimite(PAS);
      }}
      aria-pressed={vue === id}
      className={cn(
        "flex h-9 items-center gap-space-xs rounded-md px-space-md font-label-md text-label-md transition-colors",
        vue === id ? "bg-primary-container font-semibold text-on-primary" : "text-on-surface-variant hover:bg-surface-container",
      )}
    >
      {libelle}
      <span className={cn("rounded px-1.5 text-mini font-semibold tabular", vue === id ? "bg-on-primary/20" : "bg-surface-container-high")}>{nombre}</span>
    </button>
  );

  return (
    <section className="overflow-hidden rounded-xl border border-outline-variant/40 bg-surface-container-lowest shadow-xs">
      <div className="space-y-space-md border-b border-outline-variant/40 p-space-xl">
        <div className="flex flex-wrap items-center justify-between gap-space-md">
          <div>
            <h2 className="font-headline-sm text-headline-sm font-semibold text-primary">Revues des propriétaires</h2>
            <p className="mt-0.5 font-caption text-caption text-on-surface-variant">Challenge de la cotation résiduelle proposée et validation par la Direction des Risques (2nde ligne).</p>
          </div>
          <div className="flex items-center gap-space-xs rounded-lg border border-outline-variant/40 p-1">
            {onglet("a-valider", "À valider", enAttente.length)}
            {onglet("toutes", "Toutes les revues", revues.length)}
          </div>
        </div>
        <div className="grid grid-cols-1 items-center gap-space-sm md:grid-cols-12">
          <div className="md:col-span-6">
            <ChampRecherche label="Rechercher une revue" placeholder="Rechercher par risque, libellé, propriétaire..." value={recherche} onChange={setRecherche} />
          </div>
          <div className="md:col-span-3">
            <ListeDeroulante label="Propriétaire" value={proprietaire} onChange={setProprietaire}>
              <option value="">Tous propriétaires</option>
              {proprietaires.map((p) => (
                <option key={p.utilisateurId} value={p.utilisateurId}>
                  {p.libelleFiltre}
                </option>
              ))}
            </ListeDeroulante>
          </div>
          <div className="flex items-center justify-end gap-space-md font-caption text-caption md:col-span-3">
            <BoutonReinitialiser
              onClick={() => {
                setRecherche("");
                setProprietaire("");
              }}
            />
            {enAttente.length > 0 && (
              <button type="button" onClick={toutValider} className="flex items-center gap-1 font-semibold text-primary hover:underline">
                <span className="material-symbols-outlined text-icon-xs">done_all</span>
                Tout valider
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className={ENTETE_TABLEAU}>
              <th className="w-20 px-4" scope="col">
                Risque
              </th>
              <th className="min-w-72 px-3" scope="col">
                Libellé &amp; commentaire du propriétaire
              </th>
              <th className="min-w-40 px-3" scope="col">
                Propriétaire
              </th>
              <th className="min-w-36 px-3" scope="col">
                Cotation proposée
              </th>
              <th className="min-w-24 px-3" scope="col">
                Soumise le
              </th>
              <th className="min-w-48 px-3 text-right" scope="col">
                Décision
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/30 font-body-sm text-body-sm text-on-surface">
            {visibles.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-space-xl text-center font-caption text-caption text-outline">
                  {vue === "a-valider" && !recherche && !proprietaire ? "Toutes les revues de la campagne sont validées." : "Aucune revue ne correspond aux filtres sélectionnés."}
                </td>
              </tr>
            )}
            {visibles.map((r) => {
              const t = TENDANCE[r.tendance];
              const decision = decisions[r.risqueId];
              return (
                <tr key={r.risqueId} className="transition-colors hover:bg-surface-container-low/40">
                  <td className="px-4 font-mono font-semibold text-primary">
                    <Link href={`/risques/${r.risqueId}`} className="hover:underline">
                      {r.risqueId}
                    </Link>
                  </td>
                  <td className="px-3 py-3">
                    <Link href={`/risques/${r.risqueId}`} className="font-label-md text-label-md font-semibold text-on-surface hover:text-primary">
                      {r.libelle}
                    </Link>
                    <div className="mt-0.5 line-clamp-1 font-caption text-caption text-outline">{r.commentaire}</div>
                  </td>
                  <td className="px-3">
                    <div className="flex items-center gap-2">
                      <Initiales initiales={r.proprietaire.initiales} />
                      <div className="min-w-0">
                        <div className="truncate font-label-sm text-label-sm font-semibold">{r.proprietaire.nom}</div>
                        <div className="truncate font-caption text-caption text-outline">{r.proprietaire.role}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3">
                    <RiskChip niveau={r.niveau} score={r.score} size="sm" />
                    <div className={cn("mt-1 flex items-center gap-0.5 font-caption text-caption", t.classe)}>
                      <span className="material-symbols-outlined text-icon-xs">{t.icone}</span>
                      {t.libelle}
                    </div>
                  </td>
                  <td className="px-3 font-caption text-caption text-on-surface-variant tabular">{r.dateRevue}</td>
                  <td className="px-3 text-right">
                    {decision === "renvoyee" ? (
                      <Badge tone="warning" icon="undo" size="sm">
                        Renvoyée au propriétaire
                      </Badge>
                    ) : r.statut === "validee" || decision === "validee" ? (
                      <Badge tone="success" icon="verified" size="sm">
                        Validée
                      </Badge>
                    ) : (
                      <div className="flex justify-end gap-space-xs">
                        <button
                          type="button"
                          onClick={() => decider(r, "renvoyee")}
                          className="flex h-8 items-center gap-1 rounded-md border border-outline-variant/70 px-space-sm font-label-sm text-label-sm text-on-surface-variant transition-colors hover:bg-surface-container"
                        >
                          <span className="material-symbols-outlined text-icon-sm">undo</span>
                          Renvoyer
                        </button>
                        <button
                          type="button"
                          onClick={() => decider(r, "validee")}
                          className="flex h-8 items-center gap-1 rounded-md bg-primary-container px-space-sm font-label-sm text-label-sm font-semibold text-on-primary transition-colors hover:bg-primary"
                        >
                          <span className="material-symbols-outlined text-icon-sm">check</span>
                          Valider
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {filtres.length > PAS && (
        <div className="flex items-center justify-between border-t border-outline-variant/30 px-space-xl py-space-md font-caption text-caption text-outline">
          <span className="tabular">
            {visibles.length} revues affichées sur {filtres.length}
          </span>
          {visibles.length < filtres.length ? (
            <button type="button" onClick={() => setLimite((l) => l + PAS)} className="flex items-center gap-1 font-semibold text-secondary hover:underline">
              <span className="material-symbols-outlined text-icon-xs">expand_more</span>
              Afficher {Math.min(PAS, filtres.length - visibles.length)} revues de plus
            </button>
          ) : (
            <button type="button" onClick={() => setLimite(PAS)} className="flex items-center gap-1 font-semibold text-secondary hover:underline">
              <span className="material-symbols-outlined text-icon-xs">expand_less</span>
              Réduire la liste
            </button>
          )}
        </div>
      )}
    </section>
  );
}
