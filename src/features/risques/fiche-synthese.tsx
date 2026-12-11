import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { getT } from "@/i18n/serveur";
import type { ComplementsFiche } from "@/lib/api/risques-fiche-reelle";
import type { Cotation, FicheRisque } from "@/types/risques";
import type { PlansRisqueReels } from "@/types/risques-plans";
import { OuvrirFenetre, VersOnglet } from "./onglets-fiche";

/*
 * Fiche de risque, partie haute et onglet « Vue d’ensemble » : en-tête, chiffres clés, alerte,
 * description, position sur la matrice, prochaines étapes et raccourcis vers les autres onglets.
 */

type Niveau = "critique" | "eleve" | "modere" | "faible";
const LIBELLE: Record<Niveau, string> = { critique: "Critique", eleve: "Élevé", modere: "Modéré", faible: "Faible" };
const FOND: Record<Niveau, string> = { critique: "bg-risk-critique", eleve: "bg-risk-eleve", modere: "bg-risk-modere", faible: "bg-risk-faible" };
const TEXTE: Record<Niveau, string> = { critique: "text-risk-critique-fg", eleve: "text-risk-eleve-fg", modere: "text-risk-modere-fg", faible: "text-risk-faible-fg" };
const niveauScore = (s: number): Niveau => (s >= 16 ? "critique" : s >= 10 ? "eleve" : s >= 5 ? "modere" : "faible");
const cotee = (c: Cotation) => c.score > 0;

/** Contexte commun calculé une fois par la page. */
export type ContexteFiche = { fiche: FicheRisque; complements: ComplementsFiche | null; plans: PlansRisqueReels | null };

/** Avancement du traitement (moyenne des actions du plan en cours), `null` sans plan. */
export function avancementTraitement({ fiche, plans }: ContexteFiche) {
  if (plans) {
    const a = plans.courant?.actions ?? [];
    if (!plans.courant) return null;
    return { pourcent: a.length ? Math.round(a.reduce((s, x) => s + x.avancement, 0) / a.length) : 0, faites: a.filter((x) => x.avancement >= 100).length, total: a.length };
  }
  const a = fiche.plan.actions;
  if (!a.length) return null;
  return { pourcent: fiche.plan.avancement, faites: a.filter((x) => x.avancement >= 100).length, total: a.length };
}

/** Appétence : dépassée, respectée, sans seuil ou non mesurée (risque non coté). */
function etatAppetence({ fiche, complements }: ContexteFiche) {
  if (!cotee(fiche.risque.residuel)) return { libelle: "Non mesurée", detail: "Mesurée après la cotation", ton: "neutre" as const };
  if (complements) {
    const a = complements.appetence;
    if (a.depassement) return { libelle: "Dépassée", detail: a.seuil ? `Seuil : ${a.seuil}` : a.libelle, ton: "alerte" as const };
    if (!a.seuil) return { libelle: "Sans seuil", detail: "Aucun seuil pour cette catégorie", ton: "neutre" as const };
    return { libelle: "Respectée", detail: `Seuil : ${a.seuil}`, ton: "ok" as const };
  }
  return fiche.risque.depassementAppetence
    ? { libelle: "Dépassée", detail: "Au-delà du plafond toléré", ton: "alerte" as const }
    : { libelle: "Respectée", detail: "Sous le plafond toléré", ton: "ok" as const };
}

/* ------------------------------------------------------------------ */
/* En-tête                                                             */
/* ------------------------------------------------------------------ */

export async function EnTeteRisque({ ctx, actions }: { ctx: ContexteFiche; actions: ReactNode }) {
  const t = await getT();
  const { fiche, complements } = ctx;
  const r = fiche.risque;
  const processus = complements?.options.processus.find((p) => p.value === complements.valeurs.processId)?.label;
  const meta: { icone: string; texte: ReactNode }[] = [
    { icone: "location_on", texte: fiche.entite },
    ...(processus ? [{ icone: "account_tree", texte: processus }] : []),
    { icone: "badge", texte: t("{nom} · propriétaire", { nom: r.proprietaire.nom }) },
    r.prochaineRevue
      ? { icone: "event_upcoming", texte: t("Prochaine revue le {date}", { date: r.prochaineRevue }) }
      : { icone: "history", texte: t("Dernière revue le {date}", { date: r.derniereRevue }) },
  ];
  return (
    <div className="flex flex-col gap-space-md lg:flex-row lg:items-start lg:justify-between lg:gap-space-xl">
      <div className="flex min-w-0 flex-col gap-space-sm">
        <div className="flex flex-wrap items-center gap-space-sm">
          <span className="rounded-md bg-forest-tint px-2 py-0.5 font-mono text-caption font-bold text-primary-container">{r.reference ?? r.id}</span>
          {complements && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container px-2.5 py-0.5 text-mini font-semibold text-on-surface">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />
              {t(complements.statutLibelle)}
            </span>
          )}
          <span className="rounded-full bg-surface-container px-2.5 py-0.5 text-mini font-semibold text-on-surface-variant">{r.categorieLibelle}</span>
        </div>
        <h1 className="text-headline-md font-semibold tracking-tight text-ink">{t(fiche.titre)}</h1>
        <ul className="flex flex-wrap gap-x-space-lg gap-y-1 text-body-sm text-on-surface-variant">
          {meta.map((m) => (
            <li key={m.icone} className="inline-flex items-center gap-1.5">
              <span aria-hidden className="material-symbols-outlined text-icon-sm text-outline">
                {m.icone}
              </span>
              {m.texte}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-space-sm">{actions}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chiffres clés                                                       */
/* ------------------------------------------------------------------ */

export async function ChiffresCles({ ctx }: { ctx: ContexteFiche }) {
  const t = await getT();
  const r = ctx.fiche.risque;
  const app = etatAppetence(ctx);
  const tr = avancementTraitement(ctx);
  const ecart = cotee(r.inherent) && cotee(r.residuel) ? r.inherent.score - r.residuel.score : 0;
  const cotation = (c: Cotation) => (cotee(c) ? { valeur: String(c.score), detail: `${t(LIBELLE[niveauScore(c.score)])} · P${c.probabilite} × I${c.impact}`, niveau: niveauScore(c.score) } : null);
  const inh = cotation(r.inherent);
  const res = cotation(r.residuel);
  const tuiles: { libelle: string; valeur: string; detail: string; note: string; valeurClasse: string }[] = [
    {
      libelle: "Risque inhérent",
      valeur: inh?.valeur ?? "—",
      detail: inh?.detail ?? t("Non coté"),
      note: t("Avant contrôles"),
      valeurClasse: inh ? "text-ink" : "text-outline",
    },
    {
      libelle: "Risque résiduel",
      valeur: res?.valeur ?? "—",
      detail: res?.detail ?? t("Non coté"),
      note:
        ecart > 0
          ? ctx.fiche.controlesLies.length || ctx.fiche.risque.controles
            ? t("−{n} points grâce aux contrôles", { n: ecart })
            : t("−{n} points (résiduel estimé)", { n: ecart })
          : t("Après contrôles"),
      valeurClasse: res ? "text-ink" : "text-outline",
    },
    {
      libelle: "Appétence",
      valeur: t(app.libelle),
      detail: "",
      note: t(app.detail),
      valeurClasse: app.ton === "alerte" ? "text-error" : app.ton === "ok" ? "text-primary-container" : "text-outline",
    },
    {
      libelle: "Traitement",
      valeur: tr ? `${tr.pourcent} %` : "—",
      detail: tr ? t("{faites} action(s) terminée(s) sur {total}", { faites: tr.faites, total: tr.total }) : t("Aucun plan"),
      note: tr ? t("Plan en cours") : cotee(r.residuel) ? t("Plan ou acceptation à décider") : t("Cotez d’abord le risque"),
      valeurClasse: tr ? "text-primary-container" : "text-outline",
    },
  ];
  return (
    <ul className="grid grid-cols-2 gap-space-sm xl:grid-cols-4">
      {tuiles.map((x, k) => (
        <li key={x.libelle} className="flex flex-col gap-1 rounded-xl border border-line bg-canvas p-space-md">
          <span className="flex items-center gap-1.5 text-mini font-semibold tracking-wide text-outline uppercase">
            {k < 2 && (k === 0 ? inh : res) && <span aria-hidden className={cn("h-2.5 w-2.5 rounded-sm", FOND[(k === 0 ? inh : res)!.niveau])} />}
            {t(x.libelle)}
          </span>
          <span className="flex flex-wrap items-baseline gap-x-space-sm">
            <span className={cn("text-headline-sm font-bold tabular", x.valeurClasse)}>{x.valeur}</span>
            {x.detail && <span className="text-body-sm text-on-surface-variant tabular">{x.detail}</span>}
          </span>
          <span className="text-caption text-on-surface-variant">{x.note}</span>
        </li>
      ))}
    </ul>
  );
}

/** Une seule alerte sous les onglets : risque non coté, ou appétence dépassée. */
export async function AlerteFiche({ ctx, peutCoter }: { ctx: ContexteFiche; peutCoter: boolean }) {
  const t = await getT();
  const r = ctx.fiche.risque;
  if (!cotee(r.residuel))
    return (
      <div className="flex flex-wrap items-center gap-space-md rounded-xl border border-forest-tint bg-forest-tint/60 px-space-md py-space-sm text-body-sm">
        <span aria-hidden className="material-symbols-outlined text-primary-container">
          info
        </span>
        <p className="min-w-0 flex-1">
          <strong className="font-semibold">{t("Ce risque n’est pas encore coté.")}</strong> {t("Sans cotation, il n’apparaît pas sur la cartographie et ne peut pas être traité.")}
        </p>
        {peutCoter && (
          <OuvrirFenetre cle="coter" className="inline-flex items-center gap-1 font-semibold text-primary-container hover:underline">
            {t("Coter le risque")}
            <span aria-hidden className="material-symbols-outlined text-icon-sm">
              arrow_forward
            </span>
          </OuvrirFenetre>
        )}
      </div>
    );
  if (etatAppetence(ctx).ton !== "alerte") return null;
  const plan = avancementTraitement(ctx);
  return (
    <div className="flex flex-wrap items-center gap-space-md rounded-xl border border-warning-line bg-warning-tint px-space-md py-space-sm text-body-sm">
      <span aria-hidden className="material-symbols-outlined text-warning">
        warning
      </span>
      <p className="min-w-0 flex-1">
        <strong className="font-semibold">{t("Résiduel au-delà de l’appétence.")}</strong>{" "}
        {plan ? t("Le plan de traitement en cours doit le ramener sous le seuil.") : t("Ouvrez un plan de traitement ou demandez une acceptation.")}
      </p>
      <VersOnglet id="traitement" className="inline-flex items-center gap-1 font-semibold text-primary-container hover:underline">
        {plan ? t("Voir le plan") : t("Traiter le risque")}
        <span aria-hidden className="material-symbols-outlined text-icon-sm">
          arrow_forward
        </span>
      </VersOnglet>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Vue d’ensemble                                                      */
/* ------------------------------------------------------------------ */

const CARTE = "rounded-2xl border border-line bg-surface-container-lowest";
const LIEN = "inline-flex items-center gap-1 text-body-sm font-semibold text-primary-container hover:underline";

export async function VueEnsemble({ ctx, peutCoter }: { ctx: ContexteFiche; peutCoter: boolean }) {
  const t = await getT();
  const { fiche, complements } = ctx;
  const r = fiche.risque;
  const v = complements?.valeurs;
  const tr = avancementTraitement(ctx);
  const nbControles = fiche.controlesLies.length || r.controles;
  const app = etatAppetence(ctx);
  const points = [cotee(r.inherent) && { p: r.inherent.probabilite, i: r.inherent.impact, marque: "I" }, cotee(r.residuel) && { p: r.residuel.probabilite, i: r.residuel.impact, marque: "R" }].filter(
    Boolean,
  ) as {
    p: number;
    i: number;
    marque: string;
  }[];

  const etapes = [
    { titre: "Identifier le risque", detail: "Cause, événement, conséquence", fait: true },
    {
      titre: "Coter le risque",
      detail: cotee(r.residuel)
        ? t("Inhérent {i}, résiduel {r}", { i: t(LIBELLE[niveauScore(r.inherent.score)]), r: t(LIBELLE[niveauScore(r.residuel.score)]) })
        : "Probabilité et impact, avant puis après contrôles",
      fait: cotee(r.residuel),
      action: peutCoter ? { cle: "coter", libelle: "Coter" } : undefined,
    },
    { titre: "Rattacher les contrôles", detail: nbControles ? t("{n} contrôle(s) rattaché(s)", { n: nbControles }) : "Ils justifient le niveau résiduel", fait: nbControles > 0, onglet: "controles" },
    {
      titre: "Traiter le résiduel",
      detail: tr ? t("Plan en cours · {faites} action(s) terminée(s) sur {total}", { faites: tr.faites, total: tr.total }) : "Plan de traitement ou acceptation",
      fait: Boolean(tr && tr.total > 0 && tr.faites === tr.total),
      onglet: "traitement",
    },
  ];
  const courante = etapes.findIndex((e) => !e.fait);

  const raccourcis = [
    { icone: "fact_check", libelle: "Contrôles", etat: nbControles ? t("{n} rattaché(s)", { n: nbControles }) : t("Aucun"), onglet: "controles" },
    {
      icone: "monitoring",
      libelle: "Indicateurs (KRI)",
      etat: fiche.kris.length ? t("{n} suivi(s)", { n: fiche.kris.length }) : t("Aucun"),
      alerte: fiche.kris.some((k) => k.alerte),
      onglet: "controles",
    },
    { icone: "policy", libelle: "Exigences réglementaires", etat: t("{n} obligation(s)", { n: complements ? complements.liens.length : fiche.exigences.length }), onglet: "conformite" },
    ...(complements
      ? [
          {
            icone: "notifications",
            libelle: "Signaux de réévaluation",
            etat: complements.signaux.length ? t("{n} à traiter", { n: complements.signaux.length }) : t("Aucun"),
            alerte: complements.signaux.length > 0,
            onglet: "controles",
          },
        ]
      : []),
    { icone: "speed", libelle: "Appétence", etat: t(app.libelle), alerte: app.ton === "alerte", onglet: "conformite" },
  ];

  return (
    <div className="grid grid-cols-1 items-start gap-space-lg xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex min-w-0 flex-col gap-space-lg">
        <section className={cn(CARTE, "p-space-lg")}>
          <h2 className="text-body-lg font-semibold text-ink">{t("Description du risque")}</h2>
          {v ? (
            <ol className="mt-space-md grid grid-cols-1 gap-space-sm lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:items-stretch">
              {[
                { titre: "Cause", texte: v.cause, icone: "psychology_alt", classe: "bg-forest-tint/50", ico: "text-primary-container" },
                { titre: "Événement", texte: v.event, icone: "bolt", classe: "bg-warning-tint", ico: "text-warning" },
                { titre: "Conséquence", texte: v.consequence, icone: "report", classe: "bg-error-container/40", ico: "text-error" },
              ].map((b, k) => (
                <li key={b.titre} className="contents">
                  {k > 0 && (
                    <span aria-hidden className="material-symbols-outlined hidden self-center text-icon-md text-outline-variant lg:block">
                      arrow_forward
                    </span>
                  )}
                  <div className={cn("rounded-xl p-space-md", b.classe)}>
                    <p className="flex items-center gap-1.5 text-mini font-semibold tracking-wide text-outline uppercase">
                      <span aria-hidden className={cn("material-symbols-outlined text-icon-sm", b.ico)}>
                        {b.icone}
                      </span>
                      {t(b.titre)}
                    </p>
                    <p className="mt-1.5 text-body-sm text-on-surface">{b.texte || "—"}</p>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-space-sm text-body-sm text-on-surface">{t(r.description)}</p>
          )}
        </section>

        <section className={cn(CARTE, "p-space-lg")}>
          <div className="flex items-center justify-between gap-space-md">
            <h2 className="text-body-lg font-semibold text-ink">{t("Position sur la matrice")}</h2>
            <Link href="/risques/cartographie" className={LIEN}>
              {t("Voir sur la cartographie")}
              <span aria-hidden className="material-symbols-outlined text-icon-sm">
                arrow_forward
              </span>
            </Link>
          </div>
          <div className="mt-space-md flex flex-col gap-space-lg sm:flex-row sm:items-center">
            <div className="grid shrink-0 grid-cols-[1rem_repeat(5,2.75rem)] gap-1" aria-hidden>
              {[5, 4, 3, 2, 1].map((p) => (
                <div key={p} className="contents">
                  <span className="flex items-center text-mini text-outline tabular">{p}</span>
                  {[1, 2, 3, 4, 5].map((i) => {
                    const n = niveauScore(p * i);
                    const ici = points.filter((x) => x.p === p && x.i === i);
                    return (
                      <span
                        key={i}
                        className={cn("flex h-9 items-center justify-center rounded-md text-mini font-bold", FOND[n], TEXTE[n], ici.length ? "ring-2 ring-forest-darker ring-offset-1" : "opacity-35")}
                      >
                        {ici.map((x) => x.marque).join("·")}
                      </span>
                    );
                  })}
                </div>
              ))}
              <span />
              {[1, 2, 3, 4, 5].map((i) => (
                <span key={i} className="text-center text-mini text-outline tabular">
                  {i}
                </span>
              ))}
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-space-md">
              {(
                [
                  ["Inhérent", r.inherent],
                  ["Résiduel", r.residuel],
                ] as const
              ).map(([libelle, c]) => (
                <div key={libelle}>
                  <p className="text-mini font-semibold tracking-wide text-outline uppercase">{t(libelle)}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-space-sm text-body-sm text-on-surface-variant">
                    {cotee(c) ? (
                      <>
                        <span className={cn("rounded-full px-2.5 py-0.5 text-body-sm font-semibold tabular", FOND[niveauScore(c.score)], TEXTE[niveauScore(c.score)])}>
                          {t(LIBELLE[niveauScore(c.score)])} · {c.score}
                        </span>
                        <span className="tabular">{t("Probabilité {p} × impact {i}", { p: c.probabilite, i: c.impact })}</span>
                      </>
                    ) : (
                      <span className="rounded-full bg-surface-container px-2.5 py-0.5 font-semibold">{t("Non coté")}</span>
                    )}
                  </p>
                </div>
              ))}
              <p className="text-caption text-on-surface-variant">
                {points.length ? t("I = inhérent, R = résiduel. Probabilité en ligne, impact en colonne.") : t("Le risque apparaîtra sur la matrice une fois coté.")}
              </p>
            </div>
          </div>
        </section>
      </div>

      <div className="flex flex-col gap-space-lg">
        <section className={cn(CARTE, "p-space-md")}>
          <h2 className="px-1 text-body-lg font-semibold text-ink">{t("Prochaines étapes")}</h2>
          <ol className="mt-space-sm flex flex-col gap-1">
            {etapes.map((e, k) => (
              <li key={e.titre} className={cn("flex items-start gap-space-sm rounded-lg p-space-sm", k === courante && "bg-forest-tint/60")}>
                <span
                  aria-hidden
                  className={cn("material-symbols-outlined text-icon-md", e.fait ? "text-primary-container" : k === courante ? "text-primary-container" : "text-outline-variant")}
                  style={e.fait ? { fontVariationSettings: "'FILL' 1" } : undefined}
                >
                  {e.fait ? "check_circle" : k === courante ? "radio_button_checked" : "radio_button_unchecked"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className={cn("text-body-sm font-semibold", e.fait ? "text-on-surface-variant" : "text-ink")}>{t(e.titre)}</p>
                  <p className="text-caption text-on-surface-variant">{t(e.detail)}</p>
                </div>
                {k === courante && e.action && (
                  <OuvrirFenetre cle={e.action.cle} className={LIEN}>
                    {t(e.action.libelle)}
                  </OuvrirFenetre>
                )}
                {k === courante && !e.action && e.onglet && cotee(r.residuel) && (
                  <VersOnglet id={e.onglet} className={LIEN}>
                    {t("Ouvrir")}
                  </VersOnglet>
                )}
              </li>
            ))}
          </ol>
        </section>

        <nav aria-label={t("Éléments liés")} className={cn(CARTE, "overflow-hidden")}>
          <ul className="divide-y divide-surface-container">
            {raccourcis.map((x) => (
              <li key={x.libelle}>
                <VersOnglet id={x.onglet} className="flex w-full items-center gap-space-sm px-space-md py-space-sm text-left transition-colors hover:bg-surface-container-low">
                  <span aria-hidden className="material-symbols-outlined text-icon-md text-primary-container">
                    {x.icone}
                  </span>
                  <span className="flex-1 text-body-sm font-medium text-ink">{t(x.libelle)}</span>
                  <span className={cn("text-caption", "alerte" in x && x.alerte ? "font-semibold text-warning" : "text-on-surface-variant")}>{x.etat}</span>
                  <span aria-hidden className="material-symbols-outlined text-icon-md text-outline-variant">
                    chevron_right
                  </span>
                </VersOnglet>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
