"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge, ToastButton } from "@/components/ui";
import { PageBand, PageBody } from "@/components/layout/page";
import { cn } from "@/lib/cn";
import { formatNombre } from "@/lib/format";
import { statutKri as statutDepuisValeur } from "@/lib/kri";
import type { VersionSeuilsKri } from "@/lib/api/risques-kri-reels";
import type { KriDetaille, StatutKri } from "@/types/risques-kri";
import { FilAriane } from "../commun";
import { BarreOnglets, FicheAOnglets, type OngletFiche, PanneauOnglet, VersOnglet } from "../onglets-fiche";
import { BOUTON_PRINCIPAL, BOUTON_SECONDAIRE } from "../vue-commune";
import { CourbeKri, formatValeurKri, sensSeuil, STATUT_KRI } from "./commun";
import { ApprouverSeuilsKri, ArchiverKri, CorrigerMesureKri, ModifierKri, ProposerSeuilsKri, RefuserSeuilsKri, SaisirMesureKri, SupprimerKri } from "./gestion-kri";
import { EtatKriApi } from "./saisie-kri";
import { useT } from "@/i18n/client";

const CARTE = "rounded-2xl border border-line bg-surface-container-lowest p-space-lg";
const TITRE = "text-body-lg font-semibold text-ink";
const LIEN = "inline-flex items-center gap-0.5 text-body-sm font-semibold text-primary-container hover:underline";
const PETIT_BOUTON =
  "inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-surface-container-lowest px-space-md text-body-sm font-semibold text-ink transition-colors hover:bg-surface-container-low";

type Mesure = NonNullable<KriDetaille["api"]>["mesures"][number];
type Ligne = { cle: string; periode: string; valeur: number | null; statut: StatutKri; commentaire: string; saisiePar: string; corrigee: boolean; mesure?: Mesure };

type Props = {
  kri: KriDetaille;
  /** Fins de période alignées sur `kri.historique`. */
  periodes: string[];
  responsables: { value: string; label: string }[];
  versions: VersionSeuilsKri[];
  /** Onglet ouvert au chargement (`?onglet=`). */
  initial: string;
};

const dateFr = (iso: string) => new Date(iso).toLocaleDateString("fr-FR");

/** Mesures de la plus récente à la plus ancienne (API) ou reconstituées depuis l’historique (maquettes). */
function lignes(kri: KriDetaille, periodes: string[]): Ligne[] {
  if (kri.api)
    return kri.api.mesures.map((m, i) => ({
      cle: m.id || `${m.periode}-${i}`,
      periode: dateFr(m.periode),
      valeur: m.valeur,
      statut: m.statut,
      commentaire: m.commentaire ?? "",
      saisiePar: m.saisiePar,
      corrigee: m.version > 1,
      mesure: m,
    }));
  return kri.historique
    .map((v, i) => ({ cle: `${periodes[i]}-${i}`, periode: periodes[i] ?? "", valeur: v, statut: statutDepuisValeur(kri, v), commentaire: "", saisiePar: kri.proprietaire.nom, corrigee: false }))
    .reverse();
}

/** Page d’un indicateur clé de risque : vue d’ensemble, historique des mesures, calcul et seuils. */
export function PageKri({ kri, periodes, responsables, versions, initial }: Props) {
  const t = useT();
  const a = kri.api;
  const brouillon = a?.etat === "draft";
  const actif = !a || a.etat === "active";
  const liste = lignes(kri, periodes);
  const enVigueur = versions.find((v) => v.statut === "active");
  const onglets: OngletFiche[] = [
    { id: "ensemble", libelle: "Vue d’ensemble", icone: "dashboard" },
    { id: "historique", libelle: "Historique des mesures", icone: "history", compte: String(liste.filter((l) => l.valeur !== null).length) },
    { id: "calcul", libelle: "Calcul", icone: "functions" },
    { id: "seuils", libelle: "Seuils", icone: "tune", compte: brouillon ? t("à approuver") : (a?.versionSeuils ?? enVigueur?.version) ? `v${a?.versionSeuils ?? enVigueur?.version}` : undefined },
  ];
  const s = STATUT_KRI[kri.statut];

  return (
    <FicheAOnglets initial={initial}>
      <PageBand className="border-b border-line bg-surface-container-lowest pt-space-lg lg:px-space-3xl">
        <div className="flex flex-col gap-space-md">
          <FilAriane courant={kri.code} liens={[{ libelle: "Indicateurs KRI", href: "/risques/kri" }]} />
          <div className="flex flex-col gap-space-md lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0 space-y-space-xs">
              <div className="flex flex-wrap items-center gap-space-sm">
                <span className="font-mono text-caption text-outline">{kri.code}</span>
                {a && a.etat !== "active" ? (
                  <EtatKriApi etat={a.etat} />
                ) : (
                  <Badge tone={s.ton} icon={s.icone} size="sm">
                    {t(s.libelle)}
                  </Badge>
                )}
                <span className="text-caption text-on-surface-variant">
                  {t(kri.frequence)} · {kri.proprietaire.nom}
                  {kri.risqueId && ` · ${kri.risqueReference ?? kri.risqueId}`}
                </span>
              </div>
              <h1 className="text-headline-lg font-bold tracking-tight text-forest-darker">{t(kri.libelle)}</h1>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-space-sm">
              {a && a.etat !== "archived" && (
                <ArchiverKri
                  kri={kri}
                  declencheur={(o) => (
                    <button type="button" className={BOUTON_SECONDAIRE} onClick={o}>
                      <span className="material-symbols-outlined text-icon-md text-secondary">archive</span>
                      <span>{t("Archiver")}</span>
                    </button>
                  )}
                />
              )}
              {a && brouillon && a.mesures.every((m) => m.valeur === null) && (
                <SupprimerKri
                  kri={kri}
                  declencheur={(o) => (
                    <button type="button" className={BOUTON_SECONDAIRE} onClick={o}>
                      <span className="material-symbols-outlined text-icon-md text-secondary">delete</span>
                      <span>{t("Supprimer")}</span>
                    </button>
                  )}
                />
              )}
              {a && a.etat === "active" && (
                <SaisirMesureKri
                  kri={kri}
                  declencheur={(o) => (
                    <button type="button" className={BOUTON_PRINCIPAL} onClick={o}>
                      <span className="material-symbols-outlined text-icon-md">edit_note</span>
                      <span>{t("Saisir une mesure")}</span>
                    </button>
                  )}
                />
              )}
              {!a && (
                <ToastButton toast={t("Saisir une mesure")} toastDescription={t("La saisie des mesures sera bientôt disponible.")} toastTone="info" className={BOUTON_PRINCIPAL}>
                  <span className="material-symbols-outlined text-icon-md">edit_note</span>
                  <span>{t("Saisir une mesure")}</span>
                </ToastButton>
              )}
            </div>
          </div>
          <BarreOnglets onglets={onglets} />
        </div>
      </PageBand>

      <PageBody className="gap-space-lg lg:px-space-3xl">
        {brouillon && (
          <div className="flex flex-wrap items-center gap-space-md rounded-2xl border border-warning-line bg-warning-tint px-space-lg py-space-md">
            <span aria-hidden className="material-symbols-outlined text-icon-lg text-warning">
              pending_actions
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-body-md font-semibold text-ink">{t("Seuils à approuver avant la première mesure")}</p>
              <p className="text-body-sm text-on-surface-variant">{t("L’approbation doit venir d’une autre personne que l’auteur des seuils.")}</p>
            </div>
            <VersOnglet id="seuils" className={LIEN}>
              {t("Voir les seuils")}
              <span aria-hidden className="material-symbols-outlined text-icon-sm">
                arrow_forward
              </span>
            </VersOnglet>
          </div>
        )}

        <PanneauOnglet id="ensemble">
          <VueEnsemble kri={kri} periodes={periodes} brouillon={brouillon} actif={actif} />
        </PanneauOnglet>
        <PanneauOnglet id="historique">
          <Historique kri={kri} liste={liste} brouillon={brouillon} />
        </PanneauOnglet>
        <PanneauOnglet id="calcul">
          <Calcul kri={kri} responsables={responsables} />
        </PanneauOnglet>
        <PanneauOnglet id="seuils">
          <Seuils kri={kri} versions={versions} brouillon={brouillon} />
        </PanneauOnglet>
      </PageBody>
    </FicheAOnglets>
  );
}

function VueEnsemble({ kri, periodes, brouillon, actif }: { kri: KriDetaille; periodes: string[]; brouillon: boolean; actif: boolean }) {
  const t = useT();
  const mesure = kri.historique.length > 0;
  const s = STATUT_KRI[kri.statut];
  const prochaine = kri.api?.prochainePeriode ? dateFr(kri.api.prochainePeriode) : null;
  const retard = mesure && (!kri.aTemps || kri.statut === "non-mesure");
  const defavorable = kri.variation !== 0 && kri.variation > 0 === (kri.sens === "hausse");
  const etiquettes = kri.api ? kri.api.periodes : periodes.slice(-kri.historique.length);
  return (
    <>
      <div className="grid grid-cols-1 gap-space-lg md:grid-cols-3">
        <section className={CARTE}>
          <h2 className="text-caption font-semibold tracking-wider text-outline uppercase">{t("Dernière mesure")}</h2>
          {mesure ? (
            <>
              <div className="mt-space-xs flex flex-wrap items-baseline gap-space-sm">
                <span className={cn("text-headline-lg font-bold tabular", kri.statut === "alerte" ? "text-error" : "text-ink")}>{formatValeurKri(kri.valeur, kri.unite)}</span>
                <Badge tone={s.ton} size="sm">
                  {t(s.libelle)}
                </Badge>
              </div>
              <p className="mt-0.5 text-caption text-on-surface-variant tabular">
                {kri.historique.length > 1 &&
                  (kri.variation === 0 ? (
                    t("Stable")
                  ) : (
                    <span className={defavorable ? "font-semibold text-error" : "font-semibold text-secondary"}>
                      {kri.variation > 0 ? "+" : "−"}
                      {formatNombre(Math.abs(kri.variation))} %
                    </span>
                  ))}
                {kri.historique.length > 1 && " · "}
                {t("période close le {d}", { d: kri.derniereMesure })}
              </p>
            </>
          ) : (
            <p className="mt-space-xs text-headline-sm font-semibold text-outline">{t("Non mesuré")}</p>
          )}
        </section>
        <section className={cn(CARTE, !actif && "bg-surface-container-low")}>
          <h2 className="text-caption font-semibold tracking-wider text-outline uppercase">{t("Prochaine mesure")}</h2>
          <p className={cn("mt-space-xs flex items-center gap-1.5 text-body-lg font-bold", retard ? "text-error" : actif ? "text-forest-darker" : "text-on-surface-variant")}>
            <span aria-hidden className="material-symbols-outlined text-icon-md">
              {brouillon ? "lock" : retard ? "schedule" : "event"}
            </span>
            {brouillon ? t("Saisie bloquée") : !actif ? t("Plus mesuré") : retard ? t("En retard") : (prochaine ?? t("À la fin de la période"))}
          </p>
          <p className="mt-0.5 text-caption text-on-surface-variant">
            {t(kri.frequence)} · {t("par {nom}", { nom: kri.proprietaire.nom })}
            {brouillon && ` · ${t("en attente de l’approbation des seuils")}`}
          </p>
        </section>
        <section className={CARTE}>
          <h2 className="text-caption font-semibold tracking-wider text-outline uppercase">{t("Risque surveillé")}</h2>
          {kri.risqueId ? (
            <>
              <p className="mt-space-xs line-clamp-2 text-body-sm font-semibold text-ink">{kri.risqueLibelle}</p>
              <div className="mt-space-xs flex items-center gap-space-sm">
                <span className="font-mono text-caption text-outline">{kri.risqueReference ?? kri.risqueId}</span>
                <Link href={`/risques/${kri.risqueId}`} className={cn(LIEN, "ml-auto")}>
                  {t("Ouvrir")}
                  <span aria-hidden className="material-symbols-outlined text-icon-sm">
                    arrow_forward
                  </span>
                </Link>
              </div>
            </>
          ) : (
            <p className="mt-space-xs text-body-sm text-on-surface-variant">{t("Aucun risque lié.")}</p>
          )}
        </section>
      </div>

      <section className={CARTE}>
        <h2 className={TITRE}>{t("Évolution")}</h2>
        {kri.historique.length > 1 ? (
          <>
            <div className="mt-space-md rounded-xl bg-surface-container-low/50 p-space-md">
              <CourbeKri valeurs={kri.historique} kri={kri} statut={kri.statut} grand />
              <div className="mt-space-xs flex justify-between text-caption text-outline tabular">
                {etiquettes.map((p, i) => (
                  <span key={`${p}-${i}`}>{p}</span>
                ))}
              </div>
            </div>
            <div className="mt-space-sm flex flex-wrap items-center gap-space-md text-caption tabular">
              <span className="text-error">{t("╌ Limite {s} {v}", { s: sensSeuil(kri), v: formatValeurKri(kri.seuilAlerte, kri.unite) })}</span>
              <span className="text-warning">{t("┄ Vigilance {s} {v}", { s: sensSeuil(kri), v: formatValeurKri(kri.seuilVigilance, kri.unite) })}</span>
              <span className="text-on-surface-variant">{kri.sens === "hausse" ? t("Une hausse est défavorable") : t("Une baisse est défavorable")}</span>
              <VersOnglet id="historique" className={cn(LIEN, "ml-auto")}>
                {t("Voir l’historique")}
                <span aria-hidden className="material-symbols-outlined text-icon-sm">
                  arrow_forward
                </span>
              </VersOnglet>
            </div>
          </>
        ) : (
          <div className="mt-space-md flex h-48 flex-col items-center justify-center gap-space-xs rounded-xl bg-surface-container-low text-body-sm text-on-surface-variant">
            <span aria-hidden className="material-symbols-outlined text-icon-xl text-outline">
              show_chart
            </span>
            {mesure ? t("La courbe apparaîtra à la deuxième mesure.") : t("La courbe apparaîtra à la première mesure.")}
          </div>
        )}
      </section>
    </>
  );
}

const FILTRES: (StatutKri | "")[] = ["", "normal", "vigilance", "alerte", "non-mesure"];

function Historique({ kri, liste, brouillon }: { kri: KriDetaille; liste: Ligne[]; brouillon: boolean }) {
  const t = useT();
  const [filtre, setFiltre] = useState<StatutKri | "">("");
  const visibles = liste.filter((l) => !filtre || l.statut === filtre);
  const corrigeable = kri.api?.etat === "active";
  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-surface-container-lowest">
      <div className="flex flex-wrap items-center gap-space-sm border-b border-surface-container px-space-md py-space-sm">
        {FILTRES.filter((f) => !f || f !== "non-mesure" || liste.some((l) => l.statut === "non-mesure")).map((f) => (
          <button
            key={f || "toutes"}
            type="button"
            aria-pressed={filtre === f}
            onClick={() => setFiltre(f)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full border px-space-sm text-body-sm font-semibold transition-colors",
              filtre === f ? "border-primary-container bg-primary-container text-on-primary" : "border-line bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low",
            )}
          >
            {f ? t(STATUT_KRI[f].libelle) : t("Toutes")}
            <span className="opacity-75 tabular">{f ? liste.filter((l) => l.statut === f).length : liste.length}</span>
          </button>
        ))}
      </div>
      {liste.length === 0 ? (
        <p className="px-space-md py-space-xl text-center text-body-sm text-on-surface-variant">
          {brouillon ? t("Aucune mesure saisie. La saisie s’ouvre une fois les seuils approuvés.") : t("Aucune mesure saisie.")}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-surface-container text-caption font-semibold tracking-wider text-outline uppercase">
                <th scope="col" className="px-space-md py-space-sm">
                  {t("Période")}
                </th>
                <th scope="col" className="px-space-md py-space-sm text-right">
                  {t("Valeur")}
                </th>
                <th scope="col" className="px-space-md py-space-sm">
                  {t("Statut")}
                </th>
                <th scope="col" className="px-space-md py-space-sm">
                  {t("Commentaire")}
                </th>
                <th scope="col" className="px-space-md py-space-sm">
                  {t("Saisie par")}
                </th>
                {corrigeable && <th scope="col" className="px-space-md py-space-sm" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container text-body-sm text-on-surface">
              {visibles.map((l) => (
                <tr key={l.cle}>
                  <td className="px-space-md py-space-sm tabular">{l.periode}</td>
                  <td className="px-space-md py-space-sm text-right font-bold tabular">
                    {l.valeur === null ? "–" : formatValeurKri(l.valeur, kri.unite)}
                    {l.corrigee && (
                      <span className="ml-1 align-middle">
                        <Badge tone="muted" size="xs">
                          {t("corrigée")}
                        </Badge>
                      </span>
                    )}
                  </td>
                  <td className="px-space-md py-space-sm">
                    <Badge tone={STATUT_KRI[l.statut].ton} size="sm">
                      {t(STATUT_KRI[l.statut].libelle)}
                    </Badge>
                  </td>
                  <td className="max-w-md px-space-md py-space-sm text-caption text-on-surface-variant">{l.commentaire || "—"}</td>
                  <td className="px-space-md py-space-sm text-caption">{l.saisiePar}</td>
                  {corrigeable && (
                    <td className="px-space-md py-space-sm text-right">
                      {l.mesure && l.valeur !== null && l.mesure.id && (
                        <CorrigerMesureKri
                          kri={kri}
                          mesure={l.mesure}
                          declencheur={(o) => (
                            <button type="button" className={LIEN} onClick={o}>
                              {t("Corriger")}
                            </button>
                          )}
                        />
                      )}
                    </td>
                  )}
                </tr>
              ))}
              {visibles.length === 0 && (
                <tr>
                  <td colSpan={corrigeable ? 6 : 5} className="px-space-md py-space-xl text-center text-caption text-outline">
                    {t("Aucune mesure avec ce statut.")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      <p className="border-t border-surface-container px-space-md py-space-sm text-caption text-on-surface-variant">
        {t("Une correction garde la valeur d’origine dans la piste d’audit ; un commentaire est obligatoire si la valeur corrigée est Rouge ou hors plage.")}
      </p>
    </section>
  );
}

function Calcul({ kri, responsables }: { kri: KriDetaille; responsables: { value: string; label: string }[] }) {
  const t = useT();
  const formule = kri.api ? kri.api.valeurs.formula : (kri.commentaire ?? "");
  const plage = kri.api?.plage;
  const modifiable = kri.api && kri.api.etat !== "archived";
  const details = [
    [t("Unité et sens"), kri.unite || t("Sans unité"), kri.sens === "hausse" ? t("Une hausse est défavorable") : t("Une baisse est défavorable")],
    [
      t("Plage attendue"),
      plage ? t("{min} à {max}", { min: plage.min ?? "–", max: plage.max ?? "–" }) + (kri.unite ? ` ${kri.unite}` : "") : t("Non définie"),
      plage ? t("Hors plage : confirmation à la saisie") : t("Aucun contrôle de plage à la saisie"),
    ],
    [t("Source"), kri.source, kri.api ? t("Saisie manuelle") : t(kri.collecte)],
  ];
  return (
    <div className="grid grid-cols-1 items-start gap-space-lg xl:grid-cols-[minmax(0,1fr)_24rem]">
      <section className={CARTE}>
        <div className="flex items-baseline justify-between gap-space-sm">
          <h2 className={TITRE}>{t("Formule")}</h2>
          {modifiable && (
            <ModifierKri
              kri={kri}
              responsables={responsables}
              declencheur={(o) => (
                <button type="button" className={LIEN} onClick={o}>
                  <span aria-hidden className="material-symbols-outlined text-icon-sm">
                    edit
                  </span>
                  {t("Modifier")}
                </button>
              )}
            />
          )}
        </div>
        <p className={cn("mt-space-md rounded-xl bg-surface-container-low px-space-lg py-space-md text-body-md", formule ? "font-semibold text-ink" : "text-on-surface-variant")}>
          {formule || t("Aucune formule documentée.")}
        </p>
        <dl className="mt-space-lg grid grid-cols-1 gap-space-md sm:grid-cols-3">
          {details.map(([terme, valeur, note]) => (
            <div key={terme}>
              <dt className="text-caption text-outline">{terme}</dt>
              <dd className="mt-0.5 text-body-sm font-semibold text-ink tabular">{valeur}</dd>
              <dd className="mt-0.5 text-caption text-on-surface-variant">{note}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className={CARTE}>
        <h2 className="text-body-md font-semibold text-ink">{t("Bon à savoir")}</h2>
        <ul className="mt-space-sm list-disc space-y-space-xs pl-space-md text-body-sm text-on-surface-variant">
          <li>{t("Modifier la formule ou la source ne change pas les seuils : ils se changent dans l’onglet Seuils, par une nouvelle version approuvée.")}</li>
          <li>{t("Une valeur hors de la plage attendue doit être confirmée à la saisie.")}</li>
          <li>{t("Chaque modification est tracée dans la piste d’audit.")}</li>
        </ul>
      </section>
    </div>
  );
}

const STATUT_VERSION: Record<VersionSeuilsKri["statut"], { libelle: string; ton: "success" | "warning" | "muted" | "danger" | "info" }> = {
  draft: { libelle: "À approuver", ton: "warning" },
  "awaiting-approval": { libelle: "Seconde approbation attendue", ton: "warning" },
  scheduled: { libelle: "Programmée", ton: "info" },
  active: { libelle: "En vigueur", ton: "success" },
  superseded: { libelle: "Remplacée", ton: "muted" },
  rejected: { libelle: "Refusée", ton: "danger" },
};

function Seuils({ kri, versions, brouillon }: { kri: KriDetaille; versions: VersionSeuilsKri[]; brouillon: boolean }) {
  const t = useT();
  const a = kri.api;
  const v = kri.seuilVigilance;
  const l = kri.seuilAlerte;
  const hausse = kri.sens === "hausse";
  const courante = brouillon ? versions.find((x) => x.statut === "draft" || x.statut === "awaiting-approval") : versions.find((x) => x.statut === "active");
  const numero = courante?.version ?? a?.versionSeuils ?? null;
  const max = Math.max(hausse ? l * 1.4 : v * 1.4, 1);
  const zones = hausse
    ? [
        { largeur: v, fond: "bg-risk-faible" },
        { largeur: l - v, fond: "bg-risk-modere" },
        { largeur: max - l, fond: "bg-error-container" },
      ]
    : [
        { largeur: l, fond: "bg-error-container" },
        { largeur: v - l, fond: "bg-risk-modere" },
        { largeur: max - v, fond: "bg-risk-faible" },
      ];
  const position = (x: number) => `${Math.min(Math.max((x / max) * 100, 0), 100)}%`;
  const sens = sensSeuil(kri);
  const contraire = hausse ? "<" : ">";
  const tuiles = [
    { libelle: t("Dans la tolérance"), valeur: `${contraire} ${formatValeurKri(v, kri.unite)}`, fond: "bg-forest-tint", texte: "text-secondary" },
    { libelle: t("Vigilance (Orange)"), valeur: `${sens} ${formatValeurKri(v, kri.unite)}`, fond: "bg-warning-tint", texte: "text-warning" },
    { libelle: t("Limite (Rouge)"), valeur: `${sens} ${formatValeurKri(l, kri.unite)}`, fond: "bg-error-container/30", texte: "text-error" },
  ];
  const etat = brouillon ? STATUT_VERSION[courante?.statut ?? "draft"] : STATUT_VERSION.active;
  return (
    <div className="grid grid-cols-1 items-start gap-space-lg xl:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="flex flex-col gap-space-lg">
        <section className={cn(CARTE, brouillon && "border-warning-line")}>
          <div className="flex flex-wrap items-center gap-space-sm">
            <h2 className={cn(TITRE, "flex-1")}>
              {numero ? t("Version {n}", { n: numero }) : t("Seuils")} · {brouillon ? t("proposée") : t("en vigueur")}
            </h2>
            <Badge tone={etat.ton} size="sm">
              {t(etat.libelle)}
            </Badge>
          </div>
          <div className="mt-space-lg flex h-3 overflow-hidden rounded-full" aria-hidden>
            {zones.map((z, i) => (
              <span key={i} className={z.fond} style={{ flex: Math.max(z.largeur, 0) }} />
            ))}
          </div>
          <div className="relative mt-1 h-5 text-caption text-on-surface-variant tabular" aria-hidden>
            <span className="absolute left-0">{formatNombre(0)}</span>
            <span className="absolute -translate-x-1/2 font-bold text-warning" style={{ left: position(v) }}>
              {formatNombre(v)}
            </span>
            <span className="absolute -translate-x-1/2 font-bold text-error" style={{ left: position(l) }}>
              {formatNombre(l)}
            </span>
          </div>
          <dl className="mt-space-sm grid grid-cols-1 gap-space-sm sm:grid-cols-3">
            {tuiles.map((x) => (
              <div key={x.libelle} className={cn("rounded-xl px-space-md py-space-sm", x.fond)}>
                <dt className={cn("text-caption font-semibold", x.texte)}>{x.libelle}</dt>
                <dd className="text-body-lg font-bold text-ink tabular">{x.valeur}</dd>
              </div>
            ))}
          </dl>
          {courante && (
            <p className="mt-space-sm text-caption text-on-surface-variant">
              {brouillon
                ? t("Proposée par {auteur}{effet}. L’approbation doit venir d’une autre personne.", {
                    auteur: courante.auteur,
                    effet: courante.effet ? t(", avec effet au {d}", { d: courante.effet }) : "",
                  })
                : t("Proposée par {auteur}, approuvée par {approbateurs}{effet}.", {
                    auteur: courante.auteur,
                    approbateurs: courante.approbateurs || "–",
                    effet: courante.effet ? t(", en vigueur depuis le {d}", { d: courante.effet }) : "",
                  })}
            </p>
          )}
          {a && brouillon && (
            <div className="mt-space-md flex flex-wrap gap-space-sm">
              <ApprouverSeuilsKri
                kri={kri}
                declencheur={(o) => (
                  <button type="button" className={BOUTON_PRINCIPAL} onClick={o}>
                    <span className="material-symbols-outlined text-icon-md">verified</span>
                    <span>{t("Approuver les seuils")}</span>
                  </button>
                )}
              />
              <RefuserSeuilsKri
                kri={kri}
                declencheur={(o) => (
                  <button type="button" className={PETIT_BOUTON} onClick={o}>
                    {t("Refuser")}
                  </button>
                )}
              />
            </div>
          )}
        </section>

        {versions.length > 0 && (
          <section className="overflow-hidden rounded-2xl border border-line bg-surface-container-lowest">
            <h2 className={cn(TITRE, "px-space-lg pt-space-md pb-space-sm")}>{t("Versions")}</h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-y border-surface-container text-caption font-semibold tracking-wider text-outline uppercase">
                    <th scope="col" className="px-space-md py-space-sm">
                      {t("Version")}
                    </th>
                    <th scope="col" className="px-space-md py-space-sm">
                      {t("Vigilance")}
                    </th>
                    <th scope="col" className="px-space-md py-space-sm">
                      {t("Limite")}
                    </th>
                    <th scope="col" className="px-space-md py-space-sm">
                      {t("Statut")}
                    </th>
                    <th scope="col" className="px-space-md py-space-sm">
                      {t("Proposée par")}
                    </th>
                    <th scope="col" className="px-space-md py-space-sm">
                      {t("Approuvée par")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container text-body-sm text-on-surface">
                  {versions.map((x) => (
                    <tr key={x.version}>
                      <td className="px-space-md py-space-sm font-semibold">{x.version}</td>
                      <td className="px-space-md py-space-sm tabular">{x.orange === null ? "–" : `${sens} ${formatValeurKri(x.orange, kri.unite)}`}</td>
                      <td className="px-space-md py-space-sm tabular">{x.rouge === null ? "–" : `${sens} ${formatValeurKri(x.rouge, kri.unite)}`}</td>
                      <td className="px-space-md py-space-sm">
                        <Badge tone={STATUT_VERSION[x.statut].ton} size="sm">
                          {t(STATUT_VERSION[x.statut].libelle)}
                        </Badge>
                        {x.statut === "rejected" && x.motifRefus && <p className="mt-0.5 text-caption text-on-surface-variant">{x.motifRefus}</p>}
                      </td>
                      <td className="px-space-md py-space-sm text-caption">{x.auteur}</td>
                      <td className="px-space-md py-space-sm text-caption">{x.approbateurs || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      <section className={CARTE}>
        <h2 className="text-body-md font-semibold text-ink">{t("Changer les seuils")}</h2>
        <p className="mt-space-xs text-body-sm text-on-surface-variant">
          {t("Un changement crée une nouvelle version. Elle s’applique dès son approbation par une autre personne, ou à la date d’effet choisie. Les mesures passées gardent leur statut.")}
        </p>
        {a?.etat === "active" && (
          <div className="mt-space-md">
            <ProposerSeuilsKri
              kri={kri}
              declencheur={(o) => (
                <button type="button" className={PETIT_BOUTON} onClick={o}>
                  <span aria-hidden className="material-symbols-outlined text-icon-md">
                    tune
                  </span>
                  {t("Proposer de nouveaux seuils")}
                </button>
              )}
            />
          </div>
        )}
      </section>
    </div>
  );
}
