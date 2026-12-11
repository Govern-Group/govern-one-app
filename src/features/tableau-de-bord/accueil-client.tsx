import Link from "next/link";
import type { ReactNode } from "react";
import type { CockpitReel, IndicateurPilotage, NiveauRisque } from "@/lib/api/tableau-de-bord-reel";
import { cn } from "@/lib/cn";
import { getLangue, getT } from "@/i18n/serveur";
import { LOCALES } from "@/i18n/langues";
import { type EvenementAgenda, EspaceTravail, type PointATraiter } from "./espace-travail";

/*
 * Accueil du client connecté (mode API), proposition 2 : en-tête, cartes clés à micro-graphiques,
 * carte à onglets agenda / à traiter, contrôle interne, carte des risques résiduels, échéances du plan,
 * indicateurs de pilotage face à leurs seuils, risques par catégorie et pack actif.
 */

const CARTE = "min-w-0 rounded-xl bg-surface-container-lowest p-space-xl shadow-xs";
const p2 = (n: number) => String(n).padStart(2, "0");
const jourIso = (d: Date) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
/** « 20/12/2026 » → « 2026-12-20 ». */
const versIso = (d: string) => (/^\d{2}\/\d{2}\/\d{4}$/.test(d) ? d.split("/").reverse().join("-") : "");

function EnTeteCarte({ titre, sousTitre, lien }: { titre: string; sousTitre?: string; lien?: { href: string; libelle: string } }) {
  return (
    <div className="flex items-start justify-between gap-space-md">
      <div className="min-w-0">
        <h2 className="text-medium font-semibold text-ink">{titre}</h2>
        {sousTitre && <p className="mt-0.5 text-body-sm text-ink-muted">{sousTitre}</p>}
      </div>
      {lien && (
        <Link href={lien.href} className="shrink-0 text-body-sm font-semibold text-forest-secondary hover:text-primary">
          {lien.libelle}
        </Link>
      )}
    </div>
  );
}

function Point({ classe }: { classe: string }) {
  return <span aria-hidden className={cn("inline-block h-2 w-2 rounded-sm", classe)} />;
}

/* ------------------------------------------------------------------ */
/* Données dérivées                                                    */
/* ------------------------------------------------------------------ */

/** Les 4 prochains mois (mois courant inclus) et le nombre d’actions à échéance dans chacun. */
function echeancesParMois(c: CockpitReel, locale: string) {
  const d = new Date();
  return Array.from({ length: 4 }, (_, k) => {
    const m = new Date(d.getFullYear(), d.getMonth() + k, 1);
    const cle = `${m.getFullYear()}-${p2(m.getMonth() + 1)}`;
    return {
      cle,
      libelle: m.toLocaleDateString(locale, { month: "short" }),
      long: m.toLocaleDateString(locale, { month: "long" }),
      n: c.accueil.actions.filter((a) => a.echeanceIso.startsWith(cle)).length,
    };
  });
}

async function pointsATraiter(c: CockpitReel): Promise<PointATraiter[]> {
  const t = await getT();
  const ct = c.accueil.controles;
  const g = ct.gravites;
  const horsSeuil = c.indicateurs.filter((i) => i.statut === "rouge");
  const gravites = [g.elevee && t("{n} élevée(s)", { n: g.elevee }), g.moyenne && t("{n} moyenne(s)", { n: g.moyenne }), g.faible && t("{n} faible(s)", { n: g.faible })].filter(Boolean).join(", ");
  return [
    {
      n: c.accueil.risques.cotationsEnAttente,
      libelle: t("Cotations à valider"),
      module: t("Risques · séparation des tâches"),
      qui: t("Un second valideur"),
      cta: t("Voir les cotations"),
      href: "/risques",
      ton: "danger",
    },
    { n: ct.enRevue, libelle: t("Tests en attente de revue"), module: ct.campagne ? t("Contrôle interne · campagne du {d}", { d: ct.campagne.slice(0, 5) }) : t("Contrôle interne"), qui: t("Un réviseur tiers"), cta: t("Voir les tests"), href: "/controle-interne/tests", ton: "warning" },
    { n: ct.deficiences, libelle: t("Déficiences ouvertes"), module: gravites ? `${t("Contrôle interne")} · ${gravites}` : t("Contrôle interne"), qui: t("Plan de correction"), cta: t("Traiter les déficiences"), href: "/controle-interne/tests", ton: ct.deficiencesGraves ? "danger" : "warning" },
    {
      n: horsSeuil.length,
      libelle: t("Indicateur(s) hors seuil"),
      module: horsSeuil[0] ? `${t("Pilotage")} · ${horsSeuil[0].libelle} ${horsSeuil[0].valeur}` : t("Pilotage"),
      qui: t("À analyser"),
      cta: t("Voir les indicateurs"),
      href: "#pilotage",
      ton: "danger",
    },
  ];
}

async function evenementsAgenda(c: CockpitReel): Promise<EvenementAgenda[]> {
  const t = await getT();
  const ev: EvenementAgenda[] = c.accueil.actions.map((a) => ({
    id: a.id,
    dateIso: a.echeanceIso.slice(0, 10),
    type: "action",
    titre: a.titre,
    meta: [a.reference, a.entite].filter(Boolean).join(" · "),
    href: "/actions",
    priorite: a.priorite,
    avancement: a.avancement,
  }));
  const campagne = versIso(c.accueil.controles.campagne);
  if (campagne && c.accueil.controles.enRevue)
    ev.push({ id: "campagne", dateIso: campagne, type: "test", titre: t("Revue de la campagne de tests"), meta: t("{n} test(s) en attente de revue", { n: c.accueil.controles.enRevue }), href: "/controle-interne/tests" });
  const fin = versIso(c.accueil.preuves.prochaineFin);
  if (fin && c.accueil.preuves.aRenouveler)
    ev.push({ id: "preuves", dateIso: fin, type: "preuve", titre: t("Renouveler les preuves arrivant à échéance"), meta: t("{n} preuve(s) à renouveler", { n: c.accueil.preuves.aRenouveler }), href: "/preuves" });
  return ev.sort((a, b) => a.dateIso.localeCompare(b.dateIso));
}

/* ------------------------------------------------------------------ */
/* En-tête                                                             */
/* ------------------------------------------------------------------ */

const BOUTON = "inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-surface-container-lowest px-space-md text-compact font-semibold text-ink transition-colors hover:bg-surface-container-low";

export async function EnTeteAccueil({ cockpit: c }: { cockpit: CockpitReel }) {
  const t = await getT();
  const langue = await getLangue();
  const aujourdhui = new Date().toLocaleDateString(LOCALES[langue], { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const semaine = c.accueil.actions.filter((a) => a.cetteSemaine).length;
  const points = (await pointsATraiter(c)).filter((p) => p.n > 0).length;
  const cotations = c.accueil.risques.cotationsEnAttente;
  const phrase = [
    semaine ? t("{n} échéance(s) cette semaine", { n: semaine }) : t("Aucune échéance cette semaine"),
    points ? t("{n} point(s) à traiter", { n: points }) : t("rien à traiter"),
  ].join(t(" et "));
  return (
    <section className="flex flex-wrap items-end justify-between gap-space-lg">
      <div>
        <p className="text-body-sm font-medium text-ink-muted first-letter:uppercase">
          {aujourdhui} · {t("Édition {edition}", { edition: c.edition })} · {c.synchronisation}
        </p>
        <h1 className="mt-1.5 text-headline-lg text-primary">{c.prenom ? t("Bonjour {prenom}", { prenom: c.prenom }) : t("Bonjour")}</h1>
        <p className="mt-1 text-regular text-on-surface-variant">
          {phrase}
          {cotations ? t(", dont {n} cotation(s) à faire valider", { n: cotations }) : ""}.
        </p>
      </div>
      <nav aria-label={t("Raccourcis")} className="flex flex-wrap gap-space-sm">
        <Link href="/preuves" className={BOUTON}>
          {t("Déposer une preuve")}
        </Link>
        <Link href="/govern-ai" className={BOUTON}>
          {t("Demander à Govern AI")}
        </Link>
        <Link href="/actions" className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary-container px-space-lg text-compact font-semibold text-on-primary transition-colors hover:bg-primary">
          + {t("Nouvelle action")}
        </Link>
      </nav>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Cartes clés à micro-graphiques                                      */
/* ------------------------------------------------------------------ */

function CarteCle({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link href={href} className={cn("min-w-0 rounded-xl bg-surface-container-lowest px-space-xl py-space-lg shadow-xs ring-1 ring-transparent transition-all hover:-translate-y-0.5 hover:shadow-popover hover:ring-line", className)}>
      {children}
    </Link>
  );
}

function Valeur({ children }: { children: ReactNode }) {
  return <div className="text-headline-lg font-semibold text-primary tabular">{children}</div>;
}

/** Anneau de progression (pourcentage au centre). */
function Anneau({ pct, taille, epaisseur, libelle, sousLibelle }: { pct: number; taille: number; epaisseur: number; libelle: string; sousLibelle?: string }) {
  const r = (taille - epaisseur) / 2;
  const circ = 2 * Math.PI * r;
  return (
    <svg role="img" aria-label={libelle} width={taille} height={taille} viewBox={`0 0 ${taille} ${taille}`} className="shrink-0">
      <circle cx={taille / 2} cy={taille / 2} r={r} fill="none" strokeWidth={epaisseur} className="stroke-forest-tint" />
      <circle
        cx={taille / 2}
        cy={taille / 2}
        r={r}
        fill="none"
        strokeWidth={epaisseur}
        strokeLinecap="round"
        strokeDasharray={`${(circ * pct) / 100} ${circ}`}
        transform={`rotate(-90 ${taille / 2} ${taille / 2})`}
        className="stroke-forest-secondary"
      />
      <text x="50%" y={sousLibelle ? "48%" : "50%"} dominantBaseline="central" textAnchor="middle" className="fill-primary text-small font-bold">
        {Math.round(pct)}%
      </text>
    </svg>
  );
}

export async function CartesCles({ cockpit: c }: { cockpit: CockpitReel }) {
  const t = await getT();
  const langue = await getLangue();
  const mois = echeancesParMois(c, LOCALES[langue]);
  const maxMois = Math.max(1, ...mois.map((m) => m.n));
  const { risques: r, actions: a, preuves: p } = c.kpis;
  const rep = c.accueil.risques.repartition;
  const nonEvalues = Math.max(0, c.accueil.risques.total - c.accueil.risques.evalues);
  const ct = c.accueil.controles;
  const pctEfficaces = ct.testes ? (ct.efficaces / ct.testes) * 100 : 0;
  const segments = Math.min(p.total, 12);
  const aRenouveler = p.total ? Math.round((p.aRenouveler / p.total) * segments) : 0;
  const segmentsRisques: { n: number; classe: string; libelle: string }[] = [
    { n: rep.faible, classe: "bg-risk-faible", libelle: t("Faible") },
    { n: rep.modere, classe: "bg-risk-modere", libelle: t("Modéré") },
    { n: rep.eleve, classe: "bg-risk-eleve", libelle: t("Élevé") },
    { n: rep.critique, classe: "bg-risk-critique", libelle: t("Critique") },
    { n: nonEvalues, classe: "bg-line", libelle: t("Non évalué") },
  ];

  return (
    <section aria-label={t("Synthèse")} className="grid grid-cols-1 gap-space-lg sm:grid-cols-2 xl:grid-cols-4">
      <CarteCle href="/actions" className="flex items-end justify-between gap-space-md">
        <div>
          <p className="text-body-sm font-medium text-ink-muted">{t("Actions à ma charge")}</p>
          <div className="mt-1.5">
            <Valeur>{a.actives}</Valeur>
          </div>
          <p className={cn("text-body-sm font-medium", a.enRetard ? "text-danger" : "text-warning")}>
            {a.enRetard ? t("{n} en retard", { n: a.enRetard }) : t("{n} échéance(s) en {mois}", { n: mois[0].n, mois: mois[0].long })}
          </p>
        </div>
        <div role="img" aria-label={mois.map((m) => `${m.long} ${m.n}`).join(", ")} className="flex h-12 items-end gap-1.5">
          {mois.map((m, k) => (
            <div key={m.cle} className={cn("w-3 rounded-sm", k === 0 ? "bg-primary-container" : "bg-secondary-fixed-dim")} style={{ height: `${Math.max(8, (m.n / maxMois) * 100)}%` }} />
          ))}
        </div>
      </CarteCle>

      <CarteCle href="/risques" className="flex flex-col gap-space-sm">
        <div className="flex items-baseline justify-between gap-space-sm">
          <p className="text-body-sm font-medium text-ink-muted">{t("Risques au registre")}</p>
          {c.accueil.risques.cotationsEnAttente > 0 && <p className="text-body-sm font-semibold text-danger">{t("{n} en validation", { n: c.accueil.risques.cotationsEnAttente })}</p>}
        </div>
        <Valeur>{r.total}</Valeur>
        <div role="img" aria-label={segmentsRisques.map((s) => `${s.libelle} ${s.n}`).join(", ")} className="flex h-2 gap-0.5 overflow-hidden rounded-full">
          {segmentsRisques
            .filter((s) => s.n > 0)
            .map((s) => (
              <div key={s.libelle} className={s.classe} style={{ flex: s.n }} />
            ))}
        </div>
      </CarteCle>

      <CarteCle href="/controle-interne/tests" className="flex items-center justify-between gap-space-md">
        <div>
          <p className="text-body-sm font-medium text-ink-muted">{t("Contrôles efficaces")}</p>
          <div className="mt-1.5 flex items-baseline gap-1">
            <Valeur>{ct.efficaces}</Valeur>
            <span className="text-medium text-ink-muted tabular">/ {ct.testes}</span>
          </div>
          <p className={cn("text-body-sm font-medium", ct.partiels + ct.inefficaces ? "text-warning" : "text-success")}>
            {ct.testes ? (ct.partiels + ct.inefficaces ? t("{n} contrôle(s) avec écarts", { n: ct.partiels + ct.inefficaces }) : t("Aucun écart")) : t("Aucun contrôle testé")}
          </p>
        </div>
        <Anneau pct={pctEfficaces} taille={56} epaisseur={7} libelle={t("{a} contrôle(s) efficace(s) sur {b}", { a: ct.efficaces, b: ct.testes })} />
      </CarteCle>

      <CarteCle href="/preuves" className="flex flex-col gap-space-sm">
        <div className="flex items-baseline justify-between gap-space-sm">
          <p className="text-body-sm font-medium text-ink-muted">{t("Preuves au coffre")}</p>
          {p.aRenouveler > 0 && <p className="text-body-sm font-semibold text-warning">{t("{n} à renouveler", { n: p.aRenouveler })}</p>}
        </div>
        <Valeur>{p.total}</Valeur>
        <div role="img" aria-label={t("{v} valide(s), {r} à renouveler", { v: p.total - p.aRenouveler, r: p.aRenouveler })} className="flex gap-1">
          {Array.from({ length: Math.max(segments, 1) }, (_, k) => (
            <div key={k} className={cn("h-2 flex-1 rounded-sm", !p.total ? "bg-line" : k >= segments - aRenouveler ? "bg-warning" : "bg-forest-secondary")} />
          ))}
        </div>
      </CarteCle>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Agenda + à traiter                                                  */
/* ------------------------------------------------------------------ */

export async function EspaceTravailAccueil({ cockpit }: { cockpit: CockpitReel }) {
  const [evenements, points] = await Promise.all([evenementsAgenda(cockpit), pointsATraiter(cockpit)]);
  return <EspaceTravail evenements={evenements} points={points} aujourdhuiIso={jourIso(new Date())} />;
}

/* ------------------------------------------------------------------ */
/* Contrôle interne                                                    */
/* ------------------------------------------------------------------ */

export async function ControleInterneAccueil({ cockpit: c }: { cockpit: CockpitReel }) {
  const t = await getT();
  const ct = c.accueil.controles;
  const total = ct.efficaces + ct.partiels + ct.inefficaces;
  const r = 54;
  const circ = 2 * Math.PI * r;
  const parts = [
    { n: ct.efficaces, classe: "stroke-forest-secondary", point: "bg-forest-secondary", libelle: t("Efficaces") },
    { n: ct.partiels, classe: "stroke-warning", point: "bg-warning", libelle: t("Partiellement") },
    { n: ct.inefficaces, classe: "stroke-danger", point: "bg-danger", libelle: t("Inefficaces") },
  ];
  let cumul = 0;
  const arcs = parts.map((p) => {
    const long = total ? (p.n / total) * circ : 0;
    const arc = { ...p, long: Math.max(0, long - (p.n && total > p.n ? 4 : 0)), debut: cumul };
    cumul += long;
    return arc;
  });
  const g = ct.gravites;
  return (
    <section className={cn(CARTE, "flex flex-col")}>
      <EnTeteCarte titre={t("Contrôle interne")} sousTitre={ct.campagne ? t("Dernière campagne de tests · {d}", { d: ct.campagne }) : t("Aucune campagne de tests conclue")} lien={{ href: "/controle-interne/tests", libelle: t("Ouvrir") }} />
      <div className="mt-space-md mb-space-lg flex items-center justify-between gap-space-lg">
        <svg role="img" aria-label={parts.map((p) => `${p.libelle} ${p.n}`).join(", ")} width="172" height="172" viewBox="0 0 140 140" className="shrink-0">
          <circle cx="70" cy="70" r={r} fill="none" strokeWidth="16" className="stroke-surface-container" />
          {arcs
            .filter((a) => a.n > 0)
            .map((a) => (
              <circle key={a.libelle} cx="70" cy="70" r={r} fill="none" strokeWidth="16" strokeDasharray={`${a.long} ${circ}`} strokeDashoffset={-a.debut} transform="rotate(-90 70 70)" className={a.classe} />
            ))}
          <text x="70" y="66" textAnchor="middle" className="fill-primary text-headline-md font-bold">
            {total ? Math.round((ct.efficaces / total) * 100) : 0}%
          </text>
          <text x="70" y="84" textAnchor="middle" className="fill-ink-muted text-mini">
            {t("efficaces")}
          </text>
        </svg>
        <ul className="flex w-33 shrink-0 flex-col gap-space-md text-body-sm">
          {parts.map((p) => (
            <li key={p.libelle} className="flex items-center justify-between gap-space-sm">
              <span className="flex items-center gap-1.5">
                <Point classe={p.point} />
                {p.libelle}
              </span>
              <b className="tabular">{p.n}</b>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-1.5 text-mini font-semibold">
        <span className="font-medium text-ink-muted">{ct.deficiences ? t("{n} déficience(s) :", { n: ct.deficiences }) : t("Aucune déficience ouverte")}</span>
        {g.elevee > 0 && <span className="rounded-full bg-danger-tint px-2 py-0.5 text-danger">{t("{n} élevée(s)", { n: g.elevee })}</span>}
        {g.moyenne > 0 && <span className="rounded-full bg-warning-tint px-2 py-0.5 text-warning">{t("{n} moyenne(s)", { n: g.moyenne })}</span>}
        {g.faible > 0 && <span className="rounded-full bg-surface-container px-2 py-0.5 text-on-surface-variant">{t("{n} faible(s)", { n: g.faible })}</span>}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Carte des risques résiduels                                         */
/* ------------------------------------------------------------------ */

const CASE: Record<NiveauRisque, { plein: string; vide: string }> = {
  faible: { plein: "bg-risk-faible text-risk-faible-fg", vide: "bg-risk-faible/35" },
  modere: { plein: "bg-risk-modere text-risk-modere-fg", vide: "bg-risk-modere/35" },
  eleve: { plein: "bg-risk-eleve text-risk-eleve-fg", vide: "bg-risk-eleve/35" },
  critique: { plein: "bg-risk-critique text-risk-critique-fg", vide: "bg-risk-critique/20" },
};

export async function CarteRisquesAccueil({ cockpit: c }: { cockpit: CockpitReel }) {
  const t = await getT();
  const r = c.accueil.risques;
  const legende: { niveau: NiveauRisque; libelle: string }[] = [
    { niveau: "faible", libelle: t("Faible") },
    { niveau: "modere", libelle: t("Modéré") },
    { niveau: "eleve", libelle: t("Élevé") },
    { niveau: "critique", libelle: t("Critique") },
  ];
  return (
    <section className={cn(CARTE, "flex flex-col")}>
      <EnTeteCarte titre={t("Carte des risques résiduels")} sousTitre={t("{e} risque(s) évalué(s) sur {n}", { e: r.evalues, n: r.total })} lien={{ href: "/risques/cartographie", libelle: t("Ouvrir") }} />
      <div className="mt-space-lg flex gap-space-sm">
        <div className="rotate-180 text-center text-tiny font-semibold tracking-wider text-outline uppercase [writing-mode:vertical-rl]">{t("Probabilité")}</div>
        <div className="grid flex-1 grid-cols-5 gap-space-xs">
          {r.cases.flatMap((ligne, i) =>
            ligne.map((k, j) => (
              <div key={`${i}-${j}`} className={cn("flex h-7.5 items-center justify-center rounded-lg text-small font-bold tabular", k.nombre ? CASE[k.niveau].plein : CASE[k.niveau].vide)}>
                {k.nombre || ""}
              </div>
            )),
          )}
        </div>
      </div>
      <p className="mt-1.5 mb-space-md ml-space-lg text-center text-tiny font-semibold tracking-wider text-outline uppercase">{t("Impact")} →</p>
      <div className="mt-auto flex flex-wrap gap-space-md text-mini text-on-surface-variant">
        {legende.map((l) => (
          <span key={l.niveau} className="flex items-center gap-1.5">
            <Point classe={CASE[l.niveau].plein.split(" ")[0]} />
            {l.libelle} {r.repartition[l.niveau]}
          </span>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Échéances du plan d’actions                                         */
/* ------------------------------------------------------------------ */

export async function EcheancesAccueil({ cockpit: c }: { cockpit: CockpitReel }) {
  const t = await getT();
  const langue = await getLangue();
  const mois = echeancesParMois(c, LOCALES[langue]);
  const max = Math.max(1, ...mois.map((m) => m.n));
  const total = c.accueil.actions.length;
  const part = total ? mois[0].n / total : 0;
  const message = !total
    ? t("Aucune action datée à votre charge.")
    : part >= 0.5
      ? t("La moitié du plan ou plus arrive à échéance ce mois-ci.")
      : t("{n} action(s) à échéance ce mois-ci sur {total}.", { n: mois[0].n, total });
  return (
    <section className={cn(CARTE, "flex flex-col")}>
      <EnTeteCarte titre={t("Échéances du plan d’actions")} sousTitre={t("Actions à ma charge, par mois")} lien={{ href: "/actions", libelle: t("Voir le plan d’actions") }} />
      <div className="mt-space-lg grid h-37.5 grid-cols-4 items-end gap-space-md border-b border-line pb-1.5">
        {mois.map((m, k) => (
          <Link key={m.cle} href="/actions" aria-label={t("{mois} : {n} action(s)", { mois: m.long, n: m.n })} className="group flex h-full flex-col items-center justify-end gap-1.5">
            <span className="text-small font-bold text-primary tabular">{m.n}</span>
            <div
              className={cn("w-full max-w-11 rounded-t-lg rounded-b-sm transition-opacity group-hover:opacity-80", k === 0 ? "bg-primary-container" : "bg-secondary-fixed-dim")}
              style={{ height: `${Math.max(4, (m.n / max) * 80)}%` }}
            />
          </Link>
        ))}
      </div>
      <div className="mt-space-sm grid grid-cols-4 gap-space-md text-center text-mini text-ink-muted first-letter:uppercase">
        {mois.map((m) => (
          <span key={m.cle} className="first-letter:uppercase">
            {m.libelle}
          </span>
        ))}
      </div>
      <p className="mt-auto pt-space-md text-body-sm text-on-surface-variant">{message}</p>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Indicateurs de pilotage                                             */
/* ------------------------------------------------------------------ */

const STATUT: Record<IndicateurPilotage["statut"], { libelle: string; point: string; texte: string }> = {
  vert: { libelle: "Dans le seuil", point: "bg-success", texte: "text-success" },
  orange: { libelle: "Vigilance", point: "bg-warning", texte: "text-warning" },
  rouge: { libelle: "Hors seuil", point: "bg-danger", texte: "text-danger" },
  inconnu: { libelle: "Non mesuré", point: "bg-outline", texte: "text-ink-muted" },
};

/** Zones vert / vigilance / rouge et position de la valeur, selon le sens de l’indicateur. */
function zones(i: IndicateurPilotage) {
  const { nombre: v, seuilVert: g, seuilRouge: r } = i;
  if (g === null || r === null) return null;
  const haut = i.sens === "up" || g > r;
  const max = Math.max(haut ? g * 1.25 : r * 1.5, (v ?? 0) * 1.1, 1);
  const lo = Math.min(g, r);
  const hi = Math.max(g, r);
  const z = [
    { taille: lo, classe: haut ? "bg-danger-line" : "bg-secondary-fixed-dim" },
    { taille: hi - lo, classe: "bg-risk-modere" },
    { taille: max - hi, classe: haut ? "bg-secondary-fixed-dim" : "bg-danger-line" },
  ];
  return { z, pos: v === null ? null : Math.min(100, Math.max(0, (v / max) * 100)) };
}

export async function PilotageAccueil({ indicateurs }: { indicateurs: IndicateurPilotage[] }) {
  const t = await getT();
  return (
    <section className={CARTE}>
      <EnTeteCarte titre={t("Indicateurs de pilotage")} sousTitre={t("Valeur du jour face aux seuils vert, vigilance et rouge")} lien={{ href: "/risques/kri", libelle: t("Gérer") }} />
      {indicateurs.length === 0 ? (
        <p className="mt-space-lg rounded-xl bg-canvas p-space-lg text-body-sm text-ink-muted">{t("Aucun indicateur défini.")}</p>
      ) : (
        <ul className="mt-space-sm">
          {indicateurs.map((i) => {
            const s = STATUT[i.statut];
            const b = zones(i);
            return (
              <li key={i.cle} className="grid grid-cols-[minmax(0,1.3fr)_3.5rem_minmax(0,1.4fr)_6rem] items-center gap-space-md border-t border-surface-container py-2.5 text-compact max-md:grid-cols-[minmax(0,1fr)_3.5rem_6rem]">
                <span className="truncate font-medium" title={i.libelle}>
                  {i.libelle}
                </span>
                <span className="text-right font-bold tabular">{i.valeur}</span>
                <div className="relative flex h-4.5 items-center max-md:hidden" title={i.seuils}>
                  {b ? (
                    <>
                      <div className="flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full">
                        {b.z.map((z, k) => (
                          <div key={k} className={z.classe} style={{ flex: `${Math.max(z.taille, 0.0001)} 1 0` }} />
                        ))}
                      </div>
                      {b.pos !== null && <div className="absolute top-0 -ml-px h-4.5 w-0.75 rounded-sm bg-primary" style={{ left: `${b.pos}%` }} />}
                    </>
                  ) : (
                    <div className="h-1.5 w-full rounded-full bg-surface-container" />
                  )}
                </div>
                <span className={cn("inline-flex items-center justify-end gap-1.5 text-body-sm font-medium", s.texte)}>
                  <span className={cn("h-2 w-2 rounded-full", s.point)} />
                  {t(s.libelle)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Risques par catégorie et pack actif                                 */
/* ------------------------------------------------------------------ */

export async function CategoriesAccueil({ cockpit: c }: { cockpit: CockpitReel }) {
  const t = await getT();
  const cats = c.accueil.risques.categories;
  const max = Math.max(1, ...cats.map((k) => k.nombre));
  return (
    <section className={CARTE}>
      <EnTeteCarte titre={t("Risques par catégorie")} sousTitre={t("{n} risque(s) au registre", { n: c.accueil.risques.total })} lien={{ href: "/risques", libelle: t("Ouvrir") }} />
      {cats.length === 0 ? (
        <p className="mt-space-lg text-body-sm text-ink-muted">{t("Aucun risque au registre.")}</p>
      ) : (
        <ul className="mt-space-lg flex flex-col gap-2.5">
          {cats.map((k, i) => (
            <li key={k.libelle} className="grid grid-cols-[7.5rem_minmax(0,1fr)_1rem] items-center gap-space-md text-body-sm">
              <span className="truncate text-on-surface-variant" title={k.libelle}>
                {k.libelle}
              </span>
              <div className="h-2 rounded-full bg-surface-container">
                <div className={cn("h-2 rounded-full", i < 2 ? "bg-primary-container" : i < 3 ? "bg-forest-secondary" : "bg-secondary")} style={{ width: `${(k.nombre / max) * 100}%` }} />
              </div>
              <b className="text-right tabular">{k.nombre}</b>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export async function PackActifAccueil({ cockpit: c }: { cockpit: CockpitReel }) {
  const t = await getT();
  const actifs = c.packs.filter((p) => p.actif);
  return (
    <Link href="/packs" className={cn(CARTE, "flex items-center justify-between gap-space-md transition-colors hover:bg-canvas")}>
      <div className="min-w-0">
        <p className="text-body-sm font-medium text-ink-muted">{actifs.length > 1 ? t("{n} packs réglementaires actifs", { n: actifs.length }) : t("Pack réglementaire actif")}</p>
        <p className="mt-0.5 truncate text-compact font-semibold">{actifs[0]?.titre ?? t("Aucun pack activé")}</p>
      </div>
      <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-mini font-semibold", actifs.length ? "bg-success-tint text-success" : "bg-surface-container text-ink-muted")}>{actifs.length ? t("Activé") : t("À activer")}</span>
    </Link>
  );
}
