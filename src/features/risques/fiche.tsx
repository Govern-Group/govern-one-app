import Link from "next/link";
import type { ReactNode } from "react";
import { ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { ActionTraitement, ControleLie, EvaluationTexte, ExigenceLiee, FicheRisque, KriRisque } from "@/types/risques";

const NIVEAU_RESIDUEL: Record<string, string> = { critique: "Critique", eleve: "Élevé", modere: "Modéré", faible: "Faible" };

function Separateur() {
  return <span className="text-outline-variant">•</span>;
}

function Meta({ icone, iconeClassName = "text-secondary", children }: { icone: string; iconeClassName?: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={cn("material-symbols-outlined text-icon-md", iconeClassName)}>{icone}</span>
      <span>{children}</span>
    </div>
  );
}

/** En-tête de la fiche : badges, titre, métadonnées et actions. */
export function EnTeteFiche({
  fiche,
  cotation,
  actions,
}: {
  fiche: FicheRisque;
  /** Bouton de cotation réel (mode API). */ cotation?: ReactNode;
  /** Opérations réelles (mode API), à la place de l’export et de la réévaluation des maquettes. */ actions?: ReactNode;
}) {
  const r = fiche.risque;
  const critique = r.residuel.niveau === "critique";
  return (
    <div className="flex flex-col gap-4 rounded-xl bg-surface-container-lowest p-space-xl shadow-xs 2xl:flex-row 2xl:items-start 2xl:justify-between">
      <div className="flex max-w-4xl flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded px-3 py-1 font-label-sm text-label-sm font-bold tracking-tight",
              critique ? "bg-error/10 text-error" : "bg-surface-container text-on-surface",
            )}
          >
            <span className={cn("h-2 w-2 rounded-full", critique ? "animate-pulse bg-error" : "bg-secondary")} />
            {r.residuel.score > 0 ? `Risque Résiduel ${NIVEAU_RESIDUEL[r.residuel.niveau]} (Score ${r.residuel.score}/25)` : "Risque non coté"}
          </span>
          <span className="rounded bg-surface-container px-2.5 py-0.5 font-label-sm text-label-sm font-semibold text-on-surface-variant">Code: {r.reference ?? r.id}</span>
          <span className="rounded bg-secondary-container/60 px-2.5 py-0.5 font-label-sm text-label-sm font-semibold text-on-secondary-container">{fiche.secteur}</span>
        </div>
        <h1 className="font-headline-lg text-headline-lg font-bold tracking-tight text-primary">
          {r.reference ?? r.id} — {fiche.titre}
        </h1>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 font-body-sm text-body-sm text-on-surface-variant">
          <Meta icone="lan">
            Catégorie : <strong className="font-semibold text-on-surface">{r.categorieLibelle}</strong>
          </Meta>
          <Separateur />
          <Meta icone="location_on">
            Entité : <strong className="font-semibold text-on-surface">{fiche.entite}</strong>
          </Meta>
          <Separateur />
          <Meta icone="badge">
            Propriétaire :{" "}
            <strong className="font-semibold text-on-surface">
              {r.proprietaire.nom}
              {r.proprietaire.role && ` (${r.proprietaire.role})`}
            </strong>
          </Meta>
          <Separateur />
          <Meta icone="history" iconeClassName="text-outline">
            Dernière revue : <span className="font-mono font-semibold text-on-surface">{r.derniereRevue}</span>
          </Meta>
          {r.prochaineRevue && (
            <>
              <Separateur />
              <Meta icone="event_upcoming" iconeClassName="text-error">
                Prochaine revue : <span className="font-mono font-semibold text-error">{r.prochaineRevue}</span>
              </Meta>
            </>
          )}
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2.5 self-start lg:flex-nowrap">
        {actions ?? (
          <>
            <ToastButton
              toast="Export de la fiche"
              toastDescription={`Fiche ${r.reference ?? r.id} exportée en PDF scellé (horodatage eIDAS).`}
              className="flex h-9 items-center gap-1.5 rounded bg-surface-container-low px-3.5 font-label-md text-label-md text-on-surface shadow-xs transition-colors hover:bg-surface-container"
            >
              <span className="material-symbols-outlined text-icon-md text-outline">picture_as_pdf</span>
              <span>Exporter (PDF scellé)</span>
            </ToastButton>
            <ToastButton
              toast="Réévaluation exceptionnelle déclenchée"
              toastDescription={`${r.proprietaire.nom} est invité(e) à revoir la cotation de ${r.reference ?? r.id}.`}
              toastTone="info"
              className="flex h-9 items-center gap-1.5 rounded bg-surface-container px-3.5 font-label-md text-label-md text-on-surface transition-colors hover:bg-surface-container-high"
            >
              <span className="material-symbols-outlined text-icon-md text-secondary">sync_problem</span>
              <span>Réévaluation exceptionnelle</span>
            </ToastButton>
          </>
        )}
        {cotation ?? (
          <ToastButton
            toast="Modification de la cotation"
            toastDescription="L'assistant de cotation probabilité × impact sera bientôt disponible."
            toastTone="info"
            className="flex h-9 items-center gap-1.5 rounded bg-primary-container px-4 font-label-md text-label-md font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary"
          >
            <span className="material-symbols-outlined text-icon-md">edit_square</span>
            <span>Modifier la cotation</span>
          </ToastButton>
        )}
      </div>
    </div>
  );
}

/** Bandeau de dépassement du seuil d'appétence. */
export function AlerteAppetence({ fiche }: { fiche: FicheRisque }) {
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
            Dépassement critique du seuil d&apos;appétence au risque (Plafond toléré : {a.plafond}/25)
          </span>
          <p className="mt-0.5 font-body-md text-body-md leading-relaxed text-on-error-container/90">
            Le score résiduel actuel de <strong className="font-bold underline decoration-error">{fiche.risque.residuel.score}/25</strong> excède le seuil de tolérance maximale fixé par le Conseil
            d&apos;Administration. Un plan de remédiation d&apos;urgence à 45 jours a été activé et le Comité des Risques et d&apos;Audit a reçu notification automatique le{" "}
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

function BlocCotation({ titre, badge, valeur, texte, inherent }: { titre: string; badge: ReactNode; valeur: ReactNode; texte: EvaluationTexte; inherent: boolean }) {
  return (
    <div className="relative flex flex-col justify-between overflow-hidden rounded-xl bg-surface-container-low p-5">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="font-label-md text-label-md font-bold tracking-wide text-on-surface uppercase">{titre}</span>
          {badge}
        </div>
        <div className="flex items-baseline gap-2 py-2">
          {valeur}
          <span className="font-label-sm text-label-sm font-bold tracking-tight text-error uppercase">{texte.qualification}</span>
        </div>
        <div className="space-y-2 font-body-sm text-body-sm text-on-surface-variant">
          <div className="flex items-start gap-2">
            <span className="min-w-19 font-bold text-primary">Probabilité :</span>
            <span>
              <strong>{texte.probabiliteNote}</strong> — {texte.probabilite}
            </span>
          </div>
          <div className="flex items-start gap-2">
            <span className="min-w-19 font-bold text-primary">Impact :</span>
            <span>
              <strong>{texte.impactNote}</strong> — {texte.impact}
            </span>
          </div>
        </div>
      </div>
      <div className="mt-4 rounded bg-surface-container-lowest/80 p-3 pt-3">
        <p className="font-caption text-caption leading-relaxed text-on-surface-variant">
          <strong className="text-on-surface">{inherent ? "Argumentaire :" : "Argumentaire résiduel :"}</strong> {texte.argumentaire}
        </p>
      </div>
    </div>
  );
}

function Produit({ p, i, unite = "/5", classe }: { p: number | string; i: number | string; unite?: string; classe: string }) {
  return (
    <div className={cn("flex items-center gap-1 font-headline-lg text-headline-lg font-bold", classe)}>
      <span>{p}</span>
      <span className="text-sm font-normal text-outline">/5</span>
      <span className="mx-1 text-lg font-normal text-outline">×</span>
      <span>{i}</span>
      <span className={cn("font-normal text-outline", unite === "/5" ? "text-sm" : "text-xs")}>{unite}</span>
    </div>
  );
}

/** Double scoring inhérent / résiduel. */
export function Evaluation({ fiche }: { fiche: FicheRisque }) {
  const r = fiche.risque;
  const rt = fiche.residuelTexte;
  const critique = r.residuel.niveau === "critique";
  return (
    <Section
      icone="balance"
      titre="Évaluation & Double Scoring Réglementaire"
      droite={
        fiche.methode && (
          <div className="flex items-center gap-1.5 rounded bg-secondary-container/40 px-2.5 py-1 font-caption text-caption font-bold tracking-wider text-primary-container uppercase">
            <span className="material-symbols-outlined text-icon-sm">tune</span>
            {fiche.methode}
          </div>
        )
      }
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <BlocCotation
          titre="Risque Inhérent (Brut)"
          inherent
          texte={fiche.inherentTexte}
          badge={<span className="rounded bg-tertiary-container px-2.5 py-0.5 font-caption text-caption font-bold text-tertiary-fixed tabular">Score : {r.inherent.score} / 25</span>}
          valeur={<Produit p={r.inherent.probabilite} i={r.inherent.impact} classe="text-tertiary-container" />}
        />
        <BlocCotation
          titre="Risque Résiduel (Net)"
          inherent={false}
          texte={rt}
          badge={
            <div className="flex items-center gap-1.5">
              <span className="rounded bg-primary-container px-2 py-0.5 font-caption text-caption font-bold text-on-primary">{rt.attenuation}</span>
              <span className={cn("rounded px-2.5 py-0.5 font-caption text-caption font-bold tabular", critique ? "bg-error text-on-error" : "bg-surface-container-high text-on-surface")}>
                Score : {r.residuel.score} / 25
              </span>
            </div>
          }
          valeur={<Produit p={rt.probabiliteNote.split("/")[0]} i={rt.impactAffiche} unite={rt.impactUnite} classe={critique ? "text-error" : "text-primary"} />}
        />
      </div>
    </Section>
  );
}

function Section({ icone, titre, droite, children, entete }: { icone: string; titre: string; droite?: ReactNode; children: ReactNode; entete?: ReactNode }) {
  return (
    <div className="flex flex-col gap-5 rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      {entete ?? (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-icon-xl text-primary-container">{icone}</span>
            <h2 className="font-headline-sm text-headline-sm font-bold text-primary">{titre}</h2>
          </div>
          {droite ?? (
            <div className="flex items-center gap-1.5 rounded bg-secondary-container/40 px-2.5 py-1 font-caption text-caption font-bold tracking-wider text-primary-container uppercase">
              <span className="material-symbols-outlined text-icon-sm">verified</span>
              Matrice 5x5 BCEAO / COBAC
            </div>
          )}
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

function CarteKri({ kri }: { kri: KriRisque }) {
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
          <h3 className="mt-1 font-label-md text-label-md leading-snug font-semibold text-on-surface">{kri.libelle}</h3>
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
          <span className={cn("font-mono font-caption text-caption", a ? "text-on-surface-variant" : "text-outline")}>{kri.note}</span>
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
          toastDescription={`Rapport ${kri.code} transmis par le SOC.`}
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
export function Kris({ kris }: { kris: KriRisque[] }) {
  return (
    <Section icone="speed" titre="Indicateurs Clés de Risque (KRI rattachés)" droite={<span className="font-caption text-caption text-outline">Surveillance télémétrique continue</span>}>
      {kris.length ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {kris.map((k) => (
            <CarteKri key={k.code} kri={k} />
          ))}
        </div>
      ) : (
        <Vide texte="Aucun indicateur clé de risque n'est encore rattaché à ce risque." />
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
export function PlanTraitement({ fiche }: { fiche: FicheRisque }) {
  const plan = fiche.plan;
  return (
    <Section
      icone="assignment_turned_in"
      titre=""
      entete={
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-icon-xl text-primary-container">assignment_turned_in</span>
            <div>
              <h2 className="font-headline-sm text-headline-sm font-bold text-primary">Plan de Traitement &amp; Remédiation</h2>
              <span className="font-caption text-caption text-outline">{plan.objectif}</span>
            </div>
          </div>
          <ToastButton
            toast="Nouvelle action de traitement"
            toastDescription={`Le formulaire de création d'action pour ${fiche.risque.reference ?? fiche.risque.id} sera bientôt disponible.`}
            toastTone="info"
            className="flex h-8 items-center gap-1.5 self-start rounded bg-surface-container px-3 font-label-sm text-label-sm font-semibold text-primary-container transition-colors hover:bg-secondary-container/50 sm:self-auto"
          >
            <span className="material-symbols-outlined text-icon-sm">add</span>
            <span>Ajouter une action</span>
          </ToastButton>
        </div>
      }
    >
      <div className="flex flex-col gap-2 rounded-xl bg-surface-container-low p-4">
        <div className="flex items-center justify-between font-label-sm text-label-sm">
          <span className="flex items-center gap-1.5 font-semibold text-on-surface">
            <span className="material-symbols-outlined text-icon-md text-secondary">trending_up</span>
            Avancement global du traitement
          </span>
          <span className="font-mono font-bold text-primary-container">{plan.avancement} % complété</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-container-highest">
          <div className="h-full rounded-full bg-primary-container" style={{ width: `${plan.avancement}%` }} />
        </div>
        <div className="flex items-center justify-between font-mono text-mini text-outline">
          <span>Date cible globale : {plan.dateCible}</span>
          <span>Budget engagé : {plan.budget}</span>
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
                  <h4 className="mt-0.5 font-label-md text-label-md font-semibold text-on-surface">{a.titre}</h4>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 font-caption text-caption text-xs text-on-surface-variant">
                    <span>
                      Responsable : <strong className="text-on-surface">{a.responsable}</strong>
                    </span>
                    <span>•</span>
                    <span>
                      Échéance : <span className="font-mono font-semibold text-on-surface">{a.echeance}</span>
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
                <Link href="/actions" aria-label={`Ouvrir l'action ${a.id}`} className="rounded p-1.5 text-outline hover:bg-surface-container hover:text-on-surface">
                  <span className="material-symbols-outlined text-icon-lg">chevron_right</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Vide texte="Aucune action de traitement active pour ce risque." />
      )}
    </Section>
  );
}

function Panneau({ icone, titre, compteur, children }: { icone: string; titre: string; compteur?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-icon-lg text-primary-container">{icone}</span>
          <h3 className="font-headline-sm text-headline-sm font-bold text-primary">{titre}</h3>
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

function Controle({ c }: { c: ControleLie }) {
  const efficace = c.ton === "efficace";
  return (
    <div className="flex flex-col gap-1.5 rounded-lg bg-surface-container-low p-3">
      <div className="flex items-start justify-between gap-2">
        <span className="font-mono text-xs font-bold text-primary-container">{c.id}</span>
        <span className={cn("rounded px-2 py-0.5 font-caption text-mini font-bold", efficace ? "bg-secondary-container text-on-secondary-container" : "bg-risk-modere text-risk-modere-fg")}>
          {c.efficacite}
        </span>
      </div>
      <h5 className="font-label-md text-label-md leading-snug font-semibold text-on-surface">{c.libelle}</h5>
      {c.deficience && <p className="font-caption text-caption text-error">{c.deficience}</p>}
      <div className={cn("flex items-center justify-between font-mono text-xs text-outline", c.deficience ? "pt-0.5" : "pt-1")}>
        <span>Dernier test : {c.dernierTest}</span>
        <span className={cn("flex items-center gap-0.5", efficace ? "text-secondary" : "text-risk-modere-fg")}>
          <span className="material-symbols-outlined text-icon-xs">{efficace ? "check_circle" : "warning"}</span>
          {c.resultat}
        </span>
      </div>
    </div>
  );
}

/** Contrôles permanents liés au risque. */
export function ControlesLies({ fiche }: { fiche: FicheRisque }) {
  return (
    <Panneau icone="fact_check" titre="Contrôles Permanents Liés" compteur={<Compteur n={fiche.risque.controles} />}>
      <p className="font-caption text-caption leading-normal text-outline">{fiche.controlesDescription}</p>
      {fiche.controlesLies.length ? (
        <div className="space-y-2.5">
          {fiche.controlesLies.map((c) => (
            <Controle key={c.id} c={c} />
          ))}
        </div>
      ) : (
        <Vide texte={fiche.risque.controles === 0 ? "Risque orphelin : aucun contrôle compensatoire associé." : "Le détail des contrôles est disponible dans la matrice risques-contrôles."} />
      )}
      <Link
        href="/controle-interne/matrice"
        className="mt-1 flex h-8 w-full items-center justify-center gap-1.5 rounded bg-surface-container font-label-sm text-label-sm font-semibold text-primary-container transition-colors hover:bg-surface-container-high"
      >
        <span className="material-symbols-outlined text-icon-sm">add_link</span>
        <span>+ Lier un contrôle</span>
      </Link>
    </Panneau>
  );
}

function Exigence({ e }: { e: ExigenceLiee }) {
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
      <p className="font-caption text-caption text-on-surface-variant">{e.description}</p>
    </div>
  );
}

/** Exigences réglementaires couvertes. */
export function Exigences({ exigences }: { exigences: ExigenceLiee[] }) {
  return (
    <Panneau icone="policy" titre="Exigences Réglementaires" compteur={<Compteur n={exigences.length} />}>
      {exigences.length ? (
        <div className="space-y-2.5">
          {exigences.map((e) => (
            <Exigence key={e.reference} e={e} />
          ))}
        </div>
      ) : (
        <Vide texte="Aucune exigence réglementaire rattachée pour le moment." />
      )}
    </Panneau>
  );
}

const POINT: Record<FicheRisque["journal"][number]["ton"], string> = { error: "bg-error", secondary: "bg-secondary", outline: "bg-outline" };

/** Piste d'audit inaltérable. */
export function Journal({ fiche }: { fiche: FicheRisque }) {
  return (
    <Panneau
      icone="lock_clock"
      titre="Piste d'Audit & Journal WORM"
      compteur={
        <span className="material-symbols-outlined text-icon-md text-secondary" title="Stockage inaltérable WORM">
          shield
        </span>
      }
    >
      <div className="relative space-y-4 pl-5 before:absolute before:top-2 before:bottom-2 before:left-2 before:w-0.5 before:bg-outline-variant before:content-['']">
        {fiche.journal.map((e, n) => (
          <div key={`${e.horodatage}-${n}`} className="relative">
            <span className={cn("absolute top-1 -left-5 h-2.5 w-2.5 rounded-full ring-4 ring-surface-container-lowest", POINT[e.ton])} />
            <div className="flex flex-col gap-0.5">
              <span className="font-mono text-mini font-semibold text-outline">{e.horodatage}</span>
              <p className="font-body-sm text-body-sm leading-snug font-medium text-on-surface">
                {e.texte}
                {e.valeur && (
                  <>
                    {" "}
                    <strong className={e.ton === "error" ? "text-error" : "text-primary"}>{e.valeur}</strong>
                  </>
                )}
                {e.auteur && (
                  <>
                    {" "}
                    par <span className="font-semibold">{e.auteur}</span>
                  </>
                )}
                {e.suite && ` ${e.suite}`}
              </p>
            </div>
          </div>
        ))}
      </div>
      {fiche.sceau && (
        <div className="mt-2 flex flex-col gap-1 rounded bg-surface-container-low p-3 pt-3">
          <div className="flex items-center justify-between text-mini font-semibold text-secondary">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-icon-xs">fingerprint</span>
              Sceau d&apos;intégrité SHA-256
            </span>
            <span className="font-mono text-tiny text-outline uppercase">Horodatage eIDAS</span>
          </div>
          <div className="font-mono text-tiny leading-tight break-all text-outline">{fiche.sceau}</div>
        </div>
      )}
    </Panneau>
  );
}
