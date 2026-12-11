"use client";

import { startTransition, useActionState, useState, useTransition, type FormEvent } from "react";
import { Badge, type BadgeTone, Button, Drawer, Field, Icon, Input, Select, useToast } from "@/components/ui";
import type { CockpitReel } from "@/lib/api/tableau-de-bord-reel";
import { cn } from "@/lib/cn";
import { Motif, Operation, PETIT_BOUTON_OPERATION, type EtatOperation } from "@/features/risques/operation";
import {
  apercuRecalcul,
  appliquerFiltre,
  approuverRecalcul,
  comparerInstantanes,
  enregistrerFiltre,
  enregistrerVue,
  lireDetailIndicateur,
  lireInstantane,
  nouvelleVersionIndicateur,
  reinitialiserVue,
  supprimerFiltre,
  type ApercuRecalcul,
  type Comparaison,
  type ContenuInstantane,
  type DetailIndicateur,
  type PointIndicateur,
} from "./actions-pilotage";
import { useT } from "@/i18n/client";

const CARTE = "rounded-xl bg-surface-container-lowest p-space-xl shadow-xs";
const SOUS_TITRE = "font-label-md text-label-md font-semibold text-primary";
const ERREUR = "rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container";

const STATUT: Record<string, { libelle: string; ton: BadgeTone }> = {
  green: { libelle: "Vert", ton: "success" },
  amber: { libelle: "Orange", ton: "warning" },
  red: { libelle: "Rouge", ton: "danger" },
};
const statut = (s: string) => STATUT[s] ?? { libelle: "Non mesuré", ton: "muted" as BadgeTone };

const ROLES = [
  { value: "", label: "Personne (filtre personnel)" },
  { value: "compliance-officer", label: "Responsables conformité" },
  { value: "auditor", label: "Auditeurs" },
  { value: "internal-controller", label: "Contrôleurs internes" },
  { value: "contributor", label: "Contributeurs" },
];
const libelleRole = (r: string) => ROLES.find((x) => x.value === r)?.label ?? r;

const DECLENCHEUR: Record<string, string> = { monthly: "Fin de mois", closure: "Clôture de campagne", freeze: "Figeage de rapport", report: "Figeage de rapport" };

/** « 2026-11-26 » → « 26/11/2026 » ; horodatage ISO → date locale. */
function jour(s: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s.split("-").reverse().join("/");
  const d = new Date(s);
  return s && !Number.isNaN(d.getTime()) ? d.toLocaleDateString("fr-FR") : s;
}
const valeur = (v: number | null | undefined, unite = "") => (v === null || v === undefined ? "–" : `${Number.isInteger(v) ? v : v.toFixed(1).replace(".", ",")}${unite === "%" ? " %" : ""}`);

function Erreur({ texte }: { texte?: string }) {
  return texte ? (
    <p role="alert" className={ERREUR}>
      {texte}
    </p>
  ) : null;
}

/** Courbe mensuelle en barres ; un mois sans instantané reste un trou (jamais interpolé). */
function Courbe({ points, unite }: { points: PointIndicateur[]; unite: string }) {
  const t = useT();
  const max = Math.max(1, ...points.map((p) => p.valeur ?? 0));
  const traces = points.filter((p) => !p.trou && p.valeur !== null).length;
  return (
    <div className="flex flex-col gap-space-xs">
      <div
        className="flex h-28 items-end gap-1 rounded-lg bg-surface-container-low p-space-sm"
        role="img"
        aria-label={t("Courbe sur {length} mois, {traces} point(s) mesuré(s)", { length: points.length, traces })}
      >
        {points.map((p) => (
          <div key={p.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${jour(p.date)} : ${p.trou ? "pas d’instantané" : valeur(p.valeur, unite)}`}>
            {p.trou || p.valeur === null ? (
              <span className="h-full w-full rounded-sm border border-dashed border-outline-variant/60" />
            ) : (
              <span
                className={cn("w-full rounded-sm", p.statut === "red" ? "bg-error" : p.statut === "amber" ? "bg-warning" : "bg-secondary")}
                style={{ height: `${Math.max(4, ((p.valeur ?? 0) / max) * 100)}%` }}
              />
            )}
          </div>
        ))}
      </div>
      <p className="text-mini text-on-surface-variant">
        {points.length ? `${jour(points[0].date)} → ${jour(points.at(-1)!.date)}` : ""}{" "}
        {t("• {traces} mois mesuré(s) sur {length} ; cases en pointillé : aucun instantané ce mois-là.", { traces, length: points.length })}
      </p>
    </div>
  );
}

/** Bouton « Détail » d’un indicateur et sa fiche : courbe, historique, enregistrements, versions, comparaison, recalcul. */
export function DetailIndicateurApi({ cle, libelle, cockpit }: { cle: string; libelle: string; cockpit: CockpitReel }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const [detail, setDetail] = useState<DetailIndicateur | null>(null);
  const [chargement, charger] = useTransition();
  const lire = (page = 1) =>
    charger(async () => {
      setDetail(await lireDetailIndicateur(cle, cockpit.entityId, page));
    });
  const ouvrir = () => {
    setOuvert(true);
    lire();
  };
  const v = detail?.versions[0];
  return (
    <>
      <button type="button" onClick={ouvrir} className="flex items-center gap-1 self-start text-mini font-semibold text-primary-container hover:underline">
        <Icon name="query_stats" size="xs" />
        {t("Détail")}
      </button>
      <Drawer
        open={ouvert}
        onClose={() => setOuvert(false)}
        width="max-w-3xl"
        title={detail?.libelle ?? libelle}
        description={t("Indicateur {cle}{v2}", { cle, v2: v ? ` • version ${v.version}` : "" })}
      >
        {!detail ? (
          <div aria-busy="true" className="h-64 animate-pulse rounded-xl bg-surface-container" />
        ) : (
          <div className={cn("flex flex-col gap-space-xl", chargement && "opacity-60")}>
            <Erreur texte={detail.erreur} />

            <section className="flex flex-col gap-space-sm">
              <h3 className={SOUS_TITRE}>{t("Courbe mensuelle (instantanés)")}</h3>
              <Courbe points={detail.courbe} unite={detail.unite} />
            </section>

            <section className="flex flex-col gap-space-sm">
              <h3 className={SOUS_TITRE}>{t("Mesures des 90 derniers jours")}</h3>
              {detail.historique.length === 0 ? (
                <p className="text-body-sm text-on-surface-variant">{t("Aucune mesure sur la période.")}</p>
              ) : (
                <div className="max-h-56 overflow-y-auto rounded-lg bg-surface-container-low">
                  <table className="w-full text-body-sm">
                    <thead className="sticky top-0 bg-surface-container-low text-left text-mini text-on-surface-variant">
                      <tr>
                        <th className="p-space-sm">{t("Date")}</th>
                        <th className="p-space-sm">{t("Valeur")}</th>
                        <th className="p-space-sm">{t("Statut")}</th>
                        <th className="p-space-sm">{t("Version")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detail.historique.map((p) => (
                        <tr key={p.date} className="border-t border-outline-variant/30">
                          <td className="p-space-sm font-mono tabular">{jour(p.date)}</td>
                          <td className="p-space-sm font-mono font-semibold tabular">{valeur(p.valeur, detail.unite)}</td>
                          <td className="p-space-sm">
                            <Badge tone={statut(p.statut).ton} size="xs">
                              {t(statut(p.statut).libelle)}
                            </Badge>
                          </td>
                          <td className="p-space-sm font-mono tabular">v{p.version ?? "–"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="flex flex-col gap-space-sm">
              <h3 className={SOUS_TITRE}>{t("Enregistrements qui composent la valeur ({total})", { total: detail.enregistrements.total })}</h3>
              {detail.enregistrements.lignes.length === 0 ? (
                <p className="text-body-sm text-on-surface-variant">{t("Aucun enregistrement à la dernière mesure.")}</p>
              ) : (
                <ul className="flex flex-col gap-1">
                  {detail.enregistrements.lignes.map((l, i) => (
                    <li key={`${l.reference}-${i}`} className="flex flex-wrap items-baseline justify-between gap-2 rounded-lg bg-surface-container-low p-space-sm text-body-sm">
                      <span className="text-on-surface">
                        <span className="font-mono text-caption text-outline">{l.reference}</span> {l.libelle !== l.reference && l.libelle}
                      </span>
                      <span className="text-mini text-on-surface-variant">{l.detail}</span>
                    </li>
                  ))}
                </ul>
              )}
              {detail.enregistrements.pages > 1 && (
                <div className="flex items-center justify-end gap-space-sm text-caption">
                  <Button type="button" size="sm" variant="ghost" disabled={detail.enregistrements.page <= 1 || chargement} onClick={() => lire(detail.enregistrements.page - 1)}>
                    {t("Précédents")}
                  </Button>
                  <span className="tabular">
                    {detail.enregistrements.page} / {detail.enregistrements.pages}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={detail.enregistrements.page >= detail.enregistrements.pages || chargement}
                    onClick={() => lire(detail.enregistrements.page + 1)}
                  >
                    {t("Suivants")}
                  </Button>
                </div>
              )}
            </section>

            <section className="flex flex-col gap-space-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className={SOUS_TITRE}>{t("Versions de la formule")}</h3>
                <Operation
                  declencheur={(o) => (
                    <button type="button" onClick={o} className={PETIT_BOUTON_OPERATION}>
                      <Icon name="tune" size="sm" />
                      Nouvelle version
                    </button>
                  )}
                  titre={t("Nouvelle version de l’indicateur")}
                  description={t("Sens de lecture et seuils ; les mesures passées gardent leur version.")}
                  action={async (e, f) => {
                    const r = await nouvelleVersionIndicateur(e, f);
                    if (r.ok) lire();
                    return r;
                  }}
                  caches={{ key: cle }}
                  envoi={t("Enregistrer la version")}
                  iconeEnvoi="save"
                  toast={t("Indicateur modifié")}
                >
                  <NouvelleVersion sens={v?.sens === "up" ? "up" : "down"} vert={v?.vert ?? 0} rouge={v?.rouge ?? 5} unite={detail.unite} />
                </Operation>
              </div>
              <ul className="flex flex-col gap-1">
                {detail.versions.map((x) => (
                  <li key={x.version} className="flex flex-wrap items-baseline gap-2 rounded-lg bg-surface-container-low p-space-sm text-body-sm">
                    <span className="font-mono font-semibold tabular">v{x.version}</span>
                    <span className="text-on-surface">
                      {x.sens === "up" ? t("Plus haut est meilleur") : t("Plus bas est meilleur")} {t("• vert {valeur} • rouge {valeur_}", { valeur: valeur(x.vert), valeur_: valeur(x.rouge) })}
                    </span>
                    <span className="text-mini text-on-surface-variant">
                      {jour(x.le)}
                      {x.motif && ` · ${x.motif}`}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <ComparerInstantanes cle={cle} instantanes={cockpit.instantanes} unite={detail.unite} />
            <Recalcul cle={cle} />
          </div>
        )}
      </Drawer>
    </>
  );
}

function NouvelleVersion({ sens: initial, vert, rouge, unite }: { sens: "up" | "down"; vert: number; rouge: number; unite: string }) {
  const t = useT();
  const [sens, setSens] = useState(initial);
  const u = unite === "%" ? "%" : "nombre";
  return (
    <>
      <Field label={t("Sens de lecture")} htmlFor="nv-sens">
        <Select
          id="nv-sens"
          name="direction"
          value={sens}
          onChange={(e) => setSens(e.target.value === "up" ? "up" : "down")}
          options={[
            { value: "down", label: t("Plus bas est meilleur") },
            { value: "up", label: t("Plus haut est meilleur") },
          ]}
        />
      </Field>
      <div className="grid grid-cols-2 gap-space-md">
        <Field label={t("Seuil vert ({u})", { u })} required htmlFor="nv-vert">
          <Input id="nv-vert" name="green" type="number" step="any" required defaultValue={vert} className="w-full" />
        </Field>
        <Field label={t("Seuil rouge ({u})", { u })} required htmlFor="nv-rouge">
          <Input id="nv-rouge" name="red" type="number" step="any" required defaultValue={rouge} className="w-full" />
        </Field>
      </div>
      <Motif id="nv-motif" />
    </>
  );
}

/** Comparer l’indicateur entre deux instantanés (périmètre réel ou constant). */
function ComparerInstantanes({ cle, instantanes, unite }: { cle: string; instantanes: CockpitReel["instantanes"]; unite: string }) {
  const t = useT();
  const dates = [...new Set(instantanes.map((s) => s.date))].sort();
  const [d1, setD1] = useState(dates[0] ?? "");
  const [d2, setD2] = useState(dates.at(-1) ?? "");
  const [mode, setMode] = useState<"real" | "constant">("real");
  const [resultat, setResultat] = useState<Comparaison | null>(null);
  const [enCours, lancer] = useTransition();
  const options = dates.map((d) => ({ value: d, label: jour(d) }));
  return (
    <section className="flex flex-col gap-space-sm">
      <h3 className={SOUS_TITRE}>{t("Comparer deux instantanés")}</h3>
      {dates.length === 0 ? (
        <p className="text-body-sm text-on-surface-variant">{t("Aucun instantané : ils sont pris en fin de mois, à la clôture d’une campagne de revue et au figeage d’un rapport.")}</p>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-space-sm sm:grid-cols-4 sm:items-end">
            <Field label={t("Du")} htmlFor={`cmp-d1-${cle}`}>
              <Select id={`cmp-d1-${cle}`} value={d1} onChange={(e) => setD1(e.target.value)} options={options} className="w-full" />
            </Field>
            <Field label={t("Au")} htmlFor={`cmp-d2-${cle}`}>
              <Select id={`cmp-d2-${cle}`} value={d2} onChange={(e) => setD2(e.target.value)} options={options} className="w-full" />
            </Field>
            <Field label={t("Périmètre")} htmlFor={`cmp-mode-${cle}`}>
              <Select
                id={`cmp-mode-${cle}`}
                value={mode}
                onChange={(e) => setMode(e.target.value === "constant" ? "constant" : "real")}
                options={[
                  { value: "real", label: t("Réel") },
                  { value: "constant", label: t("Constant") },
                ]}
                className="w-full"
              />
            </Field>
            <Button type="button" variant="secondary" icon="compare_arrows" disabled={enCours} onClick={() => lancer(async () => setResultat(await comparerInstantanes(cle, d1, d2, mode)))}>
              {enCours ? t("Comparaison…") : t("Comparer")}
            </Button>
          </div>
          {resultat?.erreur && <Erreur texte={resultat.erreur} />}
          {resultat && !resultat.erreur && (
            <div className="grid grid-cols-3 gap-space-sm rounded-lg bg-surface-container-low p-space-md text-center">
              <div>
                <p className="text-mini text-on-surface-variant">{jour(resultat.d1?.date ?? d1)}</p>
                <p className="font-mono text-headline-sm font-bold tabular">{valeur(resultat.d1?.valeur, unite)}</p>
              </div>
              <div>
                <p className="text-mini text-on-surface-variant">{jour(resultat.d2?.date ?? d2)}</p>
                <p className="font-mono text-headline-sm font-bold tabular">{valeur(resultat.d2?.valeur, unite)}</p>
              </div>
              <div>
                <p className="text-mini text-on-surface-variant">{t("Écart")}</p>
                <p className="font-mono text-headline-sm font-bold tabular">
                  {resultat.comparable === false ? t("Non comparable") : valeur(resultat.ecart)}
                  {resultat.ecartRelatif !== null && resultat.ecartRelatif !== undefined && resultat.comparable !== false && (
                    <span className="ml-1 text-caption font-medium text-on-surface-variant">({valeur(resultat.ecartRelatif * (Math.abs(resultat.ecartRelatif) <= 1 ? 100 : 1), "%")})</span>
                  )}
                </p>
              </div>
              {resultat.note && <p className="col-span-3 text-mini text-on-surface-variant">{t(resultat.note)}</p>}
            </div>
          )}
        </>
      )}
    </section>
  );
}

/** Aperçu du recalcul de l’historique ; l’approbation revient à une autre personne, avec MFA. */
function Recalcul({ cle }: { cle: string }) {
  const t = useT();
  const [apercu, setApercu] = useState<ApercuRecalcul | null>(null);
  const [enCours, lancer] = useTransition();
  return (
    <section className="flex flex-col gap-space-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className={SOUS_TITRE}>{t("Recalcul de l’historique")}</h3>
        <button type="button" className={PETIT_BOUTON_OPERATION} disabled={enCours} onClick={() => lancer(async () => setApercu(await apercuRecalcul(cle)))}>
          <Icon name="history" size="sm" />
          {enCours ? t("Calcul…") : t("Aperçu du recalcul")}
        </button>
      </div>
      <p className="text-mini text-on-surface-variant">
        {t("Après un changement de formule : l’aperçu ne crée aucune série et vaut 14 jours. L’approbation, par une autre personne avec MFA, ajoute une série « recalculée » à côté de l’originale.")}
      </p>
      {apercu?.erreur && <Erreur texte={apercu.erreur} />}
      {apercu && !apercu.erreur && (
        <div className="flex flex-col gap-1 rounded-lg bg-surface-container-low p-space-md text-body-sm">
          <p className="text-on-surface">
            {apercu.touchees ?? apercu.ecarts.length} {t("valeur(s) touchée(s)")}
            {apercu.expire && t(" • aperçu valable jusqu’au {v1}", { v1: jour(apercu.expire) })}
          </p>
          {apercu.ecarts.map((x) => (
            <p key={x.date} className="font-mono text-caption tabular">
              {jour(x.date)} : {valeur(x.avant)} → {valeur(x.apres)}
            </p>
          ))}
          {apercu.id && (
            <Operation
              declencheur={(ouvrir) => (
                <button type="button" className={cn(PETIT_BOUTON_OPERATION, "mt-1 self-start")} onClick={ouvrir}>
                  <Icon name="verified" size="sm" />
                  Approuver le recalcul
                </button>
              )}
              titre={t("Approuver le recalcul")}
              description={t("Réservé à une autre personne que celle qui a changé la formule, avec une authentification forte récente. L’historique original reste inchangé.")}
              action={approuverRecalcul}
              caches={{ previewId: apercu.id }}
              envoi={t("Approuver")}
              iconeEnvoi="verified"
              toast={t("Recalcul de l’historique")}
            />
          )}
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Vue personnalisée et filtres                                        */
/* ------------------------------------------------------------------ */

function useEnvoi(action: (e: EtatOperation, f: FormData) => Promise<EtatOperation>, titre: string, apres?: () => void) {
  const t = useT();
  const toast = useToast();
  const [etat, agir, enCours] = useActionState<EtatOperation, FormData>(async (precedent, form) => {
    const suivant = await action(precedent, form);
    if (suivant.ok) {
      toast({ title: titre, description: suivant.ok, tone: "success" });
      apres?.();
    } else if (suivant.erreur) toast({ title: t("Opération refusée"), description: suivant.erreur, tone: "danger" });
    return suivant;
  }, {});
  const soumettre = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    startTransition(() => agir(form));
  };
  return { etat, soumettre, enCours };
}

/** Composer ma vue : choisir et ordonner les indicateurs (12 au plus), ou revenir à la vue du rôle. */
export function PersonnaliserVue({ cockpit }: { cockpit: CockpitReel }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const [ordre, setOrdre] = useState<string[]>(cockpit.vue.widgets);
  const coches = new Set(ordre);
  const tous = [...ordre.map((c) => cockpit.tousIndicateurs.find((i) => i.cle === c)).filter(Boolean), ...cockpit.tousIndicateurs.filter((i) => !coches.has(i.cle))] as CockpitReel["tousIndicateurs"];
  const enregistrer = useEnvoi(enregistrerVue, "Vue enregistrée", () => setOuvert(false));
  const reinit = useEnvoi(reinitialiserVue, "Vue réinitialisée", () => setOuvert(false));
  const deplacer = (cle: string, pas: -1 | 1) =>
    setOrdre((o) => {
      const i = o.indexOf(cle);
      const j = i + pas;
      if (i < 0 || j < 0 || j >= o.length) return o;
      const n = [...o];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
  return (
    <>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        icon="dashboard_customize"
        onClick={() => {
          setOrdre(cockpit.vue.widgets);
          setOuvert(true);
        }}
        disabled={!cockpit.tousIndicateurs.length}
      >
        {t("Personnaliser")}
      </Button>
      <Drawer
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={t("Personnaliser ma vue")}
        description={t("Indicateurs affichés et leur ordre ({maxWidgets} au plus). {v2}", {
          maxWidgets: cockpit.vue.maxWidgets,
          v2: cockpit.vue.personnalisee ? t("Vue personnalisée.") : t("Vue par défaut du rôle {r}.", { r: t(libelleRole(cockpit.vue.role)).toLowerCase() }),
        })}
      >
        <form onSubmit={enregistrer.soumettre} className="flex flex-col gap-space-md">
          {cockpit.vue.filtreActif && <input type="hidden" name="filtre" value={cockpit.vue.filtreActif} />}
          {ordre.map((c) => (
            <input key={c} type="hidden" name="widget" value={c} />
          ))}
          <ul className="flex flex-col gap-1">
            {tous.map((i) => {
              const rang = ordre.indexOf(i.cle);
              return (
                <li key={i.cle} className="flex items-center gap-space-sm rounded-lg bg-surface-container-low p-space-sm">
                  <input
                    type="checkbox"
                    aria-label={t("Afficher {libelle}", { libelle: i.libelle })}
                    checked={rang >= 0}
                    onChange={(e) => setOrdre((o) => (e.target.checked ? [...o, i.cle] : o.filter((x) => x !== i.cle)))}
                    className="h-4 w-4 accent-primary"
                  />
                  <span className="flex-1 text-body-sm text-on-surface">{t(i.libelle)}</span>
                  {rang >= 0 && (
                    <>
                      <span className="font-mono text-mini text-outline tabular">{rang + 1}</span>
                      <button type="button" aria-label={t("Monter")} disabled={rang === 0} onClick={() => deplacer(i.cle, -1)} className="text-on-surface-variant disabled:opacity-30">
                        <Icon name="arrow_upward" size="sm" />
                      </button>
                      <button type="button" aria-label={t("Descendre")} disabled={rang === ordre.length - 1} onClick={() => deplacer(i.cle, 1)} className="text-on-surface-variant disabled:opacity-30">
                        <Icon name="arrow_downward" size="sm" />
                      </button>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
          {ordre.length > cockpit.vue.maxWidgets && <Erreur texte={t("{maxWidgets} indicateurs au plus.", { maxWidgets: cockpit.vue.maxWidgets })} />}
          <Erreur texte={enregistrer.etat.erreur} />
          <div className="flex flex-wrap justify-end gap-space-sm">
            {cockpit.vue.personnalisee && (
              <Button type="submit" form="form-vue-reinit" variant="ghost" icon="restart_alt" disabled={reinit.enCours}>
                {t("Vue par défaut du rôle")}
              </Button>
            )}
            <Button type="submit" icon="save" disabled={enregistrer.enCours || !ordre.length || ordre.length > cockpit.vue.maxWidgets}>
              {enregistrer.enCours ? t("Enregistrement…") : t("Enregistrer ma vue")}
            </Button>
          </div>
        </form>
        <form id="form-vue-reinit" onSubmit={reinit.soumettre} />
      </Drawer>
    </>
  );
}

/** Filtres enregistrés (les miens et ceux partagés avec mon rôle) : appliquer, créer, supprimer. */
export function FiltresTableau({ cockpit }: { cockpit: CockpitReel }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const appliquer = useEnvoi(appliquerFiltre, "Tableau de bord filtré");
  const supprimer = useEnvoi(supprimerFiltre, "Filtre supprimé");
  const actif = cockpit.filtres.find((f) => f.id === cockpit.vue.filtreActif);
  const widgets = cockpit.vue.widgets.map((w) => <input key={w} type="hidden" name="widget" value={w} />);
  return (
    <>
      <Button type="button" size="sm" variant="ghost" icon="filter_alt" onClick={() => setOuvert(true)}>
        {actif ? t("Filtre : {nom}", { nom: actif.nom }) : t("Filtres")}
      </Button>
      <Drawer
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={t("Filtres du tableau de bord")}
        description={t("Les vôtres et ceux partagés avec votre rôle ({maxFiltres} au plus). Un filtre est toujours restreint à votre périmètre.", { maxFiltres: cockpit.vue.maxFiltres })}
      >
        <div className="flex flex-col gap-space-md">
          {cockpit.filtres.length === 0 ? (
            <p className="rounded-lg bg-surface-container-low p-space-md text-body-sm text-on-surface-variant">{t("Aucun filtre enregistré.")}</p>
          ) : (
            <ul className="flex flex-col gap-space-sm">
              {cockpit.filtres.map((f) => (
                <li key={f.id} className="flex flex-col gap-space-xs rounded-lg bg-surface-container-low p-space-md">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-body-sm font-semibold text-on-surface">{f.nom}</span>
                    {f.id === cockpit.vue.filtreActif && <Badge tone="success">{t("Actif")}</Badge>}
                  </div>
                  <p className="text-mini text-on-surface-variant">
                    {f.du || f.au ? t("Du {v1} au {v2}", { v1: f.du ? jour(f.du) : "début", v2: f.au ? jour(f.au) : "aujourd’hui" }) : t("Sans période")}
                    {f.partage && t(" • partagé avec : {v1}", { v1: libelleRole(f.partage).toLowerCase() })}
                    {!f.mien && t(" • partagé avec vous")}
                  </p>
                  <div className="flex flex-wrap gap-space-sm">
                    <form onSubmit={appliquer.soumettre}>
                      <input type="hidden" name="id" value={f.id === cockpit.vue.filtreActif ? "" : f.id} />
                      {widgets}
                      <button type="submit" className={PETIT_BOUTON_OPERATION} disabled={appliquer.enCours}>
                        <Icon name={f.id === cockpit.vue.filtreActif ? "filter_alt_off" : "filter_alt"} size="sm" />
                        {f.id === cockpit.vue.filtreActif ? t("Retirer") : t("Appliquer")}
                      </button>
                    </form>
                    {f.mien && (
                      <form onSubmit={supprimer.soumettre}>
                        <input type="hidden" name="id" value={f.id} />
                        <button type="submit" className={PETIT_BOUTON_OPERATION} disabled={supprimer.enCours}>
                          <Icon name="delete" size="sm" />
                          {t("Supprimer")}
                        </button>
                      </form>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Operation
            declencheur={(o) => (
              <Button type="button" icon="add" onClick={o} disabled={cockpit.filtres.length >= cockpit.vue.maxFiltres}>
                {t("Nouveau filtre")}
              </Button>
            )}
            titre={t("Enregistrer un filtre")}
            description={t("Une période, éventuellement partagée avec un rôle.")}
            action={enregistrerFiltre}
            caches={{}}
            envoi={t("Enregistrer")}
            iconeEnvoi="save"
            toast={t("Filtre enregistré")}
          >
            <Field label={t("Nom")} required htmlFor="flt-nom" hint={t("3 caractères au moins.")}>
              <Input id="flt-nom" name="name" required minLength={3} className="w-full" />
            </Field>
            <div className="grid grid-cols-2 gap-space-md">
              <Field label={t("Du")} htmlFor="flt-du">
                <Input id="flt-du" name="from" type="date" className="w-full" />
              </Field>
              <Field label={t("Au")} htmlFor="flt-au">
                <Input id="flt-au" name="to" type="date" className="w-full" />
              </Field>
            </div>
            <Field label={t("Partager avec")} htmlFor="flt-role">
              <Select id="flt-role" name="shareWithRole" defaultValue="" options={ROLES} className="w-full" />
            </Field>
          </Operation>
        </div>
      </Drawer>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Instantanés                                                         */
/* ------------------------------------------------------------------ */

/** Instantanés immuables des indicateurs : fin de mois, clôture de campagne, figeage de rapport. */
export function InstantanesApi({ instantanes }: { instantanes: CockpitReel["instantanes"] }) {
  const t = useT();
  const [ouvert, setOuvert] = useState<string | null>(null);
  const [contenu, setContenu] = useState<ContenuInstantane | null>(null);
  const [enCours, lancer] = useTransition();
  const lire = (id: string) => {
    if (ouvert === id) return setOuvert(null);
    setOuvert(id);
    setContenu(null);
    lancer(async () => setContenu(await lireInstantane(id)));
  };
  return (
    <section className={CARTE}>
      <div className="mb-space-md flex items-center justify-between gap-space-sm">
        <div className="flex items-center gap-space-sm">
          <Icon name="photo_camera" size="xl" className="text-primary-container" />
          <h2 className="text-headline-sm text-primary">{t("Instantanés")}</h2>
        </div>
        <span className="font-mono text-caption text-on-surface-variant">{instantanes.length}</span>
      </div>
      <p className="mb-space-md text-caption text-on-surface-variant">{t("Valeurs figées des indicateurs, pour comparer deux dates. Un instantané ne se modifie pas.")}</p>
      {instantanes.length === 0 ? (
        <p className="text-body-sm text-on-surface-variant">{t("Aucun instantané pour l’instant.")}</p>
      ) : (
        <ul className="space-y-space-sm">
          {instantanes.map((s) => (
            <li key={s.id} className="rounded-lg bg-surface-container-low p-space-sm">
              <button type="button" onClick={() => lire(s.id)} aria-expanded={ouvert === s.id} className="flex w-full items-start justify-between gap-2 text-left">
                <span className="min-w-0">
                  <span className="block font-mono text-body-sm font-semibold tabular text-on-surface">{jour(s.date)}</span>
                  <span className="block truncate text-mini text-on-surface-variant">
                    {DECLENCHEUR[s.declencheur] ?? s.declencheur}
                    {s.reference && ` • ${s.reference}`}
                  </span>
                </span>
                <Icon name={ouvert === s.id ? "expand_less" : "expand_more"} size="sm" className="text-on-surface-variant" />
              </button>
              {ouvert === s.id && (
                <div className="mt-space-sm border-t border-outline-variant/30 pt-space-sm">
                  {enCours || !contenu ? (
                    <div className="h-10 animate-pulse rounded bg-surface-container" />
                  ) : contenu.erreur ? (
                    <Erreur texte={contenu.erreur} />
                  ) : contenu.indicateurs.length === 0 ? (
                    <p className="text-mini text-on-surface-variant">
                      {t("Aucun indicateur n’était défini à cette date")}
                      {contenu.entites.length ? ` (${contenu.entites.join(", ")})` : ""}.
                    </p>
                  ) : (
                    <ul className="flex flex-col gap-1">
                      {contenu.indicateurs.map((i) => (
                        <li key={i.cle} className="flex items-center justify-between gap-2 text-body-sm">
                          <span className="text-on-surface">{t(i.libelle)}</span>
                          <span className="flex items-center gap-2">
                            <span className="font-mono font-semibold tabular">{valeur(i.valeur)}</span>
                            <Badge tone={statut(i.statut).ton} size="xs">
                              {t(statut(i.statut).libelle)}
                            </Badge>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
