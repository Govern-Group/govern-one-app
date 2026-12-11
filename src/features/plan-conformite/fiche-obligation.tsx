import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, NIVEAU_CLASSES, NIVEAU_LIBELLES, ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Obligation, StatutObligation } from "@/types/plan-conformite";
import { ORDRE_STATUTS, STATUTS, TONS_RESULTAT } from "./statuts";
import { useT } from "@/i18n/client";

const CARTE = "flex flex-col justify-between space-y-space-md rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-xs";
const ELEMENT = "flex flex-col rounded-lg border border-outline-variant/50 bg-surface-container-low p-2.5 transition-colors hover:border-primary-container";
const COMPTEUR = "rounded px-1.5 py-0.5 font-mono text-mini font-medium";

const TENDANCES = {
  stable: { icone: "trending_flat", libelle: "Stable", ton: "text-secondary" },
  baisse: { icone: "arrow_downward", libelle: "En baisse", ton: "text-secondary" },
  hausse: { icone: "arrow_upward", libelle: "En hausse", ton: "text-error" },
};

const pluriel = (n: number, singulier: string, plurielTexte: string) => `${n} ${n > 1 ? plurielTexte : singulier}`;

function CarteLiens({
  icone,
  titre,
  compteur,
  compteurClasse = "bg-surface-container text-on-surface-variant",
  action,
  vide,
  pied,
  children,
}: {
  icone: string;
  titre: string;
  compteur: string;
  compteurClasse?: string;
  action: { icone: string; libelle: string; toast: string; description: string };
  vide: string;
  pied: [ReactNode, ReactNode];
  children: ReactNode[];
}) {
  const tr = useT();
  return (
    <article className={CARTE}>
      <div className="space-y-space-sm">
        <div className="flex items-center justify-between border-b border-outline-variant/50 pb-2">
          <div className="flex items-center gap-2">
            <Icon name={icone} className="text-primary-container" />
            <h3 className="text-label-sm font-semibold text-on-surface">{titre}</h3>
            <span className={cn(COMPTEUR, compteurClasse)}>{compteur}</span>
          </div>
          <ToastButton toast={action.toast} toastDescription={tr(action.description)} toastTone="info" className="flex items-center gap-1 text-small font-semibold text-primary hover:text-secondary">
            <Icon name={action.icone} size="xs" />
            <span>{tr(action.libelle)}</span>
          </ToastButton>
        </div>
        <div className="space-y-2">
          {children.length > 0 ? children : <p className="rounded-lg border border-dashed border-outline-variant/70 p-space-md text-center text-mini text-on-surface-variant">{vide}</p>}
        </div>
      </div>
      <div className="flex items-center justify-between pt-1 text-mini text-on-surface-variant">
        {pied[0]}
        {pied[1]}
      </div>
    </article>
  );
}

/** Fiche détaillée d'une obligation : texte, évaluation, rattachements et piste d'audit. */
export function FicheObligation({ obligation: o, statut, onStatut }: { obligation: Obligation; statut: StatutObligation; onStatut: (s: StatutObligation) => void }) {
  const trad = useT();
  const tr = useT();
  const s = STATUTS[statut];
  const validees = o.preuves.filter((p) => p.statut === "Validée").length;
  return (
    <div className="flex flex-col gap-space-xl lg:col-span-8">
      <article className="space-y-space-md rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-space-xl shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-space-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded border border-outline-variant/60 bg-surface-container px-2 py-0.5 font-mono text-caption font-bold text-primary-container" title={o.id}>
              {o.reference}
            </span>
            <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-small font-semibold", s.badge)}>
              <Icon name={s.icone} size="xs" />
              <span>{tr(s.libelle)}</span>
            </span>
            <span className="rounded bg-surface-container px-2 py-0.5 text-mini font-medium text-on-surface-variant">{o.portee}</span>
          </div>
          {o.validationExpert && (
            <div className="flex items-center gap-1 rounded-md border border-secondary/30 bg-secondary-fixed/30 px-2.5 py-1 text-mini font-medium text-on-secondary-fixed-variant">
              <Icon name="verified" size="xs" className="text-secondary" />
              <span>{o.validationExpert}</span>
            </div>
          )}
        </div>
        <div className="space-y-1">
          <h2 className="text-headline-sm font-bold tracking-tight text-primary">{tr(o.titre)}</h2>
          <div className="flex items-center gap-2 text-caption text-on-surface-variant">
            <span>{tr("Régulateur : {regulateur}", { regulateur: o.regulateur })}</span>
            <span>•</span>
            <span>{tr("Domaine : {domaine}", { domaine: o.domaine })}</span>
          </div>
        </div>
        <blockquote className="relative space-y-space-sm rounded-lg border border-outline-variant/70 bg-surface p-space-md">
          <div className="flex items-start gap-2.5">
            <Icon name="format_quote" size="2xl" className="mt-0.5 shrink-0 text-secondary" />
            <p className="text-body-sm leading-relaxed text-on-surface italic">{tr(o.texte)}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-space-sm border-t border-outline-variant/40 pt-2 pl-8 text-mini text-on-surface-variant">
            <div className="flex items-center gap-1">
              <Icon name="book" size="xs" />
              <span>
                {tr("Source officielle :")} <strong>{o.source.document}</strong>
                {o.source.localisation}
              </span>
            </div>
            <ToastButton
              toast={tr("Ouverture du Journal Officiel")}
              toastDescription={tr("{document} · consultation du texte officiel publié par la BCEAO.", { document: o.source.document })}
              toastTone="info"
              className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
            >
              <span>{tr("Consulter le texte au Journal Officiel")}</span>
              <Icon name="open_in_new" size="xs" />
            </ToastButton>
          </div>
        </blockquote>
        <div className="space-y-space-sm border-t border-outline-variant/50 pt-space-md">
          <div className="flex flex-col justify-between gap-space-sm sm:flex-row sm:items-center">
            <span className="text-label-sm font-semibold text-on-surface">{tr("Statut de conformité évalué :")}</span>
            <div
              role="radiogroup"
              aria-label={tr("Statut de conformité")}
              className="inline-flex items-center gap-1 rounded-lg border border-outline-variant/60 bg-surface-container-low p-1 text-small"
            >
              {ORDRE_STATUTS.map((id) => {
                const actif = id === statut;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={actif}
                    onClick={() => onStatut(id)}
                    className={cn(
                      "flex items-center gap-1.5 rounded px-3 py-1",
                      actif ? cn("font-semibold shadow-xs", STATUTS[id].segment) : "font-medium text-on-surface-variant hover:bg-surface-container",
                    )}
                  >
                    <span className={cn("h-2 w-2 rounded-full", STATUTS[id].pastille)} />
                    <span>{STATUTS[id].court}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex items-start gap-space-md rounded-lg border border-outline-variant/40 bg-surface-container-low/60 p-space-md">
            <Icon name="rate_review" size="lg" className="mt-0.5 shrink-0 text-primary-container" />
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-label-sm font-semibold text-on-surface">{tr("Synthèse d'évaluation")}</span>
                {o.synthese && <span className="text-caption text-on-surface-variant">{tr("• Dernière revue le {date} par {auteur}", { date: o.synthese.date, auteur: o.synthese.auteur })}</span>}
              </div>
              <p className="text-body-sm leading-normal text-on-surface">
                {o.synthese?.texte ?? tr("Aucune évaluation n'a encore été conduite pour cette obligation. Sélectionnez un statut pour initier la revue.")}
              </p>
            </div>
          </div>
        </div>
      </article>

      <section className="grid grid-cols-1 gap-space-xl md:grid-cols-2">
        <CarteLiens
          icone="crisis_alert"
          titre={tr("Risques liés")}
          compteur={pluriel(o.risques.length, "rattaché", "rattachés")}
          action={{ icone: "add", libelle: "Lier un risque", toast: "Sélection d'un risque", description: "Choisissez un risque du registre à rattacher à cette obligation." }}
          vide={tr("Aucun risque rattaché.")}
          pied={[
            <span key="g">{trad("Matrice de criticité actualisée")}</span>,
            <span key="d" className="font-medium text-primary">
              {trad("Cartographie T1 2025")}
            </span>,
          ]}
        >
          {o.risques.map((r) => {
            const t = TENDANCES[r.tendance];
            return (
              <Link key={r.id} href={`/risques/${r.id}`} className={cn(ELEMENT, "space-y-1.5")}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-mini font-bold text-primary">{r.id}</span>
                    <span className="max-w-50 truncate text-small font-semibold text-on-surface">{tr(r.titre)}</span>
                  </div>
                  <span className={cn("rounded px-2 py-0.5 text-mini font-semibold tabular", NIVEAU_CLASSES[r.niveau])}>
                    {tr(NIVEAU_LIBELLES[r.niveau])} • {r.score}/25
                  </span>
                </div>
                <div className="flex items-center justify-between text-mini text-on-surface-variant">
                  <span>{tr("Nature : {nature}", { nature: r.nature })}</span>
                  <span className={cn("flex items-center gap-0.5", t.ton)}>
                    <Icon name={t.icone} size="xs" />
                    {tr(t.libelle)}
                  </span>
                </div>
              </Link>
            );
          })}
        </CarteLiens>

        <CarteLiens
          icone="fact_check"
          titre={tr("Contrôles permanents")}
          compteur={pluriel(o.controles.length, "actif", "actifs")}
          action={{ icone: "add", libelle: "Lier un contrôle", toast: "Sélection d'un contrôle", description: "Choisissez un contrôle de la matrice à rattacher à cette obligation." }}
          vide={tr("Aucun contrôle rattaché.")}
          pied={[
            <span key="g">{trad("Dispositif N2 Conformité")}</span>,
            <span key="d" className="font-medium text-secondary">
              {trad("Prochain test : {prochainTest}", { prochainTest: o.prochainTest })}
            </span>,
          ]}
        >
          {o.controles.map((c) => (
            <Link key={c.id} href="/controle-interne/tests" className={cn(ELEMENT, "space-y-1.5")}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-mini font-bold text-primary">{c.id}</span>
                  <span className="max-w-50 truncate text-small font-semibold text-on-surface">{tr(c.titre)}</span>
                </div>
                <span className={cn("rounded px-2 py-0.5 text-mini font-semibold", TONS_RESULTAT[c.resultatTon])}>{c.resultat}</span>
              </div>
              <div className="flex items-center justify-between text-mini text-on-surface-variant">
                <span>{tr("Périodicité : {periodicite}", { periodicite: c.periodicite })}</span>
                <span>{c.detail}</span>
              </div>
            </Link>
          ))}
        </CarteLiens>

        <CarteLiens
          icone="folder_supervised"
          titre={tr("Preuves & Livrables")}
          compteur={o.preuves.length ? `${validees}/${o.preuves.length} validées (${Math.round((validees / o.preuves.length) * 100)}%)` : "0 preuve"}
          compteurClasse={o.preuves.length && validees === o.preuves.length ? "bg-success-tint text-success font-bold" : undefined}
          action={{ icone: "upload_file", libelle: "Déposer une preuve", toast: "Dépôt de preuve", description: "Le document sera scellé et archivé dans le coffre WORM." }}
          vide={tr("Aucune preuve déposée.")}
          pied={[
            <span key="g" className="max-w-50 truncate font-mono text-tiny">
              {o.empreintePreuves}
            </span>,
            <span key="d" className="font-semibold text-primary">
              {trad("Coffre WORM")}
            </span>,
          ]}
        >
          {o.preuves.map((p) => (
            <Link key={p.id} href="/preuves" className={cn(ELEMENT, "space-y-1")}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Icon name={p.icone} size="sm" className={p.iconeTon === "error" ? "text-error" : "text-primary"} />
                  <span className="max-w-52.5 truncate text-small font-semibold text-on-surface">{tr(p.titre)}</span>
                </div>
                <span className="rounded bg-success-tint px-1.5 py-0.5 text-tiny font-bold text-success">{p.statut}</span>
              </div>
              <div className="flex items-center justify-between font-mono text-mini text-on-surface-variant">
                <span>{p.detail}</span>
                <span>{p.echeance}</span>
              </div>
            </Link>
          ))}
        </CarteLiens>

        <CarteLiens
          icone="monitoring"
          titre={tr("Indicateurs & KRI")}
          compteur={pluriel(o.kri.length, "métrique", "métriques")}
          action={{ icone: "add", libelle: "Lier un KRI", toast: "Sélection d'un indicateur", description: "Choisissez un KRI du référentiel d'indicateurs." }}
          vide={tr("Aucun indicateur rattaché.")}
          pied={[
            <span key="g">{trad("Fréquence d'agrégation : Mensuelle")}</span>,
            <span key="d" className="font-medium text-primary">
              {trad("Tableau de bord CODIR")}
            </span>,
          ]}
        >
          {o.kri.map((k) => (
            <div key={k.id} className={cn(ELEMENT, "space-y-1.5")}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-mini font-bold text-primary">{k.id}</span>
                  <span className="max-w-47.5 truncate text-small font-semibold text-on-surface">{tr(k.titre)}</span>
                </div>
                <span className={cn("font-mono text-small font-bold", k.valeurTon === "secondary" ? "text-secondary" : k.valeurTon === "error" ? "text-error" : "text-on-surface")}>
                  {k.valeur}
                  {k.complement && <span className="text-tiny font-normal text-on-surface-variant"> {k.complement}</span>}
                </span>
              </div>
              <div className="flex items-center justify-between text-mini text-on-surface-variant">
                <span>{k.seuil}</span>
                <span className={cn("rounded px-1.5 py-0.5 font-semibold", TONS_RESULTAT[k.statutTon])}>{k.statut}</span>
              </div>
            </div>
          ))}
        </CarteLiens>
      </section>

      <section className="space-y-space-md rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-space-xl shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-space-sm border-b border-outline-variant/50 pb-space-sm">
          <div className="flex items-center gap-2">
            <Icon name="history_edu" size="lg" className="text-primary-container" />
            <h3 className="text-label-sm font-semibold text-on-surface">{tr("Historique d'audit et traçabilité de l'obligation (Piste d'audit WORM)")}</h3>
          </div>
          <div className="flex items-center gap-1 font-mono text-caption text-on-surface-variant">
            <span className="h-2 w-2 rounded-full bg-secondary" />
            <span>{tr("Immuabilité garantie SHA-256")}</span>
          </div>
        </div>
        <ol className="relative ml-3 space-y-space-md border-l border-outline-variant/60 text-body-sm">
          {o.historique.map((e) => (
            <li key={e.horodatage} className="relative pl-6">
              <span
                className={cn(
                  "absolute top-1.5 -left-1.5 h-3 w-3 rounded-full ring-4 ring-surface-container-lowest",
                  e.puce === "primary" ? "bg-primary" : e.puce === "secondary" ? "bg-secondary" : "bg-outline-variant",
                )}
              />
              <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2">
                  <span className="text-label-sm font-semibold text-on-surface">{tr(e.titre)}</span>
                  <span
                    className={cn(
                      "rounded px-1.5 py-0.5 text-tiny",
                      e.badgeTon === "success" && "bg-success-tint font-bold text-success",
                      e.badgeTon === "neutral" && "bg-surface-container font-semibold text-on-surface",
                      e.badgeTon === "systeme" && "bg-surface-container font-mono text-on-surface-variant",
                    )}
                  >
                    {e.badge}
                  </span>
                </div>
                <time className="font-mono text-caption text-on-surface-variant">{e.horodatage}</time>
              </div>
              <p className="mt-1 text-compact text-on-surface-variant">
                {e.auteur && (
                  <>
                    {tr("Par")} <strong>{e.auteur}</strong>
                  </>
                )}
                {tr(e.texte)}
                {e.citation && (
                  <>
                    {" "}
                    <em>{e.citation}</em>
                  </>
                )}
              </p>
              <div className="mt-1 font-mono text-mini text-outline">{e.trace}</div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
