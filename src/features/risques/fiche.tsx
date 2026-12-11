import Link from "next/link";
import type { ReactNode } from "react";
import { ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { ActionTraitement, ControleLie, EvaluationTexte, ExigenceLiee, FicheRisque, KriRisque } from "@/types/risques";
import { getT } from "@/i18n/serveur";

const NIVEAU_RESIDUEL: Record<string, string> = { critique: "Critique", eleve: "Élevé", modere: "Modéré", faible: "Faible" };

/** Boutons de démonstration de l’en-tête (mode maquette, sans API). */
export async function ActionsMaquetteFiche({ fiche }: { fiche: FicheRisque }) {
  const t = await getT();
  const r = fiche.risque;
  return (
    <>
      <ToastButton
        toast={t("Export de la fiche")}
        toastDescription={t("Fiche {v1} exportée en PDF scellé (horodatage eIDAS).", { v1: r.reference ?? r.id })}
        className="flex h-9 items-center gap-1.5 rounded bg-surface-container-low px-3.5 font-label-md text-label-md text-on-surface shadow-xs transition-colors hover:bg-surface-container"
      >
        <span className="material-symbols-outlined text-icon-md text-outline">picture_as_pdf</span>
        <span>{t("Exporter (PDF scellé)")}</span>
      </ToastButton>
      <ToastButton
        toast={t("Réévaluation exceptionnelle déclenchée")}
        toastDescription={t("{nom} est invité(e) à revoir la cotation de {v2}.", { nom: r.proprietaire.nom, v2: r.reference ?? r.id })}
        toastTone="info"
        className="flex h-9 items-center gap-1.5 rounded bg-surface-container px-3.5 font-label-md text-label-md text-on-surface transition-colors hover:bg-surface-container-high"
      >
        <span className="material-symbols-outlined text-icon-md text-secondary">sync_problem</span>
        <span>{t("Réévaluation exceptionnelle")}</span>
      </ToastButton>
      <ToastButton
        toast={t("Modification de la cotation")}
        toastDescription={t("L'assistant de cotation probabilité × impact sera bientôt disponible.")}
        toastTone="info"
        className="flex h-9 items-center gap-1.5 rounded bg-primary-container px-4 font-label-md text-label-md font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary"
      >
        <span className="material-symbols-outlined text-icon-md">edit_square</span>
        <span>{t("Modifier la cotation")}</span>
      </ToastButton>
    </>
  );
}

/** Bandeau de dépassement du seuil d'appétence. */
export async function AlerteAppetence({ fiche }: { fiche: FicheRisque }) {
  const t = await getT();
  if (!fiche.alerte) return null;
  const a = fiche.alerte;
  return (
    <div className="relative flex flex-col items-start justify-between gap-4 overflow-hidden rounded-xl bg-error-container px-space-xl py-space-md text-on-error-container shadow-xs sm:flex-row sm:items-center">
      <div className="flex items-start gap-3.5">
        <div className="mt-0.5 shrink-0 rounded bg-error p-2 text-on-error sm:mt-0">
          <span className="material-symbols-outlined text-icon-xl">warning</span>
        </div>
        <div className="flex flex-col">
          <span className="font-label-md text-label-md font-bold tracking-tight text-on-error-container uppercase">
            {t("Dépassement critique du seuil d'appétence au risque (Plafond toléré : {plafond}/25)", { plafond: a.plafond })}
          </span>
          <p className="mt-0.5 font-body-md text-body-md leading-relaxed text-on-error-container/90">
            {t("Le score résiduel actuel de")} <strong className="font-bold underline decoration-error">{fiche.risque.residuel.score}/25</strong>{" "}
            {t(
              "excède le seuil de tolérance maximale fixé par le Conseil d'Administration. Un plan de remédiation d'urgence à 45 jours a été activé et le Comité des Risques et d'Audit a reçu notification automatique le",
            )}{" "}
            <span className="font-mono font-semibold">{a.notification}</span>.
          </p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span className="rounded bg-error px-2.5 py-1 font-caption text-caption font-bold tracking-wider text-on-error uppercase">{a.escalade}</span>
      </div>
    </div>
  );
}

const FOND_NIVEAU: Record<string, string> = {
  critique: "bg-risk-critique text-risk-critique-fg",
  eleve: "bg-risk-eleve text-risk-eleve-fg",
  modere: "bg-risk-modere text-risk-modere-fg",
  faible: "bg-risk-faible text-risk-faible-fg",
};
const niveauDuScore = (s: number) => (s >= 16 ? "critique" : s >= 10 ? "eleve" : s >= 5 ? "modere" : "faible");

async function CarteCotation({
  titre,
  sousTitre,
  cotation,
  texte,
  note,
  masquerArgumentaire,
}: {
  titre: string;
  sousTitre: string;
  cotation: FicheRisque["risque"]["inherent"];
  texte: EvaluationTexte;
  note?: string;
  masquerArgumentaire?: boolean;
}) {
  const t = await getT();
  const cote = cotation.score > 0;
  const niveau = niveauDuScore(cotation.score);
  return (
    <section className="flex flex-col gap-space-md rounded-2xl border border-line bg-surface-container-lowest p-space-lg">
      <div className="flex items-start justify-between gap-space-sm">
        <div>
          <h2 className="text-body-lg font-semibold text-ink">{titre}</h2>
          <p className="text-caption text-on-surface-variant">{sousTitre}</p>
        </div>
        <span className={cn("rounded-full px-2.5 py-0.5 text-body-sm font-semibold", cote ? FOND_NIVEAU[niveau] : "bg-surface-container text-on-surface-variant")}>
          {cote ? t(NIVEAU_RESIDUEL[niveau]) : t("Non coté")}
        </span>
      </div>
      <p className="flex items-baseline gap-1.5">
        <span className={cn("text-headline-lg font-bold tabular", cote ? "text-ink" : "text-outline")}>{cote ? cotation.score : "—"}</span>
        <span className="text-body-md text-outline">/ 25</span>
        {note && <span className="ml-space-sm text-body-sm font-semibold text-primary-container">{note}</span>}
      </p>
      <div className="grid grid-cols-1 gap-space-sm sm:grid-cols-2">
        {(
          [
            ["Probabilité", cotation.probabilite, texte.probabilite],
            ["Impact", cotation.impact, texte.impact],
          ] as const
        ).map(([libelle, valeur, definition]) => (
          <div key={libelle} className="rounded-xl bg-surface-container-low p-space-md">
            <p className="text-mini font-semibold tracking-wide text-outline uppercase">{t(libelle)}</p>
            <p className="mt-1 text-body-md font-semibold text-ink tabular">{cote ? `${valeur} / 5` : "—"}</p>
            {cote && definition && <p className="mt-0.5 text-caption text-on-surface-variant">{definition}</p>}
          </div>
        ))}
      </div>
      {!masquerArgumentaire && texte.argumentaire && (
        <p className="text-body-sm text-on-surface">
          <strong className="font-semibold">{t("Argumentaire :")}</strong> {texte.argumentaire}
        </p>
      )}
    </section>
  );
}

/** Onglet Évaluation : cotation inhérente et résiduelle, côte à côte. */
export async function Evaluation({ fiche }: { fiche: FicheRisque }) {
  const t = await getT();
  const r = fiche.risque;
  const ecart = r.inherent.score > 0 && r.residuel.score > 0 ? r.inherent.score - r.residuel.score : 0;
  return (
    <div className="flex flex-col gap-space-md">
      <div className="grid grid-cols-1 gap-space-lg lg:grid-cols-2">
        <CarteCotation titre={t("Risque inhérent")} sousTitre={t("Avant contrôles : si aucun dispositif n’existait.")} cotation={r.inherent} texte={fiche.inherentTexte} masquerArgumentaire />
        <CarteCotation
          titre={t("Risque résiduel")}
          sousTitre={t("Après contrôles : ce qui reste compte tenu des dispositifs en place.")}
          cotation={r.residuel}
          texte={fiche.residuelTexte}
          note={ecart > 0 ? (fiche.controlesLies.length || r.controles ? t("−{n} points grâce aux contrôles", { n: ecart }) : t("−{n} points (résiduel estimé)", { n: ecart })) : undefined}
        />
      </div>
      {fiche.methode && (
        <p className="flex items-center gap-1.5 text-caption text-on-surface-variant">
          <span aria-hidden className="material-symbols-outlined text-icon-sm text-outline">
            tune
          </span>
          {t("Cotation selon {methode}. Chaque cotation est un instantané immuable, conservé dans l’historique.", { methode: fiche.methode })}
        </p>
      )}
    </div>
  );
}

function Section({ icone, titre, droite, children, entete }: { icone: string; titre: string; droite?: ReactNode; children: ReactNode; entete?: ReactNode }) {
  return (
    <div className="flex flex-col gap-space-md rounded-2xl border border-line bg-surface-container-lowest p-space-lg">
      {entete ?? (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-icon-lg text-primary-container">{icone}</span>
            <h2 className="text-body-lg font-semibold text-ink">{titre}</h2>
          </div>
          {droite}
        </div>
      )}
      {children}
    </div>
  );
}

function Vide({ texte }: { texte: string }) {
  return <p className="rounded-lg bg-surface-container-low p-4 text-center font-caption text-caption text-outline">{texte}</p>;
}

function CourbeKri({ kri }: { kri: KriRisque }) {
  const pts = kri.points.map(([x, y]) => `${x},${y}`).join(" ");
  const gradient = `gradient-${kri.code}`;
  const dernier = kri.points.length - 1;
  return (
    <svg className="h-16 w-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 320 64" aria-hidden="true">
      {kri.alerte && (
        <>
          <defs>
            <linearGradient id={gradient} x1="0%" x2="0%" y1="0%" y2="100%">
              <stop offset="0%" style={{ stopColor: "var(--color-error)", stopOpacity: 0.25 }} />
              <stop offset="100%" style={{ stopColor: "var(--color-error)", stopOpacity: 0 }} />
            </linearGradient>
          </defs>
          <polygon fill={`url(#${gradient})`} points={`${pts} ${kri.points[dernier][0]},60 ${kri.points[0][0]},60`} />
        </>
      )}
      <line className={kri.alerte ? "stroke-error" : "stroke-secondary"} strokeDasharray="4 3" strokeWidth="1.5" x1="10" x2="310" y1={kri.seuilY} y2={kri.seuilY} />
      <polyline className={kri.alerte ? "stroke-error" : "stroke-risk-eleve"} fill="none" points={pts} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
      {kri.pointsNeutres.map((n) => (
        <circle key={`n${n}`} className="fill-surface-container-lowest stroke-outline" cx={kri.points[n][0]} cy={kri.points[n][1]} r="3" strokeWidth="1.5" />
      ))}
      {kri.pointsAlerte.map((n) => (
        <circle key={`a${n}`} className={kri.alerte ? "fill-error" : "fill-risk-eleve-fg"} cx={kri.points[n][0]} cy={kri.points[n][1]} r={n === dernier ? (kri.alerte ? 4.5 : 4) : 3.5} />
      ))}
    </svg>
  );
}

async function CarteKri({ kri }: { kri: KriRisque }) {
  const t = await getT();
  const a = kri.alerte;
  return (
    <div className={cn("flex flex-col justify-between gap-4 rounded-xl p-4", a ? "bg-error-container/20" : "bg-surface-container-low")}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5">
            <span className={cn("font-mono font-label-sm text-label-sm font-bold uppercase", a ? "text-error" : "text-outline")}>{kri.code}</span>
            <span className={cn("h-1.5 w-1.5 rounded-full", a ? "bg-error" : "bg-risk-eleve")} />
            <span className={cn("font-caption text-caption font-semibold", a ? "text-error" : "text-risk-eleve-fg")}>{kri.statut}</span>
          </div>
          <h3 className="mt-1 font-label-md text-label-md leading-snug font-semibold text-on-surface">{t(kri.libelle)}</h3>
        </div>
        <div className="shrink-0 text-right">
          <div className={cn("font-mono font-headline-md text-headline-md leading-none font-bold tabular-nums", a ? "text-error" : "text-risk-eleve-fg")}>{kri.valeur}</div>
          <div className="mt-0.5 font-caption text-caption text-on-surface-variant">{kri.unite}</div>
        </div>
      </div>
      <div className={cn("relative rounded p-2.5", a ? "bg-surface-container-lowest/80" : "bg-surface-container-lowest")}>
        <div className="mb-1 flex items-center justify-between font-mono text-tiny text-outline">
          <span>{kri.debut}</span>
          <span className={cn("flex items-center gap-1 font-bold", a ? "text-error" : "text-secondary")}>
            <span className={cn("inline-block h-0.5 w-2", a ? "bg-error" : "bg-secondary")} />
            {kri.seuil}
          </span>
          <span>{kri.fin}</span>
        </div>
        <CourbeKri kri={kri} />
        <div className={cn("mt-2 flex items-center justify-between text-xs font-medium", a ? "text-error" : "text-on-surface-variant")}>
          <span className={cn("flex items-center gap-1", !a && "text-risk-eleve-fg")}>
            <span className="material-symbols-outlined text-icon-sm">{kri.tendanceIcone}</span>
            {kri.tendance}
          </span>
          <span className={cn("font-mono font-caption text-caption", a ? "text-on-surface-variant" : "text-outline")}>{t(kri.note)}</span>
        </div>
      </div>
      <div className="flex items-center justify-between pt-1 font-body-sm text-body-sm">
        {kri.piedAlerte ? (
          <span className="inline-flex items-center gap-1 font-caption text-caption font-semibold text-error">
            <span className="material-symbols-outlined text-icon-sm">notifications_active</span>
            {kri.pied}
          </span>
        ) : (
          <span className="font-caption text-caption text-on-surface-variant">{kri.pied}</span>
        )}
        <ToastButton
          toast={kri.lien.replace(" →", "")}
          toastDescription={t("Rapport {code} transmis par le SOC.", { code: kri.code })}
          toastTone="info"
          className="font-label-sm text-label-sm font-semibold text-primary-container hover:underline"
        >
          {kri.lien}
        </ToastButton>
      </div>
    </div>
  );
}

/** Indicateurs clés de risque rattachés. */
export async function Kris({ kris }: { kris: KriRisque[] }) {
  const t = await getT();
  return (
    <Section icone="speed" titre={t("Indicateurs clés de risque")}>
      {kris.length ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {kris.map((k) => (
            <CarteKri key={k.code} kri={k} />
          ))}
        </div>
      ) : (
        <Vide texte={t("Aucun indicateur clé de risque n'est encore rattaché à ce risque.")} />
      )}
    </Section>
  );
}

const PRIORITE: Record<ActionTraitement["priorite"], string> = {
  Urgente: "bg-error text-on-error",
  Haute: "bg-risk-eleve text-risk-eleve-fg",
  Normale: "bg-surface-container text-on-surface-variant",
};

/** Plan de traitement et actions de remédiation. */
export async function PlanTraitement({ fiche }: { fiche: FicheRisque }) {
  const tr = await getT();
  const t = await getT();
  const plan = fiche.plan;
  return (
    <Section
      icone="assignment_turned_in"
      titre=""
      entete={
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-icon-lg text-primary-container">assignment_turned_in</span>
            <div>
              <h2 className="text-body-lg font-semibold text-ink">{tr("Plan de traitement")}</h2>
              <span className="font-caption text-caption text-outline">{plan.objectif}</span>
            </div>
          </div>
          <ToastButton
            toast={tr("Nouvelle action de traitement")}
            toastDescription={tr("Le formulaire de création d'action pour {v1} sera bientôt disponible.", { v1: fiche.risque.reference ?? fiche.risque.id })}
            toastTone="info"
            className="flex h-8 items-center gap-1.5 self-start rounded bg-surface-container px-3 font-label-sm text-label-sm font-semibold text-primary-container transition-colors hover:bg-secondary-container/50 sm:self-auto"
          >
            <span className="material-symbols-outlined text-icon-sm">add</span>
            <span>{tr("Ajouter une action")}</span>
          </ToastButton>
        </div>
      }
    >
      <div className="flex flex-col gap-2 rounded-xl bg-surface-container-low p-4">
        <div className="flex items-center justify-between font-label-sm text-label-sm">
          <span className="flex items-center gap-1.5 font-semibold text-on-surface">
            <span className="material-symbols-outlined text-icon-md text-secondary">trending_up</span>
            {t("Avancement global du traitement")}
          </span>
          <span className="font-mono font-bold text-primary-container">{t("{avancement} % complété", { avancement: plan.avancement })}</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-container-highest">
          <div className="h-full rounded-full bg-primary-container" style={{ width: `${plan.avancement}%` }} />
        </div>
        <div className="flex items-center justify-between font-mono text-mini text-outline">
          <span>{t("Date cible globale : {dateCible}", { dateCible: plan.dateCible })}</span>
          <span>{t("Budget engagé : {budget}", { budget: plan.budget })}</span>
        </div>
      </div>
      {plan.actions.length ? (
        <div className="space-y-3">
          {plan.actions.map((a, n) => (
            <div
              key={a.id}
              className="flex flex-col justify-between gap-4 rounded-xl bg-surface-container-lowest p-4 shadow-xs transition-colors hover:bg-surface-container-low/40 md:flex-row md:items-center"
            >
              <div className="flex max-w-xl items-start gap-3.5">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded bg-primary-container/10 text-xs font-bold text-primary-container">
                  {String(n + 1).padStart(2, "0")}
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-outline">{a.id}</span>
                    <span className={cn("rounded px-2 py-0.5 font-caption text-caption font-semibold", PRIORITE[a.priorite])}>{a.priorite}</span>
                  </div>
                  <h4 className="mt-0.5 font-label-md text-label-md font-semibold text-on-surface">{t(a.titre)}</h4>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 font-caption text-caption text-xs text-on-surface-variant">
                    <span>
                      {t("Responsable :")} <strong className="text-on-surface">{a.responsable}</strong>
                    </span>
                    <span>•</span>
                    <span>
                      {t("Échéance :")} <span className="font-mono font-semibold text-on-surface">{a.echeance}</span>
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex shrink-0 items-center justify-between gap-4 md:justify-end">
                <div className="flex flex-col items-end">
                  <span className={cn("font-label-sm text-label-sm font-bold", a.avancement > 0 ? "text-secondary" : "text-outline")}>{a.avancement} %</span>
                  <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-surface-container-high">
                    <div className={cn("h-full rounded-full", a.avancement > 0 ? "bg-secondary" : "bg-outline")} style={{ width: `${a.avancement}%` }} />
                  </div>
                  <span className="mt-0.5 text-tiny text-outline">{a.statut}</span>
                </div>
                <Link href="/actions" aria-label={t("Ouvrir l'action {id}", { id: a.id })} className="rounded p-1.5 text-outline hover:bg-surface-container hover:text-on-surface">
                  <span className="material-symbols-outlined text-icon-lg">chevron_right</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Vide texte={t("Aucune action de traitement active pour ce risque.")} />
      )}
    </Section>
  );
}

function Panneau({ icone, titre, compteur, children }: { icone: string; titre: string; compteur?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-space-md rounded-2xl border border-line bg-surface-container-lowest p-space-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-icon-lg text-primary-container">{icone}</span>
          <h3 className="text-body-lg font-semibold text-ink">{titre}</h3>
        </div>
        {compteur}
      </div>
      {children}
    </div>
  );
}

function Compteur({ n }: { n: number }) {
  return <span className="rounded-full bg-surface-container px-2 py-0.5 font-mono text-xs font-bold text-on-surface-variant">{n}</span>;
}

async function Controle({ c }: { c: ControleLie }) {
  const t = await getT();
  const efficace = c.ton === "efficace";
  return (
    <div className="flex flex-col gap-1.5 rounded-lg bg-surface-container-low p-3">
      <div className="flex items-start justify-between gap-2">
        <span className="font-mono text-xs font-bold text-primary-container">{c.id}</span>
        <span className={cn("rounded px-2 py-0.5 font-caption text-mini font-bold", efficace ? "bg-secondary-container text-on-secondary-container" : "bg-risk-modere text-risk-modere-fg")}>
          {c.efficacite}
        </span>
      </div>
      <h5 className="font-label-md text-label-md leading-snug font-semibold text-on-surface">{t(c.libelle)}</h5>
      {c.deficience && <p className="font-caption text-caption text-error">{c.deficience}</p>}
      <div className={cn("flex items-center justify-between font-mono text-xs text-outline", c.deficience ? "pt-0.5" : "pt-1")}>
        <span>{t("Dernier test : {dernierTest}", { dernierTest: c.dernierTest })}</span>
        <span className={cn("flex items-center gap-0.5", efficace ? "text-secondary" : "text-risk-modere-fg")}>
          <span className="material-symbols-outlined text-icon-xs">{efficace ? "check_circle" : "warning"}</span>
          {c.resultat}
        </span>
      </div>
    </div>
  );
}

/** Contrôles permanents liés au risque. */
export async function ControlesLies({ fiche }: { fiche: FicheRisque }) {
  const t = await getT();
  return (
    <Panneau icone="fact_check" titre={t("Contrôles qui atténuent ce risque")} compteur={<Compteur n={fiche.risque.controles} />}>
      <p className="font-caption text-caption leading-normal text-outline">{fiche.controlesDescription}</p>
      {fiche.controlesLies.length ? (
        <div className="grid grid-cols-1 gap-space-sm md:grid-cols-2 2xl:grid-cols-3">
          {fiche.controlesLies.map((c) => (
            <Controle key={c.id} c={c} />
          ))}
        </div>
      ) : (
        <Vide texte={fiche.risque.controles === 0 ? t("Risque orphelin : aucun contrôle compensatoire associé.") : t("Le détail des contrôles est disponible dans la matrice risques-contrôles.")} />
      )}
      <Link
        href="/controle-interne/matrice"
        className="mt-1 flex h-8 w-full items-center justify-center gap-1.5 rounded bg-surface-container font-label-sm text-label-sm font-semibold text-primary-container transition-colors hover:bg-surface-container-high"
      >
        <span className="material-symbols-outlined text-icon-sm">add_link</span>
        <span>{t("+ Lier un contrôle")}</span>
      </Link>
    </Panneau>
  );
}

async function Exigence({ e }: { e: ExigenceLiee }) {
  const t = await getT();
  return (
    <div className="flex flex-col gap-1 rounded-lg bg-surface-container-low p-3">
      <div className="flex items-center justify-between">
        <span
          className={cn(
            "rounded px-2 py-0.5 font-caption text-tiny font-bold tracking-wider uppercase",
            e.sourceTon === "primary" ? "bg-secondary-container/60 text-primary-container" : "bg-surface-container text-on-surface-variant",
          )}
        >
          {e.source}
        </span>
        <span className={cn("inline-flex items-center gap-1 font-label-sm text-label-sm font-semibold", e.statutTon === "conforme" ? "text-secondary" : "text-risk-modere-fg")}>
          <span className="material-symbols-outlined text-icon-sm">{e.statutIcone}</span>
          {e.statut}
        </span>
      </div>
      <h5 className="mt-1 font-label-md text-label-md font-semibold text-on-surface">{e.reference}</h5>
      <p className="font-caption text-caption text-on-surface-variant">{t(e.description)}</p>
    </div>
  );
}

/** Exigences réglementaires couvertes. */
export async function Exigences({ exigences }: { exigences: ExigenceLiee[] }) {
  const t = await getT();
  return (
    <Panneau icone="policy" titre={t("Exigences réglementaires")} compteur={<Compteur n={exigences.length} />}>
      {exigences.length ? (
        <div className="space-y-2.5">
          {exigences.map((e) => (
            <Exigence key={e.reference} e={e} />
          ))}
        </div>
      ) : (
        <Vide texte={t("Aucune exigence réglementaire rattachée pour le moment.")} />
      )}
    </Panneau>
  );
}

const POINT: Record<FicheRisque["journal"][number]["ton"], string> = { error: "bg-error", secondary: "bg-secondary", outline: "bg-outline" };

/** Piste d'audit inaltérable. */
export async function Journal({ fiche }: { fiche: FicheRisque }) {
  const tr = await getT();
  const t = await getT();
  return (
    <Panneau
      icone="lock_clock"
      titre={t("Piste d’audit")}
      compteur={
        <span className="material-symbols-outlined text-icon-md text-secondary" title={tr("Stockage inaltérable WORM")}>
          shield
        </span>
      }
    >
      <p className="-mt-space-sm text-caption text-on-surface-variant">{t("Journal inaltérable : chaque version du risque est conservée.")}</p>
      <ol className="-mx-space-lg divide-y divide-surface-container border-t border-surface-container">
        {fiche.journal.map((e, n) => (
          <li key={`${e.horodatage}-${n}`} className="grid grid-cols-[9.5rem_0.75rem_minmax(0,1fr)] items-baseline gap-space-md px-space-lg py-space-sm text-body-sm">
            <span className="font-mono text-caption text-outline">{e.horodatage}</span>
            <span aria-hidden className={cn("h-2 w-2 self-center rounded-full", POINT[e.ton])} />
            <p className="text-on-surface">
              {t(e.texte)}
              {e.valeur && (
                <>
                  {" "}
                  <strong className={e.ton === "error" ? "text-error" : "text-primary-container"}>{e.valeur}</strong>
                </>
              )}
              {e.suite && ` ${e.suite}`}
              {e.auteur && <span className="text-on-surface-variant"> · {e.auteur}</span>}
            </p>
          </li>
        ))}
      </ol>
      {fiche.sceau && (
        <div className="mt-2 flex flex-col gap-1 rounded bg-surface-container-low p-3 pt-3">
          <div className="flex items-center justify-between text-mini font-semibold text-secondary">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-icon-xs">fingerprint</span>
              {t("Sceau d'intégrité SHA-256")}
            </span>
            <span className="font-mono text-tiny text-outline uppercase">{t("Horodatage eIDAS")}</span>
          </div>
          <div className="font-mono text-tiny leading-tight break-all text-outline">{fiche.sceau}</div>
        </div>
      )}
    </Panneau>
  );
}
