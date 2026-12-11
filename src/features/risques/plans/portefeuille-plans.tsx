"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, type BadgeTone, RiskChip } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { ActionTraitement } from "@/types/risques";
import type { PlanTraitement, PortefeuillePlans as Portefeuille, StrategieTraitement } from "@/types/risques-plans";
import { BoutonReinitialiser, ChampRecherche } from "../filtres-vue";
import { STRATEGIE } from "./commun";
import { useT } from "@/i18n/client";

type Props = { plans: PlanTraitement[]; sansPlan?: Portefeuille["sansPlan"] };

/** Nombre de plans à partir duquel la recherche et les filtres s’affichent. */
const SEUIL_FILTRES = 6;
const STRATEGIES = Object.keys(STRATEGIE) as StrategieTraitement[];

type Groupe = "retard" | "brouillon" | "cours";

/** Date « jj/mm/aaaa » en clé triable. */
const cle = (d: string) => d.split("/").reverse().join("");
const enRetard = (a: ActionTraitement) => a.statut === "En retard";
const terminee = (a: ActionTraitement) => a.statut === "Terminée";

/** Action à surveiller : la première en retard, sinon la prochaine échéance non terminée. */
function prochaine(p: PlanTraitement) {
  const ouvertes = p.actions.filter((a) => !terminee(a)).sort((a, b) => cle(a.echeance).localeCompare(cle(b.echeance)));
  return ouvertes.find(enRetard) ?? ouvertes[0];
}

function groupe(p: PlanTraitement): Groupe {
  if (p.statut === "retard" || p.actions.some(enRetard)) return "retard";
  if (p.statut === "a-definir" || p.actions.length === 0) return "brouillon";
  return "cours";
}

const GROUPES: { id: Groupe; libelle: string; point: string }[] = [
  { id: "retard", libelle: "En retard", point: "bg-error" },
  { id: "brouillon", libelle: "À démarrer", point: "bg-warning" },
  { id: "cours", libelle: "En cours", point: "bg-primary-container" },
];

const TON_ACTION: Record<string, { fond: BadgeTone; icone: string; couleur: string }> = {
  Terminée: { fond: "success", icone: "check_circle", couleur: "text-primary-container" },
  "En retard": { fond: "danger", icone: "error", couleur: "text-error" },
  "En cours": { fond: "secondary", icone: "progress_activity", couleur: "text-primary-container" },
};

/** Bloc « À faire », réponses retenues et plans regroupés par urgence, chacun dépliable sur ses actions. */
export function PortefeuillePlans({ plans, sansPlan = [] }: Props) {
  const trad = useT();
  const [recherche, setRecherche] = useState("");
  const [strategie, setStrategie] = useState<StrategieTraitement | "">("");
  const [deplies, setDeplies] = useState<Set<string>>(() => new Set(plans.filter((p) => groupe(p) === "retard").map((p) => p.id)));
  const complet = plans.length >= SEUIL_FILTRES;

  const filtres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return plans.filter(
      (p) =>
        (!q || [p.id, p.risqueReference ?? p.risqueId, p.risqueLibelle, p.proprietaire.nom, ...p.actions.map((a) => a.titre)].some((t) => t.toLowerCase().includes(q))) &&
        (!strategie || p.strategie === strategie),
    );
  }, [plans, recherche, strategie]);

  const basculer = (id: string) =>
    setDeplies((d) => {
      const n = new Set(d);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const ouvrir = (id: string) => {
    setDeplies((d) => new Set(d).add(id));
    document.getElementById(`plan-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const actionsRetard = plans.flatMap((p) => p.actions.filter(enRetard).map((a) => ({ a, p })));
  const brouillons = plans.filter((p) => groupe(p) === "brouillon");
  const aFaire = [
    actionsRetard.length > 0 && {
      cle: "retard",
      icone: "schedule",
      ton: "danger" as const,
      titre: trad("{n} action(s) en retard", { n: actionsRetard.length }),
      detail: actionsRetard.map(({ a }) => a.id).join(", "),
      action: trad("Voir"),
      faire: () => ouvrir(actionsRetard[0].p.id),
    },
    sansPlan.length > 0 && {
      cle: "sans-plan",
      icone: "assignment_late",
      ton: "warning" as const,
      titre: trad("{n} risque(s) élevé(s) sans plan", { n: sansPlan.length }),
      detail: sansPlan.map((r) => r.reference).join(", "),
      action: trad("Créer un plan"),
      href: `/risques/${sansPlan[0].id}`,
    },
    brouillons.length > 0 && {
      cle: "brouillons",
      icone: "edit_note",
      ton: "warning" as const,
      titre: trad("{n} plan(s) à démarrer", { n: brouillons.length }),
      detail: brouillons.map((p) => p.risqueReference ?? p.risqueId).join(", "),
      action: trad("Voir"),
      faire: () => ouvrir(brouillons[0].id),
    },
  ].filter((x) => !!x);

  return (
    <>
      <div className="grid grid-cols-1 gap-space-lg xl:grid-cols-[minmax(0,1fr)_28rem]">
        <section className="rounded-2xl border border-line bg-surface-container-lowest p-space-lg">
          <div className="flex items-baseline justify-between gap-space-sm">
            <h2 className="text-body-lg font-semibold text-ink">{trad("À faire")}</h2>
            <span className="text-caption text-on-surface-variant">{aFaire.length ? trad("{n} élément(s)", { n: aFaire.length }) : trad("Rien en attente")}</span>
          </div>
          {aFaire.length ? (
            <ul className="mt-space-sm grid grid-cols-1 gap-space-sm md:grid-cols-3">
              {aFaire.map((x) => {
                const contenu = (
                  <>
                    <span className="flex items-start gap-space-xs">
                      <span aria-hidden className={cn("material-symbols-outlined text-icon-lg", x.ton === "danger" ? "text-error" : "text-warning")}>
                        {x.icone}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-body-sm font-semibold text-ink">{x.titre}</span>
                        <span className="block truncate font-mono text-caption text-on-surface-variant">{x.detail}</span>
                      </span>
                    </span>
                    <span className="mt-auto inline-flex items-center gap-0.5 text-caption font-semibold text-primary-container">
                      {x.action}
                      <span aria-hidden className="material-symbols-outlined text-icon-sm">
                        arrow_forward
                      </span>
                    </span>
                  </>
                );
                const classe = cn(
                  "flex h-full w-full flex-col gap-space-xs rounded-xl border px-space-md py-space-sm text-left transition-colors",
                  x.ton === "danger" ? "border-error/30 bg-error-container/30 hover:bg-error-container/50" : "border-warning-line bg-warning-tint hover:bg-warning-tint/70",
                );
                return (
                  <li key={x.cle}>
                    {"href" in x && x.href ? (
                      <Link href={x.href} className={classe}>
                        {contenu}
                      </Link>
                    ) : (
                      <button type="button" onClick={"faire" in x ? x.faire : undefined} className={classe}>
                        {contenu}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-space-sm text-body-sm text-on-surface-variant">{trad("Aucune action en retard et tous les risques élevés ont une réponse.")}</p>
          )}
        </section>
        <section className="rounded-2xl border border-line bg-surface-container-lowest p-space-lg">
          <div className="flex items-baseline justify-between gap-space-sm">
            <h2 className="text-body-lg font-semibold text-ink">{trad("Réponses retenues")}</h2>
            <span className="text-caption text-on-surface-variant tabular">{trad("{n} plan(s) en cours", { n: plans.length })}</span>
          </div>
          <dl className="mt-space-sm grid grid-cols-3 gap-space-sm">
            {STRATEGIES.map((s) => (
              <div key={s} className="rounded-xl bg-surface-container-low p-space-sm">
                <dt className="flex items-center gap-1 text-caption text-on-surface-variant">
                  <span aria-hidden className="material-symbols-outlined text-icon-sm text-primary-container">
                    {STRATEGIE[s].icone}
                  </span>
                  {trad(STRATEGIE[s].libelle)}
                </dt>
                <dd className="mt-0.5 text-headline-sm font-bold text-ink tabular">{plans.filter((p) => p.strategie === s).length}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-space-sm text-caption text-on-surface-variant">{trad("Accepter un risque passe par une acceptation approuvée, depuis sa fiche, pas par un plan.")}</p>
        </section>
      </div>

      {complet && (
        <div className="flex flex-wrap items-center gap-space-sm">
          <div className="w-full max-w-xs">
            <ChampRecherche label={trad("Rechercher un plan")} placeholder={trad("Rechercher un risque, une action ou un propriétaire")} value={recherche} onChange={setRecherche} />
          </div>
          {(["", ...STRATEGIES] as (StrategieTraitement | "")[]).map((s) => (
            <button
              key={s || "tous"}
              type="button"
              aria-pressed={strategie === s}
              onClick={() => setStrategie(s)}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-full border px-space-sm text-body-sm font-semibold transition-colors",
                strategie === s ? "border-primary-container bg-primary-container text-on-primary" : "border-line bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low",
              )}
            >
              {s ? trad(STRATEGIE[s].libelle) : trad("Toutes")}
            </button>
          ))}
          {(recherche || strategie) && (
            <BoutonReinitialiser
              onClick={() => {
                setRecherche("");
                setStrategie("");
              }}
            />
          )}
        </div>
      )}

      {plans.length === 0 && (
        <p className="rounded-2xl border border-line bg-surface-container-lowest p-space-lg text-body-sm text-on-surface-variant">
          {trad("Aucun plan en cours. Un plan se crée depuis la fiche d’un risque évalué, onglet Traitement.")}
        </p>
      )}
      {plans.length > 0 && filtres.length === 0 && <p className="text-body-sm text-on-surface-variant">{trad("Aucun plan ne correspond à la recherche.")}</p>}

      {GROUPES.map((g) => {
        const liste = filtres.filter((p) => groupe(p) === g.id);
        if (!liste.length) return null;
        return (
          <section key={g.id} className="flex flex-col gap-space-sm">
            <h2 className="flex items-center gap-space-xs text-body-md font-semibold text-ink">
              <span aria-hidden className={cn("h-2 w-2 rounded-full", g.point)} />
              {trad(g.libelle)}
              <span className="rounded-full bg-surface-container px-2 text-caption font-semibold text-on-surface-variant tabular">{liste.length}</span>
            </h2>
            {liste.map((p) => (
              <CartePlan key={p.id} p={p} ouvert={deplies.has(p.id)} basculer={() => basculer(p.id)} retard={g.id === "retard"} />
            ))}
          </section>
        );
      })}
    </>
  );
}

function CartePlan({ p, ouvert, basculer, retard }: { p: PlanTraitement; ouvert: boolean; basculer: () => void; retard: boolean }) {
  const trad = useT();
  const faites = p.actions.filter(terminee).length;
  const suivante = prochaine(p);
  const ref = p.risqueReference ?? p.risqueId;
  return (
    <article id={`plan-${p.id}`} className={cn("overflow-hidden rounded-2xl border bg-surface-container-lowest", retard ? "border-error/30" : "border-line")}>
      <button
        type="button"
        aria-expanded={ouvert}
        onClick={basculer}
        className="grid w-full grid-cols-1 items-center gap-space-md px-space-lg py-space-md text-left transition-colors hover:bg-surface-container-low/50 lg:grid-cols-[minmax(0,1fr)_13rem_12rem_14rem_1.5rem]"
      >
        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-space-xs">
            <span className="font-mono text-caption text-outline">{p.id}</span>
            <Badge tone="success" size="sm" icon={STRATEGIE[p.strategie].icone}>
              {trad(STRATEGIE[p.strategie].libelle)}
            </Badge>
          </span>
          <span className="mt-0.5 block text-body-md font-semibold text-ink">{p.risqueLibelle}</span>
          <span className="block text-caption text-on-surface-variant">
            {ref} · {p.proprietaire.nom}
          </span>
        </span>
        <span>
          <span className="block text-caption text-on-surface-variant">{trad("Résiduel → cible")}</span>
          <span className="mt-1 flex items-center gap-1">
            <RiskChip niveau={p.niveau} score={p.score} size="sm" />
            <span aria-hidden className="material-symbols-outlined text-icon-sm text-outline">
              arrow_forward
            </span>
            <span className="rounded-full border border-dashed border-outline px-2 py-0.5 text-caption font-semibold text-ink tabular">≤ {p.scoreCible}</span>
          </span>
        </span>
        <span>
          <span className="flex justify-between text-caption">
            <span className="text-on-surface-variant">{p.actions.length ? trad("{f} sur {n} terminée(s)", { f: faites, n: p.actions.length }) : trad("Aucune action")}</span>
            <span className="font-bold text-ink tabular">{p.avancement} %</span>
          </span>
          <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-surface-container">
            <span className="block h-1.5 rounded-full bg-primary-container" style={{ width: `${p.avancement}%` }} />
          </span>
        </span>
        <span className="min-w-0">
          <span className="block text-caption text-on-surface-variant">{trad("Prochaine action")}</span>
          <span className={cn("block truncate text-body-sm font-semibold", suivante && enRetard(suivante) ? "text-error" : "text-ink")}>
            {suivante ? `${trad(suivante.titre)} · ${suivante.echeance}` : p.actions.length ? trad("Toutes les actions sont terminées") : trad("À définir")}
          </span>
        </span>
        <span aria-hidden className="material-symbols-outlined text-outline">
          {ouvert ? "expand_less" : "expand_more"}
        </span>
      </button>
      {ouvert && (
        <div className="border-t border-surface-container bg-surface-container-low/40 px-space-lg pt-space-xs pb-space-md">
          {p.actions.length === 0 ? (
            <p className="py-space-sm text-body-sm text-on-surface-variant">{trad("Aucune action rattachée : le plan reste à définir dans la fiche du risque.")}</p>
          ) : (
            <ul className="divide-y divide-surface-container">
              {p.actions.map((a) => {
                const ton = TON_ACTION[a.statut] ?? { fond: "muted" as BadgeTone, icone: "radio_button_unchecked", couleur: "text-outline" };
                return (
                  <li key={a.id} className="grid grid-cols-1 items-center gap-space-sm py-space-sm text-body-sm md:grid-cols-[1.25rem_minmax(0,1fr)_11rem_7rem_8rem]">
                    <span aria-hidden className={cn("material-symbols-outlined text-icon-md", ton.couleur)}>
                      {ton.icone}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold text-ink">{trad(a.titre)}</span>
                      <span className="block font-mono text-caption text-outline">{a.id}</span>
                    </span>
                    <span className="text-on-surface-variant">{a.responsable}</span>
                    <span className={cn("tabular", enRetard(a) ? "font-semibold text-error" : "text-on-surface-variant")}>{a.echeance}</span>
                    <Badge tone={ton.fond} size="sm" className="justify-self-start whitespace-nowrap">
                      {trad(a.statut)}
                    </Badge>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="mt-space-sm flex flex-wrap items-center justify-end gap-space-md text-caption font-semibold">
            <Link href="/actions" className="inline-flex items-center gap-1 text-primary-container hover:underline">
              <span aria-hidden className="material-symbols-outlined text-icon-sm">
                task_alt
              </span>
              {trad("Suivre dans Mes actions")}
            </Link>
            <Link href={`/risques/${p.risqueId}`} className="inline-flex items-center gap-1 text-primary-container hover:underline">
              {trad("Ouvrir la fiche du risque")}
              <span aria-hidden className="material-symbols-outlined text-icon-sm">
                open_in_new
              </span>
            </Link>
          </div>
        </div>
      )}
    </article>
  );
}
