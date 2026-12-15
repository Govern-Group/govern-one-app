"use client";

import { useState } from "react";
import { Icon } from "@/components/ui";
import { Action, Encadre } from "@/features/commun/elements-suivi";
import { PucesFiltre } from "@/features/gouvernance/elements-api";
import { cn } from "@/lib/cn";
import type { CarteDueDiligence, ContratSla, OngletsTiers, TonTiers } from "@/types/tiers";
import { Anneau, Initiales, Jauge, PastillePoint, TEINTES, TitreSection, Tuile, initialesDe, teinteDe, type Teinte } from "./elements-tiers";
import { useLangue, useT } from "@/i18n/client";

const CARTE = "rounded-2xl border border-line bg-surface-container-lowest";

/** Couleur du point de chaque colonne de due diligence, dans l’ordre du circuit. */
const POINT_COLONNE: Teinte[] = ["info", "warning", "danger", "success"];

/* ------------------------------------------------------------- Due diligences */

type FiltreDd = "toutes" | "initiales" | "annuelles" | "psee" | "bloquees";
const GARDES_DD: Record<FiltreDd, (c: CarteDueDiligence) => boolean> = {
  toutes: () => true,
  initiales: (c) => c.type.startsWith("Initiale"),
  annuelles: (c) => c.type.startsWith("Annuelle"),
  psee: (c) => c.type.includes("PSEE"),
  bloquees: (c) => c.ton === "danger-soft",
};

export function DueDiligences({ donnees }: { donnees: OngletsTiers }) {
  const t = useT();
  const [filtre, setFiltre] = useState<FiltreDd>("toutes");
  const toutes = donnees.colonnes.flatMap((c) => c.cartes);
  const compte = (f: FiltreDd) => toutes.filter(GARDES_DD[f]).length;
  const moyenne = Math.round(toutes.reduce((s, c) => s + c.avancement, 0) / Math.max(1, toutes.length));
  const enCours = toutes.filter((c) => c.avancement < 100).length;
  return (
    <div className="flex flex-col gap-space-md">
      <div className="flex flex-wrap items-center gap-space-sm">
        <PucesFiltre
          label={t("Filtrer les due diligences")}
          actif={filtre}
          choisir={setFiltre}
          options={[
            { id: "toutes", libelle: "Toutes", n: compte("toutes") },
            { id: "initiales", libelle: "Initiales", n: compte("initiales") },
            { id: "annuelles", libelle: "Annuelles", n: compte("annuelles") },
            { id: "psee", libelle: "PSEE", n: compte("psee") },
            { id: "bloquees", libelle: "Bloquées", n: compte("bloquees") },
          ]}
        />
        <span className="flex-1" />
        <span className="flex gap-space-md text-caption text-on-surface-variant">
          <span>
            {t("En cours")} <b className="text-on-surface tabular">{enCours}</b>
          </span>
          <span>
            {t("Avancement moyen")} <b className="text-on-surface tabular">{moyenne} %</b>
          </span>
        </span>
        <Action variante="principal" icone="add" toast="Due diligence ouverte" detail="La collecte des pièces démarre ; le tiers reçoit la liste des documents attendus.">
          Ouvrir une due diligence
        </Action>
      </div>
      <div className="grid items-start gap-space-md md:grid-cols-2 xl:grid-cols-4">
        {donnees.colonnes.map((c, k) => {
          const cartes = c.cartes.filter(GARDES_DD[filtre]);
          return (
            <section key={c.titre} aria-label={t(c.titre)} className="flex min-h-80 flex-col gap-space-sm rounded-2xl bg-surface-container p-space-sm">
              <h2 className="flex items-center gap-2 px-1 pt-0.5 text-label-md font-bold text-on-surface">
                <span className={cn("h-2 w-2 rounded-full", TEINTES[POINT_COLONNE[k] ?? "muted"].plein)} />
                {t(c.titre)}
                <span className="rounded-full bg-surface-container-lowest px-1.5 text-mini font-semibold text-on-surface-variant tabular">{cartes.length}</span>
              </h2>
              {cartes.map((d) => (
                <CarteDd key={d.ref} d={d} />
              ))}
              {cartes.length === 0 && <p className="px-1 py-space-md text-center text-caption text-outline">{t("Aucun dossier")}</p>}
            </section>
          );
        })}
      </div>
      <Encadre icone="info" ton="info">
        {t("Un prestataire essentiel (PSEE) ne passe en décision qu’après l’avis du Comité des risques ; une réserve LCB-FT bloque l’agrément jusqu’à sa levée.")}
      </Encadre>
    </div>
  );
}

function CarteDd({ d }: { d: CarteDueDiligence }) {
  const t = useT();
  const teinte = teinteDe(d.ton);
  // « qui » est une personne (« F. Diagne ») ou une étape datée (« Séance du 10/04 »).
  const personne = /^[A-Z]\. /.test(d.qui);
  return (
    <article className={cn(CARTE, "flex flex-col gap-space-sm p-space-sm")}>
      <span className="flex items-center gap-2">
        <span className="font-mono text-mini text-outline tabular">{d.ref}</span>
        <span className="flex-1" />
        <span className={cn("rounded-full px-2 py-0.5 text-mini font-semibold", TEINTES[teinte].fond, TEINTES[teinte].texte)}>{t(d.badge)}</span>
      </span>
      <span className="flex items-center gap-2">
        <Initiales texte={initialesDe(d.tiers)} teinte="forest" taille="sm" />
        <span className="min-w-0">
          <span className="block truncate text-body-sm font-semibold text-on-surface">{d.tiers}</span>
          <span className="block text-mini text-on-surface-variant">{t(d.type)}</span>
        </span>
      </span>
      <span>
        <span className="mb-1 flex justify-between text-mini text-on-surface-variant">
          {t("Avancement")}
          <span className="tabular">{d.avancement} %</span>
        </span>
        <Jauge pct={d.avancement} teinte={teinte === "muted" ? "forest" : teinte} />
      </span>
      <span className="flex items-center gap-1.5 border-t border-outline-variant/30 pt-space-xs text-mini text-on-surface-variant">
        {personne ? <Initiales texte={initialesDe(d.qui)} teinte="muted" taille="xs" /> : <Icon name="event" size="xs" />}
        <span className="truncate">{t(d.qui)}</span>
      </span>
    </article>
  );
}

/* ------------------------------------------------------------- Questionnaires */

const ACTION_Q: Record<string, { libelle: string; principal?: boolean; icone?: string; toast: string; detail: string }> = {
  "À analyser": { libelle: "Analyser", principal: true, toast: "Analyse ouverte", detail: "Les réponses s’ouvrent avec la grille de cotation du modèle." },
  "Sans réponse": { libelle: "Relancer", icone: "send", toast: "Relance envoyée", detail: "Le tiers reçoit un rappel avec son lien sécurisé." },
};

export function Questionnaires({ donnees }: { donnees: OngletsTiers }) {
  const t = useT();
  const [filtre, setFiltre] = useState("tous");
  const [recherche, setRecherche] = useState("");
  const q = recherche.trim().toLowerCase();
  const tous = donnees.questionnaires;
  const liste = tous.filter((x) => (filtre === "tous" || x.statut === filtre) && (!q || [x.tiers, x.modele].some((v) => v.toLowerCase().includes(q))));
  const complets = tous.filter((x) => x.repondues === x.total).length;
  const statuts = [...new Set(tous.map((x) => x.statut))];
  const repartition = statuts.map((s) => ({ statut: s, n: tous.filter((x) => x.statut === s).length, teinte: teinteDe(tous.find((x) => x.statut === s)!.ton) }));

  return (
    <div className="grid grid-cols-1 items-start gap-space-md xl:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="flex min-w-0 flex-col gap-space-sm">
        <div className="flex flex-wrap items-center gap-space-sm">
          <PucesFiltre
            label={t("Filtrer les questionnaires")}
            actif={filtre}
            choisir={setFiltre}
            options={[{ id: "tous", libelle: "Tous", n: tous.length }, ...statuts.map((s) => ({ id: s, libelle: s, n: tous.filter((x) => x.statut === s).length }))]}
          />
          <span className="flex-1" />
          <div className="relative w-full sm:w-56">
            <Icon name="search" size="sm" className="absolute top-2.5 left-3 text-outline" />
            <input
              type="search"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder={t("Tiers, modèle…")}
              aria-label={t("Rechercher un questionnaire")}
              className="h-9 w-full rounded-lg border border-outline-variant bg-surface-container-lowest pr-3 pl-9 text-body-sm placeholder:text-outline focus:border-primary focus:outline-hidden"
            />
          </div>
        </div>
        <ul className={cn(CARTE, "divide-y divide-outline-variant/25 overflow-hidden")}>
          {liste.length === 0 && <li className="p-space-lg text-center text-body-sm text-on-surface-variant">{t("Aucun questionnaire ne correspond.")}</li>}
          {liste.map((x) => {
            const teinte = teinteDe(x.ton);
            const pct = (x.repondues / Math.max(1, x.total)) * 100;
            const action = ACTION_Q[x.statut];
            return (
              <li
                key={x.id}
                className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-x-space-md gap-y-space-xs px-space-md py-space-sm md:grid-cols-[2.5rem_minmax(0,1.3fr)_minmax(0,1fr)_9.5rem_auto]"
              >
                <Anneau pct={pct} teinte={teinte} />
                <span className="min-w-0">
                  <span className="block truncate text-body-sm font-semibold text-on-surface">{x.tiers}</span>
                  <span className="block truncate text-mini text-on-surface-variant tabular">{t("Envoyé le {date} à {qui}", { date: x.envoyeLe, qui: t(x.destinataire) })}</span>
                </span>
                <span className="col-start-2 min-w-0 md:col-start-auto">
                  <span className="block truncate text-caption text-on-surface">{t(x.modele)}</span>
                  <span className="block text-mini text-on-surface-variant tabular">{t("{n} / {total} réponses", { n: x.repondues, total: x.total })}</span>
                </span>
                <span className="col-start-2 md:col-start-auto">
                  <PastillePoint teinte={teinte}>{t(x.statut)}</PastillePoint>
                  <span className={cn("mt-1 block text-mini tabular", teinte === "danger" ? "font-semibold text-danger" : "text-outline")}>{t("Échéance {date}", { date: x.echeance })}</span>
                </span>
                <span className="col-start-2 flex md:col-start-auto md:justify-end">
                  <Action
                    variante={action?.principal ? "principal" : "secondaire"}
                    icone={action?.icone}
                    toast={action?.toast ?? "Questionnaire ouvert"}
                    detail={action?.detail ?? "Les réponses du tiers s’affichent avec leur horodatage."}
                    className="h-8"
                  >
                    {action?.libelle ?? "Ouvrir"}
                  </Action>
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <aside className="flex flex-col gap-space-md">
        <section className={cn(CARTE, "p-space-md")}>
          <TitreSection>{t("Taux de réponse")}</TitreSection>
          <div className="mt-space-sm flex items-center gap-space-md">
            <Anneau pct={(complets / Math.max(1, tous.length)) * 100} teinte="success" taille="lg" />
            <p className="text-caption text-on-surface-variant">
              <b className="text-on-surface tabular">{t("{n} sur {total}", { n: complets, total: tous.length })}</b> {t("questionnaires complets")}
            </p>
          </div>
          <div className="mt-space-md flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden>
            {repartition.map((r) => (
              <span key={r.statut} className={TEINTES[r.teinte].plein} style={{ width: `${(r.n / tous.length) * 100}%` }} />
            ))}
          </div>
          <ul className="mt-space-xs flex flex-wrap gap-x-space-sm gap-y-1 text-mini text-on-surface-variant">
            {repartition.map((r) => (
              <li key={r.statut} className="flex items-center gap-1">
                <span className={cn("h-2 w-2 rounded-sm", TEINTES[r.teinte].plein)} />
                {t(r.statut)} <span className="tabular">{r.n}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className={cn(CARTE, "flex flex-col gap-space-sm p-space-md")}>
          <TitreSection>{t("Modèles")}</TitreSection>
          {donnees.modelesQuestionnaire.map((m) => (
            <div key={m.titre} className="flex items-center gap-space-sm rounded-xl border border-outline-variant/40 p-space-sm">
              <span className="flex h-8 w-8 flex-none items-center justify-center rounded-lg bg-forest-tint text-primary">
                <span className="material-symbols-outlined text-icon-md">{m.icone}</span>
              </span>
              <span className="min-w-0">
                <span className="block text-label-sm font-semibold text-on-surface">{t(m.titre)}</span>
                <span className="block truncate text-mini text-on-surface-variant">{t(m.detail)}</span>
              </span>
            </div>
          ))}
          <Action variante="principal" icone="send" toast="Questionnaire envoyé" detail="Le tiers reçoit un lien sécurisé pour répondre ; ses réponses sont horodatées.">
            Envoyer un questionnaire
          </Action>
        </section>
      </aside>
    </div>
  );
}

/* ------------------------------------------------------------- Contrats & SLA */

type Etat = "ok" | "attention" | "non";
const ETATS: Record<Etat, { icone: string; classe: string }> = {
  ok: { icone: "check_circle", classe: "text-forest-secondary" },
  attention: { icone: "error", classe: "text-warning font-semibold" },
  non: { icone: "cancel", classe: "text-danger font-semibold" },
};
const etatTon = (ton: TonTiers): Etat => (ton === "danger-soft" ? "non" : ton === "warning" ? "attention" : "ok");
const etatReversibilite = (c: ContratSla): Etat => (/non prévue/i.test(c.reversibilite) ? "non" : "ok");
const etatPca = (c: ContratSla): Etat => (/jamais/i.test(c.testPca) ? "non" : /^\d/.test(c.testPca) ? "ok" : "attention");
const nonConforme = (c: ContratSla) => [etatTon(c.tonAudit), etatReversibilite(c), etatPca(c), etatTon(c.tonClauses)].includes("non");

const dateDe = (fr: string) => {
  const [j, m, a] = fr.split("/").map(Number);
  return new Date(a, m - 1, j);
};
const preavisMois = (c: ContratSla) => Number(/(\d+)\s*mois/.exec(c.reversibilite)?.[1] ?? 0);

function Cellule({ etat, children }: { etat: Etat; children: string }) {
  const t = useT();
  return (
    <span className={cn("inline-flex items-center gap-1 text-caption whitespace-nowrap", etat === "ok" ? "text-on-surface" : ETATS[etat].classe)}>
      <Icon name={ETATS[etat].icone} size="xs" className={ETATS[etat].classe} />
      {t(children)}
    </span>
  );
}

export function ContratsSla({ donnees }: { donnees: OngletsTiers }) {
  const t = useT();
  const [filtre, setFiltre] = useState<"tous" | "non-conformes" | "proches">("tous");
  const contrats = donnees.contrats;
  const proches = contrats.filter((c) => c.echeanceProche);
  const aRenegocier = contrats.filter((c) => c.tonClauses === "danger-soft");
  const auditIncomplet = contrats.filter((c) => c.tonAudit !== "success");
  const liste = contrats.filter((c) => filtre === "tous" || (filtre === "proches" ? c.echeanceProche : nonConforme(c)));

  return (
    <div className="flex flex-col gap-space-md">
      <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2 xl:grid-cols-4">
        <Tuile icone="contract" valeur={contrats.length} libelle={t("Contrats suivis")} teinte="success" />
        <Tuile icone="event_upcoming" valeur={proches.length} libelle={t("Échéances sous 6 mois")} detail={proches.map((c) => c.tiers.split(" ")[0]).join(", ")} teinte="warning" />
        <Tuile icone="gavel" valeur={aRenegocier.length} libelle={t("Clauses à renégocier")} teinte="danger" />
        <Tuile icone="policy" valeur={auditIncomplet.length} libelle={t("Droit d’audit absent ou partiel")} teinte="info" />
      </div>
      <Echeancier contrats={contrats} />
      <section aria-labelledby="titre-contrats" className={cn(CARTE, "overflow-hidden")}>
        <div className="flex flex-wrap items-center gap-space-sm border-b border-outline-variant/40 p-space-md">
          <h2 id="titre-contrats" className="flex-1 text-label-md font-semibold text-on-surface">
            {t("Conformité des contrats aux exigences d’externalisation")}
          </h2>
          <PucesFiltre
            label={t("Filtrer les contrats")}
            actif={filtre}
            choisir={setFiltre}
            options={[
              { id: "tous", libelle: "Tous", n: contrats.length },
              { id: "non-conformes", libelle: "Non conformes", n: contrats.filter(nonConforme).length },
              { id: "proches", libelle: "Échéance proche", n: proches.length },
            ]}
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-body-sm">
            <thead>
              <tr className="border-b border-outline-variant/40 text-mini font-semibold tracking-wider text-outline uppercase">
                {["Contrat", "Échéance", "Droit d’audit", "Réversibilité", "SLA", "Test PCA", "Clauses"].map((c) => (
                  <th key={c} className={cn("px-space-sm py-2.5 first:pl-space-md", c === "SLA" && "text-right")}>
                    {t(c)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/25">
              {liste.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-space-lg text-center text-on-surface-variant">
                    {t("Aucun contrat ne correspond.")}
                  </td>
                </tr>
              )}
              {liste.map((c) => (
                <tr key={c.ref} className={cn(nonConforme(c) && "bg-danger-tint/40")}>
                  <td className="py-2.5 pr-space-sm pl-space-md">
                    <span className="flex items-center gap-space-sm">
                      <Initiales texte={initialesDe(c.tiers)} teinte="forest" taille="sm" />
                      <span className="min-w-0">
                        <span className="block truncate font-semibold text-on-surface">{c.tiers}</span>
                        <span className="block font-mono text-mini text-outline tabular">{c.ref}</span>
                      </span>
                    </span>
                  </td>
                  <td className="px-space-sm py-2.5 tabular">
                    <span className="block text-caption">{c.echeance}</span>
                    {c.echeanceProche && <span className="block text-mini font-semibold text-warning">{t("Sous 6 mois")}</span>}
                  </td>
                  <td className="px-space-sm py-2.5">
                    <Cellule etat={etatTon(c.tonAudit)}>{c.droitAudit}</Cellule>
                  </td>
                  <td className="px-space-sm py-2.5">
                    <Cellule etat={etatReversibilite(c)}>{c.reversibilite}</Cellule>
                  </td>
                  <td className="px-space-sm py-2.5 text-right font-semibold tabular">{t(c.sla)}</td>
                  <td className="px-space-sm py-2.5 tabular">
                    <Cellule etat={etatPca(c)}>{c.testPca}</Cellule>
                  </td>
                  <td className="px-space-sm py-2.5">
                    <Cellule etat={etatTon(c.tonClauses)}>{c.clauses}</Cellule>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

/** Frise des fins de contrat, précédées de leur préavis de réversibilité. */
function Echeancier({ contrats }: { contrats: ContratSla[] }) {
  const t = useT();
  const langue = useLangue();
  const points = contrats.map((c) => ({ c, fin: dateDe(c.echeance), preavis: preavisMois(c) })).sort((a, b) => a.fin.getTime() - b.fin.getTime());
  if (!points.length) return null;
  const premier = points[0];
  const debut = new Date(premier.fin.getFullYear(), premier.fin.getMonth() - Math.max(premier.preavis, 1) - 1, 1);
  const dernier = points[points.length - 1].fin;
  const fin = new Date(dernier.getFullYear(), dernier.getMonth() + 3, 1);
  const duree = fin.getTime() - debut.getTime();
  const position = (d: Date) => ((d.getTime() - debut.getTime()) / duree) * 100;
  const mois: Date[] = [];
  for (let d = new Date(debut); d < fin; d = new Date(d.getFullYear(), d.getMonth() + 3, 1)) mois.push(d);
  const format = new Intl.DateTimeFormat(langue === "en" ? "en-GB" : "fr-FR", { month: "short", year: "numeric" });
  const teinte = (c: ContratSla): Teinte => (nonConforme(c) ? "danger" : c.echeanceProche ? "warning" : "success");

  return (
    <section aria-label={t("Échéancier des contrats")} className={cn(CARTE, "p-space-md")}>
      <div className="flex flex-wrap items-center gap-space-sm">
        <TitreSection className="flex-1">{t("Échéancier des contrats")}</TitreSection>
        <span className="flex items-center gap-1.5 text-mini text-outline">
          <span className="h-1.5 w-5 rounded-full bg-outline/30" />
          {t("préavis de réversibilité")}
        </span>
      </div>
      <div className="relative mt-space-sm" style={{ height: `${points.length * 1.75 + 1.75}rem` }}>
        {mois.map((m) => (
          <span key={m.getTime()} className="absolute top-0 bottom-0 border-l border-outline-variant/40 pl-1.5 text-mini text-outline" style={{ left: `${position(m)}%` }}>
            {format.format(m)}
          </span>
        ))}
        {points.map(({ c, fin: f, preavis }, k) => {
          const x = position(f);
          const depart = position(new Date(f.getFullYear(), f.getMonth() - preavis, f.getDate()));
          const c2 = TEINTES[teinte(c)];
          const aDroite = x < 70;
          return (
            <div key={c.ref} className="absolute flex h-5 items-center" style={{ top: `${1.5 + k * 1.75}rem`, left: 0, right: 0 }}>
              {preavis > 0 && <span className={cn("absolute h-1.5 rounded-full opacity-30", c2.plein)} style={{ left: `${depart}%`, width: `${x - depart}%` }} />}
              <span className={cn("absolute h-3 w-3 -translate-x-1/2 rounded-full ring-2 ring-surface-container-lowest", c2.plein)} style={{ left: `${x}%` }} />
              <span className="absolute text-caption font-semibold whitespace-nowrap text-on-surface" style={aDroite ? { left: `calc(${x}% + 0.75rem)` } : { right: `calc(${100 - x}% + 0.75rem)` }}>
                {c.tiers} <span className="font-normal text-on-surface-variant tabular">· {c.echeance}</span>
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------- Alertes */

export function AlertesTiers({ donnees }: { donnees: OngletsTiers }) {
  const t = useT();
  const [filtre, setFiltre] = useState("toutes");
  const types = [...new Set(donnees.alertes.map((a) => a.type))];
  const liste = donnees.alertes.filter((a) => filtre === "toutes" || a.type === filtre);
  const jours = [...new Set(liste.map((a) => a.date))];
  const parTiers = Object.entries(donnees.alertes.reduce<Record<string, number>>((acc, a) => ({ ...acc, [a.tiers]: (acc[a.tiers] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);
  const max = parTiers[0]?.[1] ?? 1;

  return (
    <div className="grid grid-cols-1 items-start gap-space-md xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex min-w-0 flex-col gap-space-md">
        <PucesFiltre
          label={t("Filtrer les alertes")}
          actif={filtre}
          choisir={setFiltre}
          options={[{ id: "toutes", libelle: "Toutes", n: donnees.alertes.length }, ...types.map((ty) => ({ id: ty, libelle: ty, n: donnees.alertes.filter((a) => a.type === ty).length }))]}
        />
        {jours.map((j) => (
          <section key={j} aria-label={j}>
            <TitreSection className="px-1 pb-space-xs tabular">{j}</TitreSection>
            <ul className={cn(CARTE, "divide-y divide-outline-variant/25 overflow-hidden")}>
              {liste
                .filter((a) => a.date === j)
                .map((a) => {
                  const teinte = teinteDe(a.ton);
                  const prioritaire = teinte === "danger";
                  return (
                    <li key={a.id} className="flex gap-space-md p-space-md">
                      <span className={cn("flex h-10 w-10 flex-none items-center justify-center rounded-xl", TEINTES[teinte].fond, TEINTES[teinte].texte)}>
                        <span className="material-symbols-outlined text-icon-md">{a.icone}</span>
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="flex flex-wrap items-center gap-space-xs">
                          <span className={cn("rounded-full px-2 py-0.5 text-mini font-semibold", TEINTES[teinte].fond, TEINTES[teinte].texte)}>{t(a.type)}</span>
                          {prioritaire && <span className="text-mini font-bold tracking-wide text-danger uppercase">{t("Prioritaire")}</span>}
                        </span>
                        <h2 className="text-body-md font-semibold text-on-surface">{t(a.titre)}</h2>
                        <p className="text-body-sm text-on-surface-variant">{t(a.detail)}</p>
                        <div className="mt-space-xs flex flex-wrap items-center gap-space-sm">
                          <span className="flex items-center gap-1.5 text-caption font-semibold text-primary">
                            <Initiales texte={initialesDe(a.tiers)} teinte="forest" taille="xs" />
                            {a.tiers}
                          </span>
                          <span className="flex-1" />
                          <Action
                            variante="secondaire"
                            toast="Alerte classée sans suite"
                            detail="Le motif est conservé dans l’historique de surveillance du tiers."
                            className="h-8 border-transparent text-on-surface-variant"
                            champs={[{ nom: "motif", label: "Motif", type: "zone", requis: true }]}
                          >
                            Classer sans suite
                          </Action>
                          <Action variante={prioritaire ? "principal" : "secondaire"} toast={a.action} detail="Données de démonstration : l’action est simulée." ton="info" className="h-8">
                            {a.action}
                          </Action>
                        </div>
                      </div>
                    </li>
                  );
                })}
            </ul>
          </section>
        ))}
      </div>

      <aside className="flex flex-col gap-space-md">
        <section className={cn(CARTE, "p-space-md")}>
          <TitreSection>{t("Sources surveillées")}</TitreSection>
          <ul className="mt-space-sm flex flex-col gap-space-sm">
            {donnees.sources.map((s) => (
              <li key={s.libelle} className="flex gap-space-sm">
                <span className="flex h-8 w-8 flex-none items-center justify-center rounded-lg bg-surface-container text-on-surface-variant">
                  <span className="material-symbols-outlined text-icon-md">sensors</span>
                </span>
                <span className="min-w-0">
                  <span className="block text-label-sm font-semibold text-on-surface">{t(s.libelle)}</span>
                  <span className="block text-mini text-on-surface-variant">{t(s.detail)}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
        {parTiers.length > 0 && (
          <section className={cn(CARTE, "p-space-md")}>
            <TitreSection>{t("Tiers les plus signalés")}</TitreSection>
            <ul className="mt-space-sm flex flex-col gap-space-sm">
              {parTiers.slice(0, 5).map(([nom, n]) => (
                <li key={nom}>
                  <span className="flex justify-between text-caption">
                    <span className="truncate text-on-surface">{nom}</span>
                    <span className="font-semibold tabular">{n}</span>
                  </span>
                  <span className="mt-1 block">
                    <Jauge pct={(n / max) * 100} teinte="orange" epaisse />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
        <Encadre icone="info" ton="info">
          {t("Une alerte sur un prestataire essentiel relance automatiquement la réévaluation de son score.")}
        </Encadre>
      </aside>
    </div>
  );
}
