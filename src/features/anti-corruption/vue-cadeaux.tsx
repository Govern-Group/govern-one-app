"use client";

import { useMemo, useState } from "react";
import { Drawer } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Cadeau, EthiqueApi, ReglagesEntite } from "@/lib/api/ethique-reel";
import { Op } from "@/features/commun/operation-champs";
import { CARTE_G, Indicateur, PremiersPas, PucesFiltre, TITRE_G } from "@/features/gouvernance/elements-api";
import { CarteAnneau, Recherche } from "@/features/controle-interne/elements-ci";
import { Avatar } from "@/features/audits/elements-audit";
import { cadeauEnAttente, jourFr, libelleDe, montantFr, NATURES_CADEAU, Pastille, STATUTS_CADEAU, TYPES_TIERS } from "./elements-ethique";
import { operationEthique } from "./actions-ethique";
import { useT } from "@/i18n/client";

type Filtre = "toutes" | "recues" | "offertes" | "agents";

/** Bouton « Déclarer un cadeau » du bandeau. */
export function DeclarerCadeau({ donnees, principal = true }: { donnees: EthiqueApi; principal?: boolean }) {
  const devise = donnees.reglages.find((r) => r.entiteId === donnees.entiteId)?.devise || donnees.reglages.find((r) => r.devise)?.devise || "XOF";
  return (
    <Op
      op="cadeau-declarer"
      titre="Déclarer un cadeau ou une invitation"
      bouton="Déclarer un cadeau"
      icone="redeem"
      principal={principal}
      action={operationEthique}
      etapes={[
        {
          id: "objet",
          label: "Ce qui est reçu ou offert",
          champs: [
            {
              nom: "direction",
              label: "Sens",
              type: "cartes",
              requis: true,
              defaut: "received",
              options: [
                { value: "received", label: "Reçu", icone: "call_received" },
                { value: "given", label: "Offert", icone: "call_made" },
              ],
            },
            { nom: "kind", label: "Nature", type: "choix", options: NATURES_CADEAU, requis: true },
            { nom: "date", label: "Date", type: "date", requis: true, demi: true },
            { nom: "entityId", label: "Entité", type: "choix", options: donnees.entites.map((e) => ({ value: e.id, label: e.nom })), defaut: donnees.entiteId, requis: true, demi: true },
            { nom: "amount", label: "Montant estimé", requis: true, aide: "Ex. : 150000", demi: true },
            { nom: "currency", label: "Devise", defaut: devise, requis: true, demi: true },
          ],
        },
        {
          id: "tiers",
          label: "Le tiers",
          champs: [
            { nom: "tiers", label: "Nom du tiers", requis: true },
            { nom: "typeTiers", label: "Type de tiers", type: "choix", options: TYPES_TIERS, demi: true },
            { nom: "organisation", label: "Organisation du tiers", demi: true },
            { nom: "description", label: "Description", type: "zone", requis: true, aide: "L’occasion, ce qui est offert, le lien avec une décision en cours." },
          ],
        },
      ]}
      envoi="Déclarer"
    />
  );
}

/** Seuils de l’entité sur une règle graduée : déclaration, approbation, plafond annuel par tiers. */
function Seuils({ r }: { r: ReglagesEntite }) {
  const t = useT();
  if (r.declaration === null || r.approbation === null || r.plafond === null) return <p className="mt-space-sm text-body-sm text-on-surface-variant">{t("Seuils non fixés pour cette entité.")}</p>;
  const max = Math.max(r.plafond, r.approbation, 1);
  const pos = (v: number) => `${Math.min(100, (v / max) * 100)}%`;
  const reperes: [number, string][] = [
    [r.declaration, montantFr(r.declaration)],
    [r.approbation, montantFr(r.approbation)],
    [r.plafond, montantFr(r.plafond)],
  ];
  return (
    <>
      <div
        className="relative mx-space-sm mt-12 h-2.5 rounded-full"
        style={{
          background: `linear-gradient(90deg, var(--color-surface-container-high) 0 ${pos(r.declaration)}, var(--color-warning-tint) ${pos(r.declaration)} ${pos(r.approbation)}, var(--color-danger-tint) ${pos(r.approbation)} 100%)`,
        }}
      >
        {reperes.map(([v, l], i) => (
          <div key={i} className="absolute -top-9 -translate-x-1/2 text-center" style={{ left: pos(v) }}>
            <p className="tabular whitespace-nowrap text-label-sm font-bold text-ink">{l}</p>
            <span className="mx-auto mt-0.5 block h-7 w-0.5 bg-ink" />
          </div>
        ))}
      </div>
      <ul className="mt-space-md flex flex-col gap-space-xs text-label-sm">
        <li className="flex gap-space-xs">
          <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-sm bg-surface-container-high" />
          <span>
            <b>{t("Sous {v} :", { v: montantFr(r.declaration, r.devise) })}</b> <span className="text-on-surface-variant">{t("pas de déclaration.")}</span>
          </span>
        </li>
        <li className="flex gap-space-xs">
          <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-sm bg-warning-tint" />
          <span>
            <b>{t("Jusqu’à {v} :", { v: montantFr(r.approbation, r.devise) })}</b> <span className="text-on-surface-variant">{t("déclaration enregistrée.")}</span>
          </span>
        </li>
        <li className="flex gap-space-xs">
          <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-sm bg-danger-tint" />
          <span>
            <b>{t("Au-delà :")}</b>{" "}
            <span className="text-on-surface-variant">
              {t("approbation par {qui} ; {v} par tiers et par an au plus.", {
                qui: t(r.approbateur === "compliance" ? "la conformité" : "le responsable hiérarchique"),
                v: montantFr(r.plafond, r.devise),
              })}
            </span>
          </span>
        </li>
      </ul>
    </>
  );
}

function IconeSens({ c, grand }: { c: Cadeau; grand?: boolean }) {
  return (
    <span
      className={cn("flex shrink-0 items-center justify-center rounded-lg", grand ? "h-10 w-10" : "h-8 w-8", c.sens === "received" ? "bg-info-tint text-info" : "bg-forest-tint text-forest")}
      aria-hidden="true"
    >
      <span className="material-symbols-outlined text-icon-sm">{c.sens === "received" ? "call_received" : "call_made"}</span>
    </span>
  );
}

function Decider({ c, outcome }: { c: Cadeau; outcome: "approved" | "refused" }) {
  const refus = outcome === "refused";
  return (
    <Op
      op="cadeau-decider"
      titre={refus ? "Refuser la déclaration" : "Approuver la déclaration"}
      bouton={refus ? "Refuser" : "Approuver"}
      icone={refus ? "block" : "check"}
      petit
      principal={!refus}
      description={`${c.tiers} · ${montantFr(c.montant, c.devise)}`}
      action={operationEthique}
      caches={{ id: c.id, outcome }}
      champs={[{ nom: "reason", label: "Motif", type: "zone", motif: refus, requis: refus, aide: refus ? "Communiqué au déclarant." : "Facultatif." }]}
      envoi={refus ? "Refuser" : "Approuver"}
    />
  );
}

export function CadeauxApi({ donnees }: { donnees: EthiqueApi }) {
  const t = useT();
  const { cadeaux, aApprouver, reglages, aujourdhui } = donnees;
  const [filtre, setFiltre] = useState<Filtre>("toutes");
  const [q, setQ] = useState("");
  const [ouvert, setOuvert] = useState<Cadeau | null>(null);
  const annee = aujourdhui.slice(0, 4);
  const avecSeuils = reglages.filter((r) => r.plafond !== null);
  const [entiteSeuils, setEntiteSeuils] = useState(avecSeuils[0]?.entiteId ?? reglages[0]?.entiteId ?? "");
  const seuils = reglages.find((r) => r.entiteId === entiteSeuils);

  // Cumul de l’année par tiers, rapporté au plafond de l’entité du cadeau.
  const cumuls = useMemo(() => {
    const m = new Map<string, { tiers: string; total: number; plafond: number | null; devise: string }>();
    for (const c of cadeaux) {
      if (!c.date.startsWith(annee) || ["refused", "rejected", "withdrawn"].includes(c.statut)) continue;
      const r = reglages.find((x) => x.entiteId === c.entiteId);
      const cle = `${c.tiers.toLowerCase()}|${c.entiteId}`;
      const e = m.get(cle) ?? { tiers: c.tiers, total: 0, plafond: r?.plafond ?? null, devise: c.devise };
      e.total += c.montant;
      m.set(cle, e);
    }
    return [...m.values()].sort((a, b) => b.total - a.total);
  }, [cadeaux, reglages, annee]);

  if (!cadeaux.length && !aApprouver.length)
    return (
      <PremiersPas
        icone="redeem"
        titre="Aucune déclaration de cadeau"
        texte="Au-delà du seuil de déclaration de l’entité, chacun déclare ce qu’il reçoit ou offre ; au-delà du seuil d’approbation, la décision revient à l’approbateur désigné."
        etapes={[
          ["Fixer les seuils", "Déclaration, approbation, plafond."],
          ["Déclarer", "Reçu ou offert, avec le tiers."],
          ["Approuver", "Au-delà du seuil, motivé."],
          ["Suivre les cumuls", "Par tiers, sur l’année."],
        ]}
        action={<DeclarerCadeau donnees={donnees} />}
      />
    );

  const traites = cadeaux.filter((c) => !cadeauEnAttente(c.statut)).length;
  const deLAnnee = cadeaux.filter((c) => c.date.startsWith(annee) && !["refused", "rejected", "withdrawn"].includes(c.statut));
  const devise = deLAnnee[0]?.devise ?? "";
  const offerts = deLAnnee.filter((c) => c.sens === "given").reduce((a, c) => a + c.montant, 0);
  const auDela = cumuls.filter((c) => c.plafond !== null && c.total > c.plafond);
  const proches = cumuls.filter((c) => c.plafond !== null && c.total <= c.plafond && c.total / c.plafond > 0.85);

  const filtrees = cadeaux.filter((c) => {
    if (filtre === "recues" && c.sens !== "received") return false;
    if (filtre === "offertes" && c.sens !== "given") return false;
    if (filtre === "agents" && c.typeTiers !== "public-official") return false;
    const s = q.trim().toLowerCase();
    return !s || [c.tiers, c.declarant, c.description, c.reference].some((x) => x.toLowerCase().includes(s));
  });

  return (
    <>
      <div className="grid gap-space-md md:grid-cols-2 xl:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <CarteAnneau pct={cadeaux.length ? Math.round((traites / cadeaux.length) * 100) : null} titre={t("Déclarations traitées")} detail={t("{a} sur {b}", { a: traites, b: cadeaux.length })} />
        <Indicateur icone="pending_actions" valeur={aApprouver.length} libelle={t("À approuver par vous")} ton="warning" />
        <Indicateur
          icone="payments"
          valeur={montantFr(
            deLAnnee.reduce((a, c) => a + c.montant, 0),
            devise,
          )}
          libelle={t("Déclarés en {a}, dont {o} offerts", { a: annee, o: montantFr(offerts) })}
          ton="info"
        />
        <Indicateur
          icone="warning"
          valeur={auDela.length + proches.length}
          libelle={auDela.length ? t("Tiers au-delà du plafond annuel") : t("Tiers proches du plafond annuel")}
          ton={auDela.length ? "danger" : "forest"}
        />
      </div>

      {aApprouver.length > 0 && (
        <section className="rounded-2xl border border-warning/30 bg-warning-tint/30 p-space-lg">
          <h2 className={cn(TITRE_G, "flex items-center gap-space-xs")}>
            <span className="material-symbols-outlined text-icon-md text-warning">pending_actions</span>
            <span className="flex-1">{t("À approuver")}</span>
            <span className="text-label-sm font-normal text-warning">{t("Le refus est motivé auprès du déclarant.")}</span>
          </h2>
          <ul className="mt-space-md grid gap-space-sm lg:grid-cols-2">
            {aApprouver.map((c) => (
              <li key={c.id} className="flex gap-space-md rounded-xl border border-warning/30 bg-surface-container-lowest p-space-md">
                <IconeSens c={c} grand />
                <div className="min-w-0 flex-1">
                  <p className="flex items-baseline gap-space-sm">
                    <span className="flex-1 text-body-sm font-semibold text-ink">
                      {t(libelleDe(NATURES_CADEAU, c.nature))} · {c.tiers}
                    </span>
                    <span className="tabular text-body-lg font-bold text-ink">{montantFr(c.montant, c.devise)}</span>
                  </p>
                  <p className="text-label-sm text-on-surface-variant">{t("Déclaré par {qui} le {d}", { qui: c.declarant || "–", d: jourFr(c.date) })}</p>
                  {(c.raisons.length > 0 || c.cumulAvant > 0) && (
                    <p className="mt-space-xs flex flex-wrap gap-1">
                      {c.raisons.map((r) => (
                        <span key={r} className="rounded-full bg-warning-tint px-2 py-0.5 text-label-sm font-semibold text-warning">
                          {t(r)}
                        </span>
                      ))}
                      {c.cumulAvant > 0 && (
                        <span className="rounded-full bg-warning-tint px-2 py-0.5 text-label-sm font-semibold text-warning">
                          {t("Cumul antérieur avec ce tiers : {v}", { v: montantFr(c.cumulAvant, c.devise) })}
                        </span>
                      )}
                    </p>
                  )}
                  <div className="mt-space-sm flex flex-wrap gap-space-xs">
                    <Decider c={c} outcome="refused" />
                    <Decider c={c} outcome="approved" />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid items-start gap-space-md xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className={cn(CARTE_G, "min-w-0 overflow-hidden")}>
          <div className="flex flex-wrap items-center gap-space-sm p-space-lg">
            <h2 className={cn(TITRE_G, "flex-1")}>{t("Registre des déclarations")}</h2>
            <PucesFiltre
              label={t("Filtrer les déclarations")}
              actif={filtre}
              choisir={setFiltre}
              options={[
                { id: "toutes", libelle: t("Toutes"), n: cadeaux.length },
                { id: "recues", libelle: t("Reçues"), n: cadeaux.filter((c) => c.sens === "received").length },
                { id: "offertes", libelle: t("Offertes"), n: cadeaux.filter((c) => c.sens === "given").length },
                { id: "agents", libelle: t("Agents publics"), n: cadeaux.filter((c) => c.typeTiers === "public-official").length },
              ]}
            />
            <Recherche valeur={q} changer={setQ} placeholder={t("Tiers, déclarant…")} />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-body-sm">
              <thead>
                <tr className="bg-surface-container-low text-left text-label-sm uppercase tracking-wide text-on-surface-variant">
                  <th className="px-space-md py-space-sm font-semibold">{t("Date")}</th>
                  <th className="px-space-md py-space-sm font-semibold">{t("Déclaration")}</th>
                  <th className="px-space-md py-space-sm font-semibold">{t("Déclarant")}</th>
                  <th className="px-space-md py-space-sm font-semibold">{t("Montant")}</th>
                  <th className="px-space-md py-space-sm font-semibold">{t("Statut")}</th>
                </tr>
              </thead>
              <tbody>
                {filtrees.map((c) => {
                  const r = reglages.find((x) => x.entiteId === c.entiteId);
                  const pct = r?.approbation ? Math.min(100, (c.montant / r.approbation) * 100) : null;
                  return (
                    <tr key={c.id} onClick={() => setOuvert(c)} className="cursor-pointer border-t border-line hover:bg-surface-container-low">
                      <td className="tabular px-space-md py-space-sm text-on-surface-variant">{jourFr(c.date)}</td>
                      <td className="px-space-md py-space-sm">
                        <div className="flex items-center gap-space-sm">
                          <IconeSens c={c} />
                          <div className="min-w-0">
                            <p className="font-semibold text-ink">
                              {t(libelleDe(NATURES_CADEAU, c.nature))} · {c.tiers}
                            </p>
                            <p className="text-label-sm text-on-surface-variant">
                              {t(c.sens === "received" ? "Reçu" : "Offert")} · {t(libelleDe(TYPES_TIERS, c.typeTiers))} · {c.entite}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-space-md py-space-sm">
                        {c.declarant ? (
                          <span className="flex items-center gap-space-xs">
                            <Avatar nom={c.declarant} petit />
                            {c.declarant}
                          </span>
                        ) : (
                          "–"
                        )}
                      </td>
                      <td className="w-48 px-space-md py-space-sm">
                        <p className="tabular font-semibold text-ink">{montantFr(c.montant, c.devise)}</p>
                        {pct !== null && (
                          <span className="mt-1 block h-1 overflow-hidden rounded-full bg-surface-container-high" title={t("Par rapport au seuil d’approbation")}>
                            <span className={cn("block h-full rounded-full", pct >= 100 ? "bg-danger" : pct > 60 ? "bg-warning" : "bg-forest-secondary")} style={{ width: `${pct}%` }} />
                          </span>
                        )}
                      </td>
                      <td className="px-space-md py-space-sm">
                        <Pastille table={STATUTS_CADEAU} v={c.statut} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!filtrees.length && <p className="border-t border-line p-space-lg text-center text-body-sm text-on-surface-variant">{t("Aucune déclaration dans cette catégorie.")}</p>}
          </div>
          <p className="border-t border-line px-space-lg py-space-sm text-label-sm text-on-surface-variant">{t("La jauge situe le montant par rapport au seuil d’approbation de l’entité.")}</p>
        </section>

        <div className="flex flex-col gap-space-md">
          <section className={cn(CARTE_G, "p-space-lg")}>
            <div className="flex items-center gap-space-sm">
              <h2 className={cn(TITRE_G, "flex-1")}>{t("Seuils")}</h2>
              {reglages.length > 1 && (
                <select
                  aria-label={t("Entité")}
                  value={entiteSeuils}
                  onChange={(e) => setEntiteSeuils(e.target.value)}
                  className="h-8 max-w-44 rounded-lg border border-line bg-surface-container-lowest px-space-xs text-label-sm"
                >
                  {reglages.map((r) => (
                    <option key={r.entiteId} value={r.entiteId}>
                      {r.entite}
                    </option>
                  ))}
                </select>
              )}
            </div>
            {seuils ? <Seuils r={seuils} /> : <p className="mt-space-sm text-body-sm text-on-surface-variant">{t("Aucune entité.")}</p>}
          </section>
          <section className={cn(CARTE_G, "p-space-lg")}>
            <h2 className={TITRE_G}>{t("Cumul {a} par tiers", { a: annee })}</h2>
            {cumuls.length ? (
              <ul className="mt-space-md flex flex-col gap-space-md">
                {cumuls.slice(0, 6).map((c) => {
                  const ratio = c.plafond ? c.total / c.plafond : 0;
                  return (
                    <li key={`${c.tiers}-${c.total}`}>
                      <p className="flex gap-space-sm text-body-sm">
                        <span className="min-w-0 flex-1 truncate">{c.tiers}</span>
                        <span className={cn("tabular font-semibold", ratio > 1 ? "text-danger" : ratio > 0.85 ? "text-warning" : "text-ink")}>
                          {montantFr(c.total)}
                          {c.plafond !== null && <span className="font-normal text-on-surface-variant"> / {montantFr(c.plafond)}</span>}
                        </span>
                      </p>
                      {c.plafond !== null && (
                        <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-surface-container-high">
                          <span
                            className={cn("block h-full rounded-full", ratio > 1 ? "bg-danger" : ratio > 0.85 ? "bg-warning" : "bg-forest-secondary")}
                            style={{ width: `${Math.min(100, ratio * 100)}%` }}
                          />
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-space-sm text-body-sm text-on-surface-variant">{t("Aucune déclaration cette année.")}</p>
            )}
          </section>
        </div>
      </div>

      <Drawer
        open={!!ouvert}
        onClose={() => setOuvert(null)}
        title={ouvert ? `${t(libelleDe(NATURES_CADEAU, ouvert.nature))} · ${ouvert.tiers}` : ""}
        description={ouvert ? `${ouvert.reference} · ${t(ouvert.sens === "received" ? "Reçu" : "Offert")}` : undefined}
      >
        {ouvert && (
          <div className="flex flex-col gap-space-lg">
            <div className="flex flex-wrap items-center gap-space-sm">
              <Pastille table={STATUTS_CADEAU} v={ouvert.statut} />
              <span className="tabular text-headline-sm font-bold text-ink">{montantFr(ouvert.montant, ouvert.devise)}</span>
            </div>
            <dl className="grid grid-cols-2 gap-space-sm text-body-sm">
              {[
                ["Date", jourFr(ouvert.date)],
                ["Entité", ouvert.entite || "–"],
                ["Déclarant", ouvert.declarant || "–"],
                ["Type de tiers", t(libelleDe(TYPES_TIERS, ouvert.typeTiers))],
              ].map(([l, v]) => (
                <div key={l} className="rounded-lg bg-surface-container-low p-space-sm">
                  <dt className="text-label-sm text-on-surface-variant">{t(l)}</dt>
                  <dd className="font-semibold text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            {ouvert.description && <p className="whitespace-pre-wrap rounded-lg bg-surface-container-low p-space-md text-body-sm text-ink">{ouvert.description}</p>}
            {cadeauEnAttente(ouvert.statut) && (
              <Op
                op="cadeau-retirer"
                titre="Retirer la déclaration"
                bouton="Retirer ma déclaration"
                icone="undo"
                action={operationEthique}
                caches={{ id: ouvert.id }}
                envoi="Retirer"
                apres={() => setOuvert(null)}
              />
            )}
          </div>
        )}
      </Drawer>
    </>
  );
}
