"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";
import { EmptyState, Icon } from "@/components/ui";
import type { ObligationReelle, PackReel, PacksReels } from "@/lib/api/packs-reels";
import { cn } from "@/lib/cn";
import { useT } from "@/i18n/client";
import { Activer, CRITICITE, Desactiver, FREQUENCE, Relier } from "./packs-api";
import { SuiviObligation } from "./suivi-obligation";

/*
 * Packs réglementaires (mode API), refonte : alerte de couverture, mes packs actifs, autres packs publiés,
 * puis obligations applicables en liste + détail.
 * Une obligation est « couverte » dès qu’un risque, une action ou une preuve y est relié.
 */

const CARTE = "min-w-0 rounded-xl bg-surface-container-lowest shadow-xs";
const couverte = (o: ObligationReelle) => o.liens.length > 0;
const estCritique = (o: ObligationReelle) => o.criticite === "critical";

const POINT: Record<string, string> = { critical: "bg-danger", high: "bg-risk-eleve", medium: "bg-warning", low: "bg-outline-variant" };
const PASTILLE: Record<string, string> = {
  critical: "bg-danger-tint text-danger",
  high: "bg-risk-eleve/30 text-risk-eleve-fg",
  medium: "bg-warning-tint text-warning",
  low: "bg-surface-container text-on-surface-variant",
};

function Pastille({ className, children }: { className: string; children: ReactNode }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-mini font-semibold", className)}>{children}</span>;
}

/* ------------------------------------------------------------------ */
/* Alerte de couverture                                                */
/* ------------------------------------------------------------------ */

function AlerteCouverture({ obligations, onVoir }: { obligations: ObligationReelle[]; onVoir: () => void }) {
  const t = useT();
  if (!obligations.length) return null;
  const aCouvrir = obligations.filter((o) => !couverte(o));
  const critiques = aCouvrir.filter(estCritique);
  const politiques = aCouvrir.filter((o) => o.politiqueAttendue);
  if (!aCouvrir.length)
    return (
      <section className="flex items-center gap-space-md rounded-xl border border-success-line bg-success-tint px-space-xl py-space-md">
        <Icon name="verified" className="text-success" filled />
        <p className="text-compact font-semibold text-success">{t("Toutes les obligations applicables sont reliées à au moins un risque, une action ou une preuve.")}</p>
      </section>
    );
  const titre = aCouvrir.length === obligations.length ? t("Aucune obligation n’est encore couverte") : t("{n} obligation(s) sur {total} à couvrir", { n: aCouvrir.length, total: obligations.length });
  const details = [
    critiques.length && (critiques.length === 1 ? t("1 critique") : t("{n} critiques", { n: critiques.length })) + (critiques.length === 1 ? ` (${critiques[0].reference || critiques[0].titre})` : ""),
    politiques.length && (politiques.length === 1 ? t("1 politique écrite attendue") : t("{n} politiques écrites attendues", { n: politiques.length })),
  ].filter(Boolean);
  const grave = critiques.length > 0;
  return (
    <section className={cn("flex flex-wrap items-center gap-space-md rounded-xl border px-space-xl py-space-md", grave ? "border-danger-line bg-danger-tint" : "border-warning-line bg-warning-tint")}>
      <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", grave ? "bg-danger/10 text-danger" : "bg-warning/10 text-warning")}>
        <Icon name="priority_high" filled />
      </span>
      <div className="min-w-0 flex-1">
        <p className={cn("text-regular font-semibold", grave ? "text-danger" : "text-warning")}>{titre}</p>
        <p className="mt-0.5 text-body-sm text-on-surface-variant">
          {details.length ? `${t("Dont")} ${details.join(t(" et "))}. ` : ""}
          {t("Reliez-y un risque, une action ou une preuve.")}
        </p>
      </div>
      <button type="button" onClick={onVoir} className={cn("h-9 shrink-0 rounded-lg px-space-md text-compact font-semibold text-on-error transition-opacity hover:opacity-90", grave ? "bg-danger" : "bg-warning")}>
        {t("Voir les obligations à couvrir")}
      </button>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Mes packs et autres packs                                           */
/* ------------------------------------------------------------------ */

function Anneau({ n, total }: { n: number; total: number }) {
  const t = useT();
  const r = 48;
  const circ = 2 * Math.PI * r;
  const part = total ? n / total : 0;
  return (
    <svg role="img" aria-label={t("{n} obligation(s) couverte(s) sur {total}", { n, total })} width="120" height="120" viewBox="0 0 120 120" className="shrink-0">
      <circle cx="60" cy="60" r={r} fill="none" strokeWidth="12" className="stroke-surface-container" />
      {n > 0 && <circle cx="60" cy="60" r={r} fill="none" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${circ * part} ${circ}`} transform="rotate(-90 60 60)" className="stroke-forest-secondary" />}
      <text x="60" y="58" textAnchor="middle" className="fill-primary text-headline-md font-bold">
        {n}/{total}
      </text>
      <text x="60" y="76" textAnchor="middle" className="fill-ink-muted text-mini">
        {t("couvertes")}
      </text>
    </svg>
  );
}

function CartePackActif({ pack: p, obligations }: { pack: PackReel; obligations: ObligationReelle[] }) {
  const t = useT();
  const siennes = obligations.filter((o) => o.pack === p.cle);
  const parCrit = (["critical", "high", "medium", "low"] as const).map((c) => ({ c, n: siennes.filter((o) => o.criticite === c).length })).filter((x) => x.n);
  const source = siennes.find((o) => o.source)?.source;
  const prochaine = p.aVenir[0];
  return (
    <article className={cn(CARTE, "grid grid-cols-1 items-center gap-space-xl p-space-xl md:grid-cols-[minmax(0,1fr)_auto]")}>
      <div className="flex min-w-0 flex-col gap-space-md">
        <div className="flex flex-wrap items-center gap-1.5">
          <Pastille className="bg-forest-tint font-mono text-primary-container">{p.cle}</Pastille>
          {p.juridiction && <Pastille className="bg-surface-container text-on-surface-variant">{p.juridiction}</Pastille>}
          {p.maturite === "beta" && <Pastille className="bg-warning-tint text-warning">{t("Bêta")}</Pastille>}
          <Pastille className="ml-auto bg-success-tint text-success">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            {t("Activé")}
          </Pastille>
        </div>
        <div>
          <h2 className="text-headline-sm text-primary">{t(p.titre)}</h2>
          <p className="mt-0.5 text-body-sm text-ink-muted">{[p.perimetre, source?.titre].filter(Boolean).join(" · ")}</p>
        </div>
        <dl className="grid grid-cols-1 gap-space-md rounded-lg bg-canvas px-space-lg py-space-md sm:grid-cols-3">
          <div>
            <dt className="text-mini font-semibold tracking-wide text-outline uppercase">{t("Version")}</dt>
            <dd className="mt-0.5 text-compact font-semibold tabular">{t("v{v} en vigueur", { v: p.versionApplicable })}</dd>
          </div>
          <div>
            <dt className="text-mini font-semibold tracking-wide text-outline uppercase">{t("Prochaine version")}</dt>
            <dd className={cn("mt-0.5 text-compact font-semibold tabular", !prochaine && "text-ink-muted")}>
              {prochaine ? `v${prochaine.version}${prochaine.date ? ` · ${prochaine.date}` : ""}` : t("Aucune annoncée")}
            </dd>
          </div>
          <div>
            <dt className="text-mini font-semibold tracking-wide text-outline uppercase">{t("Activé pour")}</dt>
            <dd className="mt-0.5 truncate text-compact font-semibold" title={p.actifPour.map((e) => e.libelle).join(", ")}>
              {p.actifPour.map((e) => e.libelle.replace(/\s*\(.*\)$/, "")).join(", ")}
            </dd>
          </div>
        </dl>
        <div className="flex flex-wrap gap-space-sm">
          {p.activables.length > 0 && <Activer pack={p} />}
          <Desactiver pack={p} />
        </div>
      </div>
      <div className="flex flex-col items-center gap-space-sm md:border-l md:border-surface-container md:pl-space-xl">
        <Anneau n={siennes.filter(couverte).length} total={siennes.length} />
        <ul className="flex w-38 flex-col gap-1 text-body-sm">
          {parCrit.map((x) => (
            <li key={x.c} className="flex items-center justify-between gap-space-sm">
              <span className="flex items-center gap-1.5">
                <span className={cn("h-2 w-2 rounded-full", POINT[x.c])} />
                {t(CRITICITE[x.c].libelle)}
              </span>
              <b className="tabular">{x.n}</b>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

const ICONES_PACK = ["account_balance", "corporate_fare", "lock_person", "gavel", "public"];
const FONDS_PACK = ["bg-forest-tint text-primary-container", "bg-info-tint text-info", "bg-warning-tint text-warning"];

function AutresPacks({ packs }: { packs: PackReel[] }) {
  const t = useT();
  const [tous, setTous] = useState(false);
  const visibles = tous ? packs : packs.slice(0, 2);
  return (
    <aside id="autres-packs" className={cn(CARTE, "scroll-mt-20 flex flex-col gap-space-sm px-space-lg py-space-md")}>
      <div>
        <h2 className="text-medium font-semibold text-ink">{t("Autres packs")}</h2>
        <p className="text-body-sm text-ink-muted">{packs.length ? t("{n} publié(s) pour vos juridictions", { n: packs.length }) : t("Publiés pour vos juridictions")}</p>
      </div>
      {visibles.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-1.5 rounded-lg bg-canvas p-space-lg text-center">
          <Icon name="inventory_2" size="xl" className="text-outline" />
          <p className="text-compact font-semibold">{t("Vous utilisez tout le catalogue")}</p>
          <p className="text-body-sm text-ink-muted">{t("Les prochains packs publiés pour vos juridictions apparaîtront ici.")}</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {visibles.map((p, i) => (
            <li key={p.cle} className="flex items-center gap-space-sm rounded-lg border border-surface-container px-2.5 py-space-sm">
              <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", FONDS_PACK[i % FONDS_PACK.length])}>
                <Icon name={ICONES_PACK[i % ICONES_PACK.length]} size="md" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-compact leading-tight font-semibold">{t(p.titre)}</p>
                <p className="mt-0.5 text-mini text-ink-muted tabular">{[p.juridiction, `v${p.versionApplicable}`, p.maturite === "beta" ? t("Bêta") : ""].filter(Boolean).join(" · ")}</p>
              </div>
              {p.activables.length > 0 ? <Activer pack={p} /> : <span className="text-mini text-outline">{t("Hors périmètre")}</span>}
            </li>
          ))}
        </ul>
      )}
      {packs.length > 2 && (
        <button type="button" onClick={() => setTous(!tous)} className="mt-auto self-start text-body-sm font-semibold text-forest-secondary hover:text-primary">
          {tous ? t("Réduire") : `${t("Voir tout le catalogue ({n})", { n: packs.length })} →`}
        </button>
      )}
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* Obligations : liste + détail                                        */
/* ------------------------------------------------------------------ */

type Filtre = "toutes" | "couvrir" | "critiques" | "politique";
const FILTRES: { cle: Filtre; libelle: string; garde: (o: ObligationReelle) => boolean }[] = [
  { cle: "toutes", libelle: "Toutes", garde: () => true },
  { cle: "couvrir", libelle: "À couvrir", garde: (o) => !couverte(o) },
  { cle: "critiques", libelle: "Critiques", garde: estCritique },
  { cle: "politique", libelle: "Politique attendue", garde: (o) => o.politiqueAttendue },
];
const idObligation = (o: ObligationReelle) => `${o.cle}-${o.entityId}`;

function Obligations({ donnees, filtre, setFiltre }: { donnees: PacksReels; filtre: Filtre; setFiltre: (f: Filtre) => void }) {
  const t = useT();
  const [recherche, setRecherche] = useState("");
  const [choisie, setChoisie] = useState("");
  const q = recherche.trim().toLowerCase();
  const garde = FILTRES.find((f) => f.cle === filtre)!.garde;
  const visibles = donnees.obligations.filter((o) => garde(o) && (!q || [o.reference, o.titre, o.description, o.cle].some((x) => x.toLowerCase().includes(q))));
  const sel = visibles.find((o) => idObligation(o) === choisie) ?? visibles[0];

  return (
    <section id="obligations" className={cn(CARTE, "scroll-mt-20 overflow-hidden")}>
      <div className="flex flex-wrap items-center justify-between gap-space-md border-b border-surface-container px-space-xl py-space-lg">
        <div>
          <h2 className="text-medium font-semibold text-ink">{t("Obligations applicables")}</h2>
          <p className="text-body-sm text-ink-muted">{t("Version en vigueur de chaque pack activé, au {date}", { date: donnees.date })}</p>
        </div>
        <label className="flex h-9 w-full items-center gap-space-sm rounded-lg border border-line bg-canvas px-space-md text-compact sm:w-72">
          <Icon name="search" size="md" className="text-outline" />
          <input type="search" value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder={t("Rechercher une obligation…")} aria-label={t("Rechercher une obligation")} className="w-full bg-transparent outline-none" />
        </label>
      </div>
      <div role="group" aria-label={t("Filtrer les obligations")} className="flex flex-wrap gap-space-sm border-b border-surface-container px-space-xl py-space-md">
        {FILTRES.map((f) => {
          const actif = f.cle === filtre;
          return (
            <button
              key={f.cle}
              type="button"
              aria-pressed={actif}
              onClick={() => setFiltre(f.cle)}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-full border px-space-md text-body-sm font-semibold transition-colors",
                actif ? "border-primary-container bg-primary-container text-on-primary" : "border-line bg-surface-container-lowest text-on-surface-variant hover:bg-canvas",
              )}
            >
              {t(f.libelle)}
              <span className="text-mini tabular opacity-80">{donnees.obligations.filter(f.garde).length}</span>
            </button>
          );
        })}
      </div>

      {donnees.obligations.length === 0 ? (
        <div className="p-space-xl">
          <EmptyState icon="rule_folder" title={t("Aucune obligation applicable")} description={t("Activez un pack pour une de vos entités : ses obligations apparaîtront ici.")} />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[26rem_minmax(0,1fr)] lg:min-h-110">
          <ul className="flex flex-col gap-1 border-surface-container p-space-sm lg:border-r">
            {visibles.length === 0 && <li className="p-space-lg text-body-sm text-ink-muted">{t("Aucune obligation ne correspond.")}</li>}
            {visibles.map((o) => {
              const actif = sel && idObligation(o) === idObligation(sel);
              const crit = CRITICITE[o.criticite];
              return (
                <li key={idObligation(o)}>
                  <button
                    type="button"
                    aria-pressed={actif}
                    onClick={() => setChoisie(idObligation(o))}
                    className={cn("grid w-full grid-cols-[0.625rem_minmax(0,1fr)_auto] items-start gap-space-md rounded-lg border px-space-md py-space-md text-left transition-colors", actif ? "border-secondary-fixed-dim bg-forest-tint/60" : "border-transparent hover:bg-canvas")}
                  >
                    <span className={cn("mt-1.5 h-2 w-2 rounded-full", POINT[o.criticite] ?? "bg-outline-variant")} />
                    <span className="min-w-0">
                      {o.reference && o.reference !== o.titre && <span className="block font-mono text-mini font-semibold text-forest-secondary">{o.reference}</span>}
                      <span className="mt-0.5 block text-compact font-semibold text-ink">{o.titre || o.cle}</span>
                      <span className="mt-1 block text-mini text-ink-muted">
                        {[crit && t(crit.libelle), o.frequence && t(FREQUENCE[o.frequence] ?? o.frequence), o.preuvesAttendues.length && t("{n} preuve(s) attendue(s)", { n: o.preuvesAttendues.length })].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                    {couverte(o) ? (
                      <Pastille className="bg-success-tint text-success">{t("{n} lien(s)", { n: o.liens.length })}</Pastille>
                    ) : (
                      <Pastille className="bg-danger-tint text-danger">{t("À couvrir")}</Pastille>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          {sel ? <DetailObligation key={idObligation(sel)} o={sel} donnees={donnees} /> : <div className="hidden lg:block" />}
        </div>
      )}
    </section>
  );
}

function Fiche({ libelle, children }: { libelle: string; children: ReactNode }) {
  return (
    <div className="min-w-0 rounded-lg bg-canvas px-space-md py-space-sm">
      <p className="text-mini font-semibold tracking-wide text-outline uppercase">{libelle}</p>
      <p className="mt-1 truncate text-compact font-semibold">{children}</p>
    </div>
  );
}

function DetailObligation({ o, donnees }: { o: ObligationReelle; donnees: PacksReels }) {
  const t = useT();
  const crit = CRITICITE[o.criticite];
  const entites = o.entites.length ? o.entites : donnees.entites;
  return (
    <div className="flex min-w-0 flex-col gap-space-lg border-t border-surface-container p-space-xl lg:border-t-0">
      <div className="flex flex-wrap items-start justify-between gap-space-md">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-1.5">
            {crit && <Pastille className={PASTILLE[o.criticite]}>{t(crit.libelle)}</Pastille>}
            {o.frequence && <Pastille className="bg-surface-container text-on-surface-variant">{t(FREQUENCE[o.frequence] ?? o.frequence)}</Pastille>}
            {o.politiqueAttendue && (
              <Pastille className="bg-warning-tint text-warning">
                <Icon name="description" size="xs" />
                {t("Politique écrite attendue")}
              </Pastille>
            )}
          </div>
          <h3 className="mt-space-sm text-headline-sm text-primary">
            {o.reference && o.reference !== o.titre && <span className="mr-2 font-mono text-medium text-forest-secondary">{o.reference}</span>}
            {o.titre || o.cle}
          </h3>
          {o.description && <p className="mt-1.5 max-w-2xl text-regular leading-relaxed text-on-surface-variant">{t(o.description)}</p>}
        </div>
        <Relier o={o} donnees={donnees} />
      </div>

      <div className="grid grid-cols-1 gap-space-md sm:grid-cols-3">
        <Fiche libelle={t("Porteur")}>{o.acteur || "—"}</Fiche>
        <Fiche libelle={t("Entité")}>{o.entites.map((e) => e.libelle.replace(/\s*\(.*\)$/, "")).join(", ") || o.entite || "—"}</Fiche>
        <Fiche libelle={t("Pack")}>
          <span className="tabular">{[o.pack, o.version && `v${o.version}`].filter(Boolean).join(" · ")}</span>
        </Fiche>
      </div>

      <div className="grid grid-cols-1 gap-space-lg md:grid-cols-2">
        <div>
          <p className="mb-space-sm text-mini font-semibold tracking-wide text-outline uppercase">{t("Preuves attendues")}</p>
          {o.preuvesAttendues.length ? (
            <ul className="flex flex-col gap-1.5">
              {o.preuvesAttendues.map((p) => (
                <li key={p} className="flex items-center gap-space-sm rounded-lg border border-dashed border-line px-space-md py-space-sm text-compact">
                  <Icon name="radio_button_unchecked" size="md" className="text-outline-variant" />
                  <span className="min-w-0 flex-1 first-letter:uppercase">{t(p)}</span>
                  <Link href="/preuves" className="shrink-0 text-body-sm font-semibold text-forest-secondary hover:text-primary">
                    {t("Déposer")}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-body-sm text-ink-muted">{t("Aucune preuve attendue précisée.")}</p>
          )}
        </div>
        <div className="flex flex-col gap-space-lg">
          {o.controlesTypes.length > 0 && (
            <div>
              <p className="mb-space-sm text-mini font-semibold tracking-wide text-outline uppercase">{t("Contrôle type")}</p>
              <ul className="flex flex-col gap-1.5">
                {o.controlesTypes.map((c) => (
                  <li key={c} className="flex items-center gap-space-sm rounded-lg bg-canvas px-space-md py-space-sm text-compact">
                    <Icon name="fact_check" size="md" className="text-ink-muted" />
                    {t(c)}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <p className="mb-space-sm text-mini font-semibold tracking-wide text-outline uppercase">{t("Reliée à")}</p>
            {o.liens.length ? (
              <div className="flex flex-wrap gap-1.5">
                {o.liens.map((l) => (
                  <span key={`${l.type}:${l.id}`} className="rounded-lg bg-forest-tint px-2 py-1 text-body-sm text-primary-container">
                    {t(l.libelle)}
                  </span>
                ))}
              </div>
            ) : (
              <p className="flex items-center gap-space-sm rounded-lg bg-danger-tint px-space-md py-space-sm text-body-sm text-danger">
                <Icon name="link_off" size="md" />
                {t("Aucun risque, action ou preuve pour l’instant.")}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-auto flex flex-col gap-space-sm border-t border-surface-container pt-space-md">
        {o.source && (
          <p className="flex items-center gap-1.5 text-body-sm text-ink-muted">
            <Icon name="gavel" size="sm" />
            {t("Source :")}{" "}
            {o.source.url ? (
              <a href={o.source.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                {t(o.source.titre)}
              </a>
            ) : (
              t(o.source.titre)
            )}
            {o.source.reference && ` (${o.source.reference})`}
          </p>
        )}
        <SuiviObligation cle={o.cle} entites={entites} entiteParDefaut={o.entityId || donnees.entites[0]?.id || ""} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function VuePacks({ donnees }: { donnees: PacksReels }) {
  const t = useT();
  const [filtre, setFiltre] = useState<Filtre>("toutes");
  const actifs = donnees.packs.filter((p) => p.actifPour.length);
  const autres = donnees.packs.filter((p) => !p.actifPour.length);
  const voirACouvrir = () => {
    setFiltre("couvrir");
    document.getElementById("obligations")?.scrollIntoView({ behavior: "smooth" });
  };
  return (
    <>
      <AlerteCouverture obligations={donnees.obligations} onVoir={voirACouvrir} />
      <div className="grid grid-cols-1 gap-space-lg xl:grid-cols-[minmax(0,1fr)_22.5rem]">
        <div className="flex min-w-0 flex-col gap-space-lg">
          {actifs.length ? (
            actifs.map((p) => <CartePackActif key={p.cle} pack={p} obligations={donnees.obligations} />)
          ) : (
            <div className={cn(CARTE, "p-space-xl")}>
              <EmptyState icon="library_books" title={t("Aucun pack activé")} description={t("Activez un pack publié pour vos entités : ses obligations s’appliqueront et vous pourrez y relier vos risques, actions et preuves.")} />
            </div>
          )}
        </div>
        <AutresPacks packs={autres} />
      </div>
      <Obligations donnees={donnees} filtre={filtre} setFiltre={setFiltre} />
    </>
  );
}
