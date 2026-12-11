"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useLangue, useT } from "@/i18n/client";
import { LOCALES } from "@/i18n/langues";

/*
 * Accueil client : carte à onglets « Mon agenda » (mini-calendrier du mois et ligne de temps
 * des 4 prochaines lignes) et « À traiter » (ce qui attend une décision, une revue ou une correction).
 */

export type EvenementAgenda = {
  id: string;
  /** AAAA-MM-JJ. */
  dateIso: string;
  type: "action" | "test" | "preuve";
  titre: string;
  meta: string;
  href: string;
  priorite?: "critique" | "haute" | "moyenne" | "basse";
  avancement?: number;
};

export type PointATraiter = { n: number; libelle: string; module: string; qui: string; cta: string; href: string; ton: "danger" | "warning" };

const p2 = (n: number) => String(n).padStart(2, "0");
const iso = (a: number, m: number, j: number) => `${a}-${p2(m + 1)}-${p2(j)}`;
const PASTILLE: Record<NonNullable<EvenementAgenda["priorite"]>, string> = {
  critique: "bg-danger-tint text-danger",
  haute: "bg-warning-tint text-warning",
  moyenne: "bg-surface-container text-on-surface-variant",
  basse: "bg-surface-container text-on-surface-variant",
};
const LIBELLE_PRIORITE = { critique: "Critique", haute: "Haute", moyenne: "Moyenne", basse: "Basse" } as const;

/** Couleur du repère d’un événement : critique en rouge, action en vert, test ou preuve en ambre. */
function teinte(e: EvenementAgenda) {
  if (e.type !== "action") return { point: "bg-warning", halo: "ring-warning-tint" };
  return e.priorite === "critique" ? { point: "bg-danger", halo: "ring-danger-tint" } : { point: "bg-forest-secondary", halo: "ring-forest-tint" };
}

export function EspaceTravail({ evenements, points, aujourdhuiIso }: { evenements: EvenementAgenda[]; points: PointATraiter[]; aujourdhuiIso: string }) {
  const t = useT();
  const [onglet, setOnglet] = useState<"agenda" | "traiter">("agenda");
  const [annee0, mois0] = aujourdhuiIso.split("-").map(Number);
  const [vue, setVue] = useState({ a: annee0, m: mois0 - 1 });
  const totalPoints = points.reduce((s, p) => s + (p.n ? 1 : 0), 0);
  const aVenir = evenements.filter((e) => e.dateIso >= aujourdhuiIso);

  const onglets = [
    { cle: "agenda" as const, libelle: t("Mon agenda"), n: Math.min(4, aVenir.length), pastille: "bg-forest-tint text-primary-container" },
    { cle: "traiter" as const, libelle: t("À traiter"), n: totalPoints, pastille: "bg-danger-tint text-danger" },
  ];

  return (
    <section className="rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="mb-space-xl flex flex-wrap items-center justify-between gap-space-md">
        <div role="tablist" aria-label={t("Mon espace de travail")} className="flex gap-space-xs rounded-xl bg-surface-container-low p-space-xs">
          {onglets.map((o) => (
            <button
              key={o.cle}
              type="button"
              role="tab"
              aria-selected={onglet === o.cle}
              onClick={() => setOnglet(o.cle)}
              className={cn(
                "flex items-center gap-space-sm rounded-lg px-space-md py-1.5 text-compact font-semibold transition-colors",
                onglet === o.cle ? "bg-surface-container-lowest text-ink shadow-xs" : "text-ink-muted hover:text-ink",
              )}
            >
              {o.libelle}
              <span className={cn("rounded-full px-1.5 text-mini font-bold tabular", o.pastille)}>{o.n}</span>
            </button>
          ))}
        </div>
        {onglet === "agenda" ? (
          <NavigationMois vue={vue} setVue={setVue} />
        ) : (
          <span className="text-body-sm text-ink-muted">{t("Ce qui attend une décision, une revue ou une correction")}</span>
        )}
      </div>
      {onglet === "agenda" ? <Agenda evenements={evenements} vue={vue} aujourdhuiIso={aujourdhuiIso} /> : <ATraiter points={points} />}
    </section>
  );
}

type Vue = { a: number; m: number };

function NavigationMois({ vue, setVue }: { vue: Vue; setVue: (v: Vue) => void }) {
  const t = useT();
  const langue = useLangue();
  const libelle = new Date(vue.a, vue.m, 1).toLocaleDateString(LOCALES[langue], { month: "long", year: "numeric" });
  const decaler = (d: number) => {
    const m = vue.m + d;
    setVue({ a: vue.a + Math.floor(m / 12), m: ((m % 12) + 12) % 12 });
  };
  const bouton = "flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface-container-lowest text-on-surface-variant transition-colors hover:bg-surface-container-low";
  return (
    <div className="flex items-center gap-space-xs">
      <button type="button" aria-label={t("Mois précédent")} onClick={() => decaler(-1)} className={bouton}>
        <Icon name="chevron_left" size="sm" />
      </button>
      <span className="min-w-28 text-center text-compact font-semibold first-letter:uppercase">{libelle}</span>
      <button type="button" aria-label={t("Mois suivant")} onClick={() => decaler(1)} className={bouton}>
        <Icon name="chevron_right" size="sm" />
      </button>
    </div>
  );
}

function Agenda({ evenements, vue, aujourdhuiIso }: { evenements: EvenementAgenda[]; vue: Vue; aujourdhuiIso: string }) {
  const t = useT();
  const langue = useLangue();
  const locale = LOCALES[langue];
  const debutMois = iso(vue.a, vue.m, 1);
  const finMois = iso(vue.a, vue.m, new Date(vue.a, vue.m + 1, 0).getDate());
  const moisCourant = aujourdhuiIso >= debutMois && aujourdhuiIso <= finMois;

  // Mini-calendrier : semaines du lundi au dimanche.
  const premier = new Date(vue.a, vue.m, 1);
  const decalage = (premier.getDay() + 6) % 7;
  const nbJours = new Date(vue.a, vue.m + 1, 0).getDate();
  const cases = Math.ceil((decalage + nbJours) / 7) * 7;
  const parJour = new Map<string, EvenementAgenda[]>();
  for (const e of evenements) parJour.set(e.dateIso, [...(parJour.get(e.dateIso) ?? []), e]);
  const jours = Array.from({ length: cases }, (_, k) => {
    const d = new Date(vue.a, vue.m, k - decalage + 1);
    const cle = iso(d.getFullYear(), d.getMonth(), d.getDate());
    const du = parJour.get(cle) ?? [];
    const marque = du.find((e) => e.type === "action" && e.priorite === "critique") ?? du.find((e) => e.type === "action") ?? du[0];
    return { cle, n: d.getDate(), horsMois: d.getMonth() !== vue.m, auj: cle === aujourdhuiIso, marque };
  });
  const initiales = Array.from({ length: 7 }, (_, k) => new Date(2024, 0, 1 + k).toLocaleDateString(locale, { weekday: "narrow" }));

  // Ligne de temps : à partir d’aujourd’hui (mois courant) ou du 1er du mois affiché.
  const depart = moisCourant ? aujourdhuiIso : debutMois;
  const duMois = evenements.filter((e) => e.dateIso >= depart && e.dateIso <= finMois);
  const futurs = evenements.filter((e) => e.dateIso > aujourdhuiIso);
  const aujourdhui = evenements.filter((e) => e.dateIso === aujourdhuiIso);
  const max = moisCourant && !aujourdhui.length ? 3 : 4;
  const affiches = duMois.slice(0, max);
  const reste = duMois.length - affiches.length;
  const dateLongue = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" });
  const dans3 = iso(...((): [number, number, number] => {
    const d = new Date(`${aujourdhuiIso}T00:00:00`);
    d.setDate(d.getDate() + 3);
    return [d.getFullYear(), d.getMonth(), d.getDate()];
  })());

  return (
    <div className="grid grid-cols-1 gap-space-3xl lg:grid-cols-[19.5rem_minmax(0,1fr)]">
      <div className="flex flex-col gap-space-md">
        <div className="rounded-xl bg-canvas p-space-lg">
          <div className="mb-1.5 grid grid-cols-7 gap-space-xs text-center text-mini font-semibold text-outline uppercase">
            {initiales.map((j, k) => (
              <span key={k}>{j}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-space-xs">
            {jours.map((j) => (
              <div
                key={j.cle}
                title={j.marque && !j.horsMois ? j.marque.titre : undefined}
                className={cn("flex h-10 flex-col items-center justify-center gap-0.5 rounded-xl", j.auj && "bg-primary-container")}
              >
                <span className={cn("text-compact tabular", j.auj ? "font-bold text-on-primary" : j.horsMois ? "text-outline-variant" : "font-medium text-ink")}>{j.n}</span>
                <span className={cn("h-1.5 w-1.5 rounded-full", j.marque && !j.horsMois ? teinte(j.marque).point : "bg-transparent")} />
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-x-space-md gap-y-1.5 px-space-xs text-mini text-on-surface-variant">
          <Legende classe="bg-danger" libelle={t("Critique")} />
          <Legende classe="bg-forest-secondary" libelle={t("Action")} />
          <Legende classe="bg-warning" libelle={t("Test, preuve")} />
        </div>
      </div>

      <div className="flex min-w-0 flex-col">
        <ol className="flex flex-col">
          {moisCourant && !aujourdhui.length && (
            <Ligne
              jourNom={t("Auj.")}
              jour={String(Number(aujourdhuiIso.slice(8)))}
              point="bg-primary-container"
              halo="ring-primary-fixed"
              fond="bg-forest-tint"
              titre={t("Rien d’échéant aujourd’hui")}
              meta={futurs[0] ? t("Prochaine échéance : {date}", { date: dateLongue(futurs[0].dateIso) }) : t("Aucune échéance à venir")}
              pastille={<span className="rounded-full bg-primary-container px-2 py-0.5 text-mini font-semibold text-on-primary">{t("Aujourd’hui")}</span>}
            />
          )}
          {affiches.map((e) => {
            const d = new Date(`${e.dateIso}T00:00:00`);
            const c = teinte(e);
            return (
              <Ligne
                key={e.id}
                href={e.href}
                jourNom={e.dateIso === aujourdhuiIso ? t("Auj.") : d.toLocaleDateString(locale, { weekday: "short" })}
                jour={String(d.getDate())}
                proche={e.dateIso <= dans3}
                point={c.point}
                halo={c.halo}
                fond="bg-canvas"
                titre={e.titre}
                meta={e.meta}
                pastille={
                  e.priorite ? (
                    <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-mini font-semibold", PASTILLE[e.priorite])}>{t(LIBELLE_PRIORITE[e.priorite])}</span>
                  ) : (
                    <span className="shrink-0 rounded-full bg-warning-tint px-2 py-0.5 text-mini font-semibold text-warning">{e.type === "test" ? t("Contrôle interne") : t("Preuve")}</span>
                  )
                }
                avancement={e.avancement}
              />
            );
          })}
        </ol>
        {!affiches.length && !moisCourant && <p className="rounded-xl bg-canvas p-space-lg text-body-sm text-ink-muted">{t("Aucune échéance ce mois-ci.")}</p>}
        <Link href="/actions" className="mt-space-xs ml-[5.375rem] text-body-sm font-semibold text-forest-secondary hover:text-primary">
          {reste > 0 ? t("Voir tout l’agenda · {n} autre(s) échéance(s) ce mois-ci", { n: reste }) : t("Voir tout l’agenda")} →
        </Link>
      </div>
    </div>
  );
}

function Legende({ classe, libelle }: { classe: string; libelle: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn("h-2 w-2 rounded-full", classe)} />
      {libelle}
    </span>
  );
}

function Ligne(p: {
  href?: string;
  jourNom: string;
  jour: string;
  proche?: boolean;
  point: string;
  halo: string;
  fond: string;
  titre: string;
  meta: string;
  pastille: ReactNode;
  avancement?: number;
}) {
  const contenu = (
    <>
      <div className="flex items-center justify-between gap-space-sm">
        <span className="truncate text-compact font-semibold text-ink">{p.titre}</span>
        {p.pastille}
      </div>
      <div className="mt-1 flex items-center gap-space-sm text-mini text-ink-muted">
        <span className="truncate">{p.meta}</span>
        {p.avancement !== undefined && (
          <span className="ml-auto flex shrink-0 items-center gap-1.5">
            <span className="block h-1.5 w-20 overflow-hidden rounded-full bg-line sm:w-30">
              <span className="block h-1.5 bg-forest-secondary" style={{ width: `${Math.max(0, Math.min(100, p.avancement))}%` }} />
            </span>
            <b className="text-on-surface-variant tabular">{p.avancement} %</b>
          </span>
        )}
      </div>
    </>
  );
  const bloc = cn("mb-space-sm block min-w-0 rounded-xl px-space-md py-space-sm", p.fond);
  return (
    <li className="grid min-h-14 grid-cols-[3rem_0.875rem_minmax(0,1fr)] gap-space-md">
      <div className={cn("pt-1 text-right leading-tight", p.proche ? "text-danger" : "text-primary-container")}>
        <div className="text-tiny font-semibold uppercase">{p.jourNom}</div>
        <div className="text-medium font-bold tabular">{p.jour}</div>
      </div>
      <div className="flex flex-col items-center">
        <span className={cn("mt-2.5 h-2.5 w-2.5 rounded-full ring-3", p.point, p.halo)} />
        <span className="mt-1 w-0.5 flex-1 bg-line" />
      </div>
      {p.href ? (
        <Link href={p.href} className={cn(bloc, "transition-colors hover:bg-forest-tint")}>
          {contenu}
        </Link>
      ) : (
        <div className={bloc}>{contenu}</div>
      )}
    </li>
  );
}

function ATraiter({ points }: { points: PointATraiter[] }) {
  const t = useT();
  const visibles = points.filter((p) => p.n > 0);
  if (!visibles.length)
    return (
      <div className="flex flex-col items-center gap-space-sm rounded-xl bg-canvas p-space-2xl text-center">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-success-tint text-success">
          <Icon name="task_alt" size="lg" />
        </span>
        <p className="text-body-md font-semibold text-ink">{t("Rien en attente")}</p>
        <p className="text-body-sm text-ink-muted">{t("Aucune décision, revue ou correction ne vous attend.")}</p>
      </div>
    );
  return (
    <ul className="grid grid-cols-1 gap-space-md sm:grid-cols-2 xl:grid-cols-4">
      {visibles.map((p) => (
        <li key={p.libelle}>
          <Link href={p.href} className="group flex h-full flex-col gap-space-md rounded-xl border border-line p-space-lg transition-colors hover:border-outline-variant hover:bg-canvas">
            <div className="flex items-center justify-between gap-space-sm">
              <span className={cn("flex h-10 min-w-10 items-center justify-center rounded-xl text-headline-sm font-bold tabular", p.ton === "danger" ? "bg-danger-tint text-danger" : "bg-warning-tint text-warning")}>{p.n}</span>
              <span className="text-right text-mini font-semibold text-ink-muted">{p.qui}</span>
            </div>
            <div>
              <p className="text-regular font-semibold text-ink">{p.libelle}</p>
              <p className="mt-0.5 text-body-sm text-ink-muted">{p.module}</p>
            </div>
            <span className="mt-auto text-body-sm font-semibold text-forest-secondary group-hover:text-primary">{p.cta} →</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
