"use client";

import Link from "next/link";
import { startTransition, useActionState, useState, useTransition, type FormEvent } from "react";
import { Badge, type BadgeTone, Button, Field, Input, Modal, Select, Textarea, useToast, WizardModal } from "@/components/ui";
import type { CampagneReelle, CampagnesReelles, ElementRevue } from "@/lib/api/risques-campagnes-reelles";
import { cn } from "@/lib/cn";
import { apercuCampagne, changerEtatCampagne, modifierCampagne, preparerCampagne, reaffecterElement, reconfirmerElement, type ApercuCampagne, type EtatCampagne } from "./actions-campagne";
import { useT } from "@/i18n/client";

const STATUT: Record<string, { libelle: string; ton: BadgeTone }> = {
  draft: { libelle: "Brouillon", ton: "muted" },
  active: { libelle: "En cours", ton: "primary-soft" },
  launched: { libelle: "En cours", ton: "primary-soft" },
  closed: { libelle: "Close", ton: "success" },
  cancelled: { libelle: "Annulée", ton: "danger-soft" },
};

const STATUT_ELEMENT: Record<string, { libelle: string; ton: BadgeTone }> = {
  pending: { libelle: "À revoir", ton: "warning" },
  open: { libelle: "À revoir", ton: "warning" },
  reconfirmed: { libelle: "Reconfirmé", ton: "success" },
  reassessed: { libelle: "Recoté", ton: "success" },
  "not-reviewed": { libelle: "Non revu", ton: "danger-soft" },
  unowned: { libelle: "Sans propriétaire", ton: "danger-soft" },
};

const BOUTON =
  "flex h-8 items-center gap-1.5 rounded bg-surface-container px-3 font-label-sm text-label-sm font-semibold text-primary-container transition-colors hover:bg-secondary-container/50 disabled:opacity-50";

function Erreur({ etat }: { etat: EtatCampagne }) {
  return etat.erreur ? (
    <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
      {etat.erreur}
    </p>
  ) : null;
}

/** Action serveur sans réinitialisation du formulaire, avec toast au succès et à l'échec (sans formulaire visible). */
function useOperation(action: (e: EtatCampagne, f: FormData) => Promise<EtatCampagne>, titre: string, options: { apres?: () => void; toastEchec?: boolean } = {}) {
  const t = useT();
  const toast = useToast();
  const [etat, agir, enCours] = useActionState<EtatCampagne, FormData>(async (precedent, form) => {
    const suivant = await action(precedent, form);
    if (suivant.ok) {
      options.apres?.();
      toast({ title: titre, description: suivant.ok, tone: "success" });
    } else if (options.toastEchec) toast({ title: t("Opération refusée"), description: suivant.erreur, tone: "danger" });
    return suivant;
  }, {});
  const soumettre = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    startTransition(() => agir(form));
  };
  /** Envoi depuis la fenêtre partagée (valeurs déjà rassemblées). */
  const envoyer = (form: FormData) => startTransition(() => agir(form));
  return { etat, soumettre, envoyer, enCours };
}

/** Bouton « Préparer une campagne » et sa modale (`POST /risk-campaigns`). */
export function PreparerCampagne({ donnees, className }: { donnees: CampagnesReelles; className: string }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const { etat, envoyer, enCours } = useOperation(preparerCampagne, "Campagne préparée", { apres: () => setOuvert(false) });
  const o = donnees.options;
  return (
    <>
      <button type="button" className={className} onClick={() => setOuvert(true)}>
        <span className="material-symbols-outlined text-icon-md">event</span>
        <span>{t("Préparer une campagne")}</span>
      </button>
      <WizardModal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={t("Préparer une campagne de revue")}
        description={t("La campagne est créée en Brouillon. À son lancement, chaque risque non clos du périmètre devient un élément à revoir par son propriétaire.")}
        icon="event"
        onSubmit={envoyer}
        submitting={enCours}
        steps={[
          {
            id: "formulaire",
            label: t("Préparer une campagne de revue"),
            nextLabel: "Préparer",
            nextIcon: "event",
            content: (
              <>
                <Field label={t("Nom")} required htmlFor="camp-nom">
                  <Input id="camp-nom" name="name" required minLength={3} placeholder={t("Revue trimestrielle T4 2026")} className="w-full" />
                </Field>
                <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
                  <Field label={t("Début")} required htmlFor="camp-debut">
                    <Input id="camp-debut" name="startDate" type="date" required min={donnees.aujourdHui} defaultValue={donnees.aujourdHui} className="w-full" />
                  </Field>
                  <Field label={t("Fin")} required htmlFor="camp-fin" hint={t("90 jours au plus après le début.")}>
                    <Input id="camp-fin" name="endDate" type="date" required min={donnees.aujourdHui} className="w-full" />
                  </Field>
                </div>
                <fieldset className="flex flex-col gap-space-xs">
                  <legend className="mb-1 font-label-md text-label-md font-semibold text-on-surface">{t("Entités")}</legend>
                  {o.entites.map((e, k) => (
                    <label key={e.id} className="flex items-center gap-space-sm text-body-sm text-on-surface">
                      <input type="checkbox" name="entityIds" value={e.id} defaultChecked={k === 0} /> {t(e.libelle)}
                    </label>
                  ))}
                </fieldset>
                <fieldset className="flex flex-col gap-space-xs">
                  <legend className="mb-1 font-label-md text-label-md font-semibold text-on-surface">{t("Catégories (facultatif : toutes par défaut)")}</legend>
                  <div className="grid grid-cols-1 gap-x-space-md gap-y-1 sm:grid-cols-2">
                    {o.categories.map((c) => (
                      <label key={c.id} className="flex items-center gap-space-sm text-body-sm text-on-surface">
                        <input type="checkbox" name="categoryCodes" value={c.id} /> {t(c.libelle)}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <Erreur etat={etat} />
              </>
            ),
          },
        ]}
      />
    </>
  );
}

/** Campagnes de revue de l'API : en cours et Brouillon d'abord, puis historique. */
const REVU = (e: ElementRevue) => e.statut === "reconfirmed" || e.statut === "reassessed";
const SANS_PROPRIETAIRE = (e: ElementRevue) => e.statut === "unowned" || !e.proprietaireId;
const A_REVOIR = (e: ElementRevue) => !REVU(e) && !SANS_PROPRIETAIRE(e);
const CARTE_V2 = "rounded-2xl border border-line bg-surface-container-lowest p-space-lg";

/** Nombre de jours entre deux dates AAAA-MM-JJ (négatif si la fin est passée). */
function joursEntre(debut: string, fin: string) {
  if (!debut || !fin) return null;
  return Math.round((Date.parse(fin) - Date.parse(debut)) / 86400000);
}

export function CampagnesApi({ donnees }: { donnees: CampagnesReelles }) {
  const t = useT();
  const ordre = (c: CampagneReelle) => ({ active: 0, launched: 0, draft: 1, closed: 2, cancelled: 3 })[c.statut] ?? 4;
  const campagnes = [...donnees.campagnes].sort((a, b) => ordre(a) - ordre(b));
  const courantes = campagnes.filter((c) => c.statut !== "closed" && c.statut !== "cancelled");
  const passees = campagnes.filter((c) => c.statut === "closed" || c.statut === "cancelled");
  return (
    <div className="flex flex-col gap-space-lg">
      {courantes.length === 0 && (
        <section className={cn(CARTE_V2, "flex flex-col items-center gap-space-xs py-space-2xl text-center")}>
          <span aria-hidden className="material-symbols-outlined text-icon-xl text-primary-container">
            event_repeat
          </span>
          <h2 className="text-headline-sm font-semibold text-ink">{t("Aucune campagne de revue en cours")}</h2>
          <p className="max-w-xl text-body-sm text-on-surface-variant">
            {t("Une campagne demande à chaque propriétaire de revoir ses risques avant une date fixe : il reconfirme la cotation ou la recote. La clôture fige un instantané de la cartographie.")}
          </p>
          {passees[0] && <p className="mt-space-xs text-caption text-outline">{t("Dernière campagne : {nom}, du {d} au {f}", { nom: passees[0].nom, d: passees[0].debut, f: passees[0].fin })}</p>}
        </section>
      )}
      {courantes.map((c) => (
        <Campagne key={c.id} c={c} donnees={donnees} />
      ))}
      {passees.length > 0 && (
        <section className={CARTE_V2}>
          <h2 className="text-body-lg font-semibold text-ink">{t("Campagnes précédentes")}</h2>
          <ul className="mt-space-sm grid grid-cols-1 gap-space-sm md:grid-cols-3">
            {passees.map((c) => {
              const s = STATUT[c.statut] ?? { libelle: c.statut, ton: "neutral" as BadgeTone };
              const revus = c.revus ?? c.elements.filter(REVU).length;
              const total = c.total ?? c.elements.length;
              return (
                <li key={c.id} className="rounded-xl bg-surface-container-low p-space-sm">
                  <div className="flex items-center justify-between gap-space-xs">
                    <span className="truncate text-body-sm font-semibold text-ink">{c.nom}</span>
                    <Badge tone={s.ton} size="sm">
                      {t(s.libelle)}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-caption text-on-surface-variant tabular">
                    {c.debut} → {c.fin}
                    {total > 0 && ` · ${t("{r} sur {n} revus", { r: revus, n: total })}`}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

type FiltreElement = "tous" | "a-revoir" | "revus" | "sans";

function Campagne({ c, donnees }: { c: CampagneReelle; donnees: CampagnesReelles }) {
  const t = useT();
  const [filtre, setFiltre] = useState<FiltreElement>("tous");
  const s = STATUT[c.statut] ?? { libelle: c.statut, ton: "neutral" as BadgeTone };
  const enCours = c.statut === "active" || c.statut === "launched";
  const brouillon = c.statut === "draft";
  const els = c.elements;
  const revus = els.length ? els.filter(REVU).length : (c.revus ?? 0);
  const total = els.length || (c.total ?? 0);
  const aRevoir = els.filter(A_REVOIR);
  const sans = els.filter(SANS_PROPRIETAIRE);
  const miens = aRevoir.filter((e) => e.proprietaireId && e.proprietaireId === donnees.moi);
  const recotes = els.filter((e) => e.statut === "reassessed").length;
  const restants = joursEntre(donnees.aujourdHui, c.finIso);
  const pc = (n: number) => (total ? `${(n / total) * 100}%` : "0%");

  const phases = [
    { libelle: t("Préparation"), detail: brouillon ? t("Périmètre et dates à confirmer") : t("Lancée le {d}", { d: c.debut }), etat: brouillon ? "cours" : "fait" },
    {
      libelle: t("Revue par les propriétaires"),
      detail: brouillon ? t("Du {d} au {f}", { d: c.debut, f: c.fin }) : t("Jusqu’au {f} · {r} sur {n} revus", { f: c.fin, r: revus, n: total }),
      etat: brouillon ? "avenir" : restants !== null && restants < 0 ? "retard" : "cours",
    },
    { libelle: t("Clôture"), detail: t("Instantané de la cartographie, éléments restants « non revus »"), etat: "avenir" },
  ];

  const aFaire = [
    miens.length > 0 && {
      cle: "miens",
      icone: "rate_review",
      ton: "warning",
      titre: t("{n} de vos risques à revoir", { n: miens.length }),
      detail: miens.map((e) => e.risque).join(", "),
      filtre: "a-revoir" as const,
    },
    sans.length > 0 && {
      cle: "sans",
      icone: "person_off",
      ton: "warning",
      titre: t("{n} risque(s) sans propriétaire", { n: sans.length }),
      detail: t("À attribuer pour qu’ils soient revus"),
      filtre: "sans" as const,
    },
    aRevoir.length - miens.length > 0 && {
      cle: "autres",
      icone: "schedule",
      ton: restants !== null && restants < 0 ? "danger" : "neutre",
      titre: t("{n} risque(s) pas encore revus", { n: aRevoir.length - miens.length }),
      detail: t("{n} propriétaire(s) concerné(s)", { n: new Set(aRevoir.filter((e) => !miens.includes(e)).map((e) => e.proprietaireId)).size }),
      filtre: "a-revoir" as const,
    },
  ].filter((x) => !!x);

  const visibles = els.filter((e) => (filtre === "a-revoir" ? A_REVOIR(e) : filtre === "revus" ? REVU(e) : filtre === "sans" ? SANS_PROPRIETAIRE(e) : true));
  const groupes = [...new Set(visibles.map((e) => e.proprietaire || t("Sans propriétaire")))].map((nom) => {
    const tous = els.filter((e) => (e.proprietaire || t("Sans propriétaire")) === nom);
    return { nom, elements: visibles.filter((e) => (e.proprietaire || t("Sans propriétaire")) === nom), revus: tous.filter(REVU).length, total: tous.length };
  });

  return (
    <>
      <section className={CARTE_V2}>
        <div className="flex flex-col gap-space-md lg:flex-row lg:items-start">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-space-xs">
              <Badge tone={s.ton} size="sm">
                {t(s.libelle)}
              </Badge>
              <span className="text-caption text-on-surface-variant tabular">
                {c.debut} → {c.fin} · {c.entites.join(", ") || "–"}
                {c.categories.length > 0 && ` · ${c.categories.join(", ")}`}
              </span>
            </div>
            <h2 className="mt-1 text-headline-sm font-semibold text-ink">{c.nom}</h2>
          </div>
          {enCours && restants !== null && (
            <div className="text-right">
              <div className={cn("text-headline-sm font-bold tabular", restants < 0 ? "text-error" : restants <= 7 ? "text-warning" : "text-ink")}>
                {restants < 0 ? t("{n} j de retard", { n: -restants }) : t("{n} jour(s)", { n: restants })}
              </div>
              <div className="text-caption text-on-surface-variant">{restants < 0 ? t("échéance passée le {f}", { f: c.fin }) : t("avant l’échéance du {f}", { f: c.fin })}</div>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {brouillon && <ApercuLancement c={c} />}
            <ModifierCampagne c={c} aujourdHui={donnees.aujourdHui} />
            {brouillon && <Operation c={c} operation="lancer" />}
            {enCours && <Operation c={c} operation="clore" />}
            <Operation c={c} operation="annuler" />
          </div>
        </div>
        <ol className="mt-space-md grid grid-cols-1 gap-space-sm md:grid-cols-3">
          {phases.map((p) => (
            <li key={p.libelle}>
              <span
                aria-hidden
                className={cn(
                  "block h-1.5 rounded-full",
                  p.etat === "fait" ? "bg-primary-container" : p.etat === "retard" ? "bg-warning" : p.etat === "cours" ? "bg-secondary" : "bg-surface-container-high",
                )}
              />
              <span className="mt-space-xs flex items-center gap-1 text-body-sm font-semibold text-ink">
                <span
                  aria-hidden
                  className={cn(
                    "material-symbols-outlined text-icon-sm",
                    p.etat === "fait" ? "text-primary-container" : p.etat === "retard" ? "text-warning" : p.etat === "cours" ? "text-secondary" : "text-outline-variant",
                  )}
                >
                  {p.etat === "fait" ? "check_circle" : p.etat === "retard" ? "schedule" : p.etat === "cours" ? "radio_button_checked" : "radio_button_unchecked"}
                </span>
                {p.libelle}
              </span>
              <span className="block pl-5 text-caption text-on-surface-variant">{p.detail}</span>
            </li>
          ))}
        </ol>
        {c.empreinte && <p className="mt-space-sm font-mono text-mini text-outline">{t("Instantané de la cartographie : {v1}…", { v1: c.empreinte.slice(0, 16) })}</p>}
      </section>

      {!brouillon && (
        <div className="grid grid-cols-1 gap-space-lg xl:grid-cols-[minmax(0,1fr)_28rem]">
          <section className={CARTE_V2}>
            <div className="flex items-baseline justify-between gap-space-sm">
              <h2 className="text-body-lg font-semibold text-ink">{t("À faire")}</h2>
              <span className="text-caption text-on-surface-variant">{aFaire.length ? t("{n} élément(s)", { n: aFaire.length }) : t("Rien en attente")}</span>
            </div>
            {aFaire.length ? (
              <ul className="mt-space-sm grid grid-cols-1 gap-space-sm md:grid-cols-3">
                {aFaire.map((x) => (
                  <li key={x.cle}>
                    <button
                      type="button"
                      onClick={() => setFiltre(x.filtre)}
                      className={cn(
                        "flex h-full w-full flex-col gap-space-xs rounded-xl border px-space-md py-space-sm text-left transition-colors",
                        x.ton === "danger"
                          ? "border-error/30 bg-error-container/30 hover:bg-error-container/50"
                          : x.ton === "warning"
                            ? "border-warning-line bg-warning-tint hover:bg-warning-tint/70"
                            : "border-line bg-forest-tint hover:bg-forest-tint/70",
                      )}
                    >
                      <span className="flex items-start gap-space-xs">
                        <span aria-hidden className={cn("material-symbols-outlined text-icon-lg", x.ton === "danger" ? "text-error" : x.ton === "warning" ? "text-warning" : "text-primary-container")}>
                          {x.icone}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-body-sm font-semibold text-ink">{x.titre}</span>
                          <span className="block truncate text-caption text-on-surface-variant">{x.detail}</span>
                        </span>
                      </span>
                      <span className="mt-auto inline-flex items-center gap-0.5 text-caption font-semibold text-primary-container">
                        {t("Voir")}
                        <span aria-hidden className="material-symbols-outlined text-icon-sm">
                          arrow_forward
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-space-sm text-body-sm text-on-surface-variant">{t("Tous les risques de la campagne sont revus.")}</p>
            )}
          </section>
          <section className={CARTE_V2}>
            <div className="flex items-baseline justify-between gap-space-sm">
              <h2 className="text-body-lg font-semibold text-ink">{t("Avancement")}</h2>
              <span className="text-caption text-on-surface-variant tabular">{t("{r} revus sur {n}", { r: revus, n: total })}</span>
            </div>
            <div className="mt-space-sm flex h-2.5 overflow-hidden rounded-full bg-surface-container" aria-hidden>
              <span className="bg-primary-container" style={{ width: pc(revus) }} />
              <span className="bg-warning" style={{ width: pc(sans.length) }} />
            </div>
            <dl className="mt-space-sm flex flex-wrap gap-x-space-md gap-y-1 text-caption text-on-surface-variant">
              {(
                [
                  [t("Revus"), revus, "bg-primary-container"],
                  [t("À revoir"), aRevoir.length, "bg-surface-container-high"],
                  [t("Sans propriétaire"), sans.length, "bg-warning"],
                ] as const
              ).map(([l, n, couleur]) => (
                <div key={l} className="flex items-center gap-1">
                  <span aria-hidden className={cn("h-2 w-2 rounded-full", couleur)} />
                  <dt>{l}</dt>
                  <dd className="font-semibold text-ink tabular">{n}</dd>
                </div>
              ))}
            </dl>
            {revus > 0 && (
              <p className="mt-space-sm border-t border-surface-container pt-space-sm text-caption text-on-surface-variant">
                {t("{c} reconfirmé(s), {r} recoté(s)", { c: revus - recotes, r: recotes })}
              </p>
            )}
          </section>
        </div>
      )}

      {els.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-line bg-surface-container-lowest">
          <div className="flex flex-wrap items-center gap-space-sm border-b border-surface-container px-space-md py-space-sm">
            {(
              [
                ["tous", t("Tous"), els.length],
                ["a-revoir", t("À revoir"), aRevoir.length],
                ["revus", t("Revus"), revus],
                ["sans", t("Sans propriétaire"), sans.length],
              ] as const
            ).map(([id, l, n]) => (
              <button
                key={id}
                type="button"
                aria-pressed={filtre === id}
                onClick={() => setFiltre(id)}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-full border px-space-sm text-body-sm font-semibold transition-colors",
                  filtre === id ? "border-primary-container bg-primary-container text-on-primary" : "border-line bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low",
                )}
              >
                {l}
                <span className="opacity-75 tabular">{n}</span>
              </button>
            ))}
          </div>
          {groupes.length === 0 && <p className="px-space-md py-space-lg text-center text-caption text-outline">{t("Aucun risque dans ce filtre.")}</p>}
          {groupes.map((g) => (
            <div key={g.nom}>
              <div className="flex items-center gap-space-sm border-b border-surface-container bg-surface-container-low px-space-md py-space-xs">
                <span className="text-body-sm font-semibold text-ink">{g.nom}</span>
                <span className="flex-1" />
                <span className="text-caption text-on-surface-variant tabular">{t("{r} sur {n} revus", { r: g.revus, n: g.total })}</span>
                <span className="block h-1.5 w-20 overflow-hidden rounded-full bg-surface-container-high" aria-hidden>
                  <span className="block h-1.5 rounded-full bg-primary-container" style={{ width: `${g.total ? (g.revus / g.total) * 100 : 0}%` }} />
                </span>
              </div>
              <ul className="divide-y divide-surface-container">
                {g.elements.map((e) => (
                  <Element key={e.id} e={e} c={c} donnees={donnees} ouverte={enCours} />
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
    </>
  );
}

function Element({ e, c, donnees, ouverte }: { e: ElementRevue; c: CampagneReelle; donnees: CampagnesReelles; ouverte: boolean }) {
  const t = useT();
  const s = STATUT_ELEMENT[e.statut] ?? { libelle: e.statut, ton: "neutral" as BadgeTone };
  const aRevoir = e.statut === "pending" || e.statut === "open" || e.statut === "unowned";
  return (
    <li className="grid grid-cols-1 items-center gap-space-sm px-space-md py-space-sm text-body-sm md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)_auto]">
      <Link href={`/risques/${e.riskId}`} className="min-w-0 font-semibold text-ink hover:text-primary-container hover:underline">
        {e.risque}
      </Link>
      <p className="line-clamp-2 text-caption text-on-surface-variant">
        {e.commentaire ? `« ${e.commentaire} »` : ""}
        {e.revuLe && (e.commentaire ? " · " : "") + t("revu le {revuLe}", { revuLe: e.revuLe })}
      </p>
      <div className="flex shrink-0 items-center justify-end gap-2">
        <Badge tone={s.ton} size="sm">
          {t(s.libelle)}
        </Badge>
        {ouverte && aRevoir && e.proprietaireId && e.proprietaireId === donnees.moi && <Reconfirmation e={e} c={c} />}
        {ouverte && aRevoir && !e.proprietaireId && <Reaffectation e={e} c={c} responsables={donnees.options.responsables} />}
      </div>
    </li>
  );
}

const OPERATION = {
  lancer: { libelle: "Lancer", icone: "rocket_launch", titre: "Campagne lancée", variante: "primary" },
  clore: { libelle: "Clore", icone: "task_alt", titre: "Campagne close", variante: "primary" },
  annuler: { libelle: "Annuler la campagne", icone: "cancel", titre: "Campagne annulée", variante: "ghost" },
} as const;

/** Modifier le nom ou la date de fin (90 jours au plus après le début). */
function ModifierCampagne({ c, aujourdHui }: { c: CampagneReelle; aujourdHui: string }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const { etat, envoyer, enCours } = useOperation(modifierCampagne, "Campagne modifiée", { apres: () => setOuvert(false) });
  const max = c.debutIso ? new Date(new Date(c.debutIso).getTime() + 90 * 86_400_000).toISOString().slice(0, 10) : undefined;
  return (
    <>
      <Button type="button" size="sm" variant="ghost" icon="edit" onClick={() => setOuvert(true)}>
        {t("Modifier")}
      </Button>
      <WizardModal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={t("Modifier la campagne")}
        description={t("Nom et date de fin ; la campagne dure 90 jours au plus.")}
        icon="save"
        onSubmit={envoyer}
        submitting={enCours}
        steps={[
          {
            id: "formulaire",
            label: t("Modifier la campagne"),
            nextLabel: "Enregistrer",
            nextIcon: "save",
            content: (
              <>
                <input type="hidden" name="campagneId" value={c.id} />
                <input type="hidden" name="avant-name" value={c.nom} />
                <input type="hidden" name="avant-endDate" value={c.finIso} />
                <Field label={t("Nom")} required htmlFor={`modif-nom-${c.id}`}>
                  <Input id={`modif-nom-${c.id}`} name="name" defaultValue={c.nom} required minLength={3} className="w-full" />
                </Field>
                <Field label={t("Date de fin")} required htmlFor={`modif-fin-${c.id}`} hint={max ? t("Au plus tard le {v1}.", { v1: max.split("-").reverse().join("/") }) : undefined}>
                  <Input id={`modif-fin-${c.id}`} name="endDate" type="date" defaultValue={c.finIso} min={c.debutIso > aujourdHui ? c.debutIso : aujourdHui} max={max} required className="w-full" />
                </Field>
                {etat.erreur && (
                  <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
                    {etat.erreur}
                  </p>
                )}
              </>
            ),
          },
        ]}
      />
    </>
  );
}

/** Aperçu avant lancement : éléments, propriétaires, campagnes en cours qui se recoupent. */
function ApercuLancement({ c }: { c: CampagneReelle }) {
  const t = useT();
  const [apercu, setApercu] = useState<ApercuCampagne | null>(null);
  const [enCours, lancer] = useTransition();
  return (
    <>
      <Button type="button" size="sm" variant="secondary" icon="preview" disabled={enCours} onClick={() => lancer(async () => setApercu(await apercuCampagne(c.id)))}>
        {enCours ? t("Calcul…") : t("Aperçu")}
      </Button>
      <Modal open={apercu !== null} onClose={() => setApercu(null)} title={t("Aperçu : {nom}", { nom: c.nom })} description={t("Ce que créera le lancement (rien n’est encore créé).")}>
        {apercu?.erreur ? (
          <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
            {apercu.erreur}
          </p>
        ) : (
          apercu && (
            <div className="flex flex-col gap-space-md text-body-sm">
              <div className="grid grid-cols-2 gap-space-sm text-center sm:grid-cols-3">
                {[
                  { l: t("Éléments de revue"), v: apercu.elements },
                  { l: t("Propriétaires notifiés"), v: apercu.proprietaires },
                  { l: t("Sans propriétaire"), v: apercu.sansProprietaire },
                ]
                  .filter((x) => x.v !== null)
                  .map((x) => (
                    <div key={x.l} className="rounded-lg bg-surface-container-low p-space-sm">
                      <p className="font-mono text-headline-sm font-bold tabular">{x.v ?? "–"}</p>
                      <p className="text-mini text-on-surface-variant">{x.l}</p>
                    </div>
                  ))}
              </div>
              {apercu.recoupements.length ? (
                <div className="rounded-lg bg-warning/10 p-space-sm">
                  <p className="font-semibold text-on-surface">{t("Campagnes en cours sur le même périmètre :")}</p>
                  <ul className="mt-1 list-inside list-disc text-on-surface-variant">
                    {apercu.recoupements.map((r) => (
                      <li key={r.nom + r.periode}>
                        {r.nom} {r.periode && `(${r.periode})`}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="text-on-surface-variant">{t("Aucune autre campagne en cours ne recoupe ce périmètre.")}</p>
              )}
            </div>
          )
        )}
      </Modal>
    </>
  );
}

function Operation({ c, operation }: { c: CampagneReelle; operation: keyof typeof OPERATION }) {
  const o = OPERATION[operation];
  const { soumettre, enCours } = useOperation(changerEtatCampagne, o.titre, { toastEchec: true });
  return (
    <form onSubmit={soumettre}>
      <input type="hidden" name="campagneId" value={c.id} />
      <input type="hidden" name="operation" value={operation} />
      <Button type="submit" size="sm" variant={o.variante} icon={o.icone} disabled={enCours}>
        {enCours ? "…" : o.libelle}
      </Button>
    </form>
  );
}

function Reconfirmation({ e, c }: { e: ElementRevue; c: CampagneReelle }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const { etat, envoyer, enCours } = useOperation(reconfirmerElement, "Cotation reconfirmée", { apres: () => setOuvert(false) });
  return (
    <>
      <button type="button" className={BOUTON} onClick={() => setOuvert(true)}>
        <span className="material-symbols-outlined text-icon-sm">verified</span>
        <span>{t("Reconfirmer")}</span>
      </button>
      <WizardModal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={t("Reconfirmer la cotation")}
        description={t("{risque} : la cotation validée reste en vigueur pour cette campagne. Pour la modifier, révisez plutôt la cotation depuis la fiche du risque.", { risque: e.risque })}
        icon="verified"
        onSubmit={envoyer}
        submitting={enCours}
        steps={[
          {
            id: "formulaire",
            label: t("Reconfirmer la cotation"),
            nextLabel: "Reconfirmer",
            nextIcon: "verified",
            content: (
              <>
                <input type="hidden" name="campagneId" value={c.id} />
                <input type="hidden" name="itemId" value={e.id} />
                <Field label={t("Commentaire")} htmlFor={`reconf-${e.id}`} hint={t("Facultatif.")}>
                  <Textarea id={`reconf-${e.id}`} name="comment" rows={2} placeholder={t("Contrôles inchangés, pas d’incident sur la période…")} />
                </Field>
                <Erreur etat={etat} />
              </>
            ),
          },
        ]}
      />
    </>
  );
}

function Reaffectation({ e, c, responsables }: { e: ElementRevue; c: CampagneReelle; responsables: { id: string; nom: string }[] }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const { etat, envoyer, enCours } = useOperation(reaffecterElement, "Élément réaffecté", { apres: () => setOuvert(false) });
  return (
    <>
      <button type="button" className={BOUTON} onClick={() => setOuvert(true)}>
        <span className="material-symbols-outlined text-icon-sm">person_add</span>
        <span>{t("Réaffecter")}</span>
      </button>
      <WizardModal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={t("Réaffecter l’élément de revue")}
        description={e.risque}
        icon="person_add"
        onSubmit={envoyer}
        submitting={enCours}
        steps={[
          {
            id: "formulaire",
            label: t("Réaffecter l’élément de revue"),
            nextLabel: "Réaffecter",
            nextIcon: "person_add",
            content: (
              <>
                <input type="hidden" name="campagneId" value={c.id} />
                <input type="hidden" name="itemId" value={e.id} />
                <Field label={t("Nouveau propriétaire")} required htmlFor={`reaff-${e.id}`}>
                  <Select id={`reaff-${e.id}`} name="ownerId" required defaultValue="" options={[{ value: "", label: t("Choisir…") }, ...responsables.map((r) => ({ value: r.id, label: r.nom }))]} />
                </Field>
                <Field label={t("Motif")} required htmlFor={`reaff-motif-${e.id}`}>
                  <Textarea id={`reaff-motif-${e.id}`} name="reason" rows={2} required />
                </Field>
                <Erreur etat={etat} />
              </>
            ),
          },
        ]}
      />
    </>
  );
}
