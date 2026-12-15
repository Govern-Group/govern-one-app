"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/ui";
import { BoutonConfirme, Recap } from "@/features/commun/confirmation";
import { cn } from "@/lib/cn";
import type { AlerteTiers, CircuitValidation, PilierEvaluation, PointChecklist, Tiers } from "@/types/tiers";
import { Anneau, Jauge, PastillePoint, STATUTS_TIERS, TEINTE_NIVEAU, TEINTES, TitreSection, type Teinte } from "./elements-tiers";
import { useT } from "@/i18n/client";

const CHECKLIST: Record<PointChecklist["etat"], { icone: string; classe: string }> = {
  conforme: { icone: "check_circle", classe: "text-forest-secondary" },
  reserve: { icone: "error", classe: "text-warning" },
  "non-conforme": { icone: "cancel", classe: "text-danger" },
};

const PILIER: Record<PilierEvaluation["ton"], Teinte> = { fort: "success", optimal: "success", modere: "info", alerte: "warning" };

const ALERTE: Record<AlerteTiers["ton"], Teinte> = { critique: "danger", positif: "success", neutre: "muted" };

const VISA: Record<CircuitValidation["visaTon"], Teinte> = { provisoire: "warning", accorde: "success", suspendu: "danger" };

/** Fond dégradé de l’en-tête, selon le niveau de risque. */
const DEGRADE: Record<Teinte, string> = {
  danger: "from-danger-tint",
  orange: "from-risk-eleve",
  warning: "from-warning-tint",
  success: "from-success-tint",
  forest: "from-forest-tint",
  info: "from-info-tint",
  muted: "from-surface-container",
};

type Onglet = "synthese" | "diligence" | "contrat" | "alertes";

/** Volet du tiers sélectionné dans le registre : score, piliers et dossier en onglets. */
export function DossierTiers({ tiers, onFermer }: { tiers: Tiers; onFermer: () => void }) {
  const tr = useT();
  const [onglet, setOnglet] = useState<Onglet>("synthese");
  const d = tiers.dossier;
  const teinte = TEINTE_NIVEAU[tiers.niveau];
  const statut = STATUTS_TIERS[tiers.statut];
  const valides = d.checklist.filter((p) => p.etat === "conforme").length;
  const onglets: { id: Onglet; libelle: string; n?: number }[] = [
    { id: "synthese", libelle: tr("Synthèse") },
    { id: "diligence", libelle: tr("Due diligence") },
    { id: "contrat", libelle: tr("Contrat") },
    { id: "alertes", libelle: tr("Alertes"), n: d.alertes.length },
  ];

  return (
    <article aria-labelledby={`tiers-${tiers.id}`} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface-container-lowest">
      <header className={cn("flex flex-col gap-space-md border-b border-outline-variant/30 bg-linear-to-b to-surface-container-lowest p-space-md", DEGRADE[teinte])}>
        <div className="flex items-start gap-space-sm">
          <span className={cn("flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-surface-container-lowest text-label-md font-bold", TEINTES[teinte].texte)}>{tiers.initiales}</span>
          <div className="min-w-0 flex-1">
            <h2 id={`tiers-${tiers.id}`} className="truncate text-body-lg font-bold text-on-surface">
              {tiers.nom}
            </h2>
            <p className="truncate text-caption text-on-surface-variant tabular">
              {tiers.numero} · {tr(tiers.service)}
            </p>
            <div className="mt-space-xs flex flex-wrap gap-1">
              <PastillePoint teinte={statut.teinte}>{tr(statut.libelle)}</PastillePoint>
              {tiers.psee && <span className="rounded-full bg-surface-container-lowest px-2 py-0.5 text-caption font-semibold text-primary">PSEE</span>}
              <span className="rounded-full bg-surface-container-lowest px-2 py-0.5 text-caption text-on-surface-variant">{tr(tiers.juridiction)}</span>
            </div>
          </div>
          <div className="flex flex-none items-center">
            <BoutonConfirme
              className="rounded-lg p-1 text-on-surface-variant hover:bg-surface-container-lowest hover:text-on-surface"
              title={tr("Ouvrir le dossier complet")}
              aria-label={tr("Ouvrir le dossier complet")}
              demande={{
                titre: "Ouvrir le dossier complet",
                description: "Le dossier du tiers s’ouvre dans la GED ; la consultation est tracée.",
                icone: "folder_open",
                envoi: "Ouvrir",
                toast: "Dossier complet",
                detail: tr("Ouverture du dossier {nom} dans la GED.", { nom: tiers.nom }),
                ton: "info",
                recapitulatif: <Recap lignes={[["Tiers", tiers.nom]]} />,
              }}
            >
              <Icon name="open_in_new" size="md" />
            </BoutonConfirme>
            <button
              className="rounded-lg p-1 text-on-surface-variant hover:bg-surface-container-lowest hover:text-on-surface"
              title={tr("Fermer le volet")}
              aria-label={tr("Fermer le volet")}
              type="button"
              onClick={onFermer}
            >
              <Icon name="close" size="md" />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-space-md">
          <Anneau pct={tiers.score} teinte={teinte} taille="lg">
            <span className={TEINTES[teinte].texte}>{tiers.score}</span>
            <span className="mt-0.5 text-nano font-normal text-outline">/100</span>
          </Anneau>
          <div className="grid flex-1 grid-cols-2 gap-x-space-md gap-y-space-xs">
            {d.piliers.map((p) => (
              <div key={p.libelle} title={p.appreciation}>
                <div className="flex justify-between gap-1 text-mini">
                  <span className="truncate text-on-surface-variant">{tr(p.libelle)}</span>
                  <span className={cn("font-semibold tabular", TEINTES[PILIER[p.ton]].texte)}>{p.score}</span>
                </div>
                <div className="mt-1">
                  <Jauge pct={p.score} teinte={PILIER[p.ton]} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </header>

      <div role="tablist" aria-label={tr("Dossier du tiers")} className="flex gap-1 overflow-x-auto border-b border-outline-variant/30 px-space-sm">
        {onglets.map((o) => (
          <button
            key={o.id}
            type="button"
            role="tab"
            aria-selected={onglet === o.id}
            onClick={() => setOnglet(o.id)}
            className={cn(
              "flex items-center gap-1 px-space-sm py-2 text-label-sm font-semibold whitespace-nowrap transition-colors",
              onglet === o.id ? "text-primary shadow-[inset_0_-2px_0_var(--color-primary)]" : "text-on-surface-variant hover:text-on-surface",
            )}
          >
            {o.libelle}
            {o.n ? <span className="rounded-full bg-surface-container px-1.5 text-mini tabular">{o.n}</span> : null}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="flex flex-col gap-space-md p-space-md">
        {onglet === "synthese" && (
          <>
            <section>
              <div className="flex items-center justify-between">
                <TitreSection>{tr("Points de contrôle")}</TitreSection>
                <span className="text-mini text-on-surface-variant tabular">{tr("{n} sur {total} conformes", { n: valides, total: d.checklist.length })}</span>
              </div>
              <Checklist points={d.checklist.slice(0, 4)} />
            </section>
            <TuilesContrat tiers={tiers} />
            <Circuit circuit={d.circuit} />
          </>
        )}
        {onglet === "diligence" && (
          <>
            <section>
              <div className="flex items-center justify-between">
                <TitreSection>{tr("Points de contrôle")}</TitreSection>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-mini font-semibold",
                    tiers.dueDiligence.etat === "expire" ? "bg-danger-tint text-danger" : tiers.dueDiligence.etat === "attente" ? "bg-warning-tint text-warning" : "bg-success-tint text-success",
                  )}
                >
                  {tr(tiers.dueDiligence.libelle)}
                </span>
              </div>
              <Checklist points={d.checklist} />
            </section>
            <section className="flex items-center gap-space-sm rounded-xl bg-surface-container-low p-space-sm">
              <span className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-forest-tint text-primary">
                <Icon name="quiz" size="md" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-label-sm font-semibold text-on-surface">{tr("Questionnaire d’évaluation")}</span>
                <span className="block text-mini text-on-surface-variant tabular">{tr("{n} questions", { n: d.nombreQuestions })}</span>
              </span>
              <Questionnaire tiers={tiers} />
            </section>
          </>
        )}
        {onglet === "contrat" && (
          <>
            <section className="rounded-xl border border-outline-variant/40 p-space-sm">
              <span className="block text-label-sm font-semibold text-on-surface">{tr(d.contrat.titre)}</span>
              <span className="block font-mono text-mini text-outline tabular">{d.contrat.reference}</span>
              <span className="mt-1 block text-caption text-on-surface-variant tabular">{tr("Expire {expiration}", { expiration: d.contrat.expiration })}</span>
            </section>
            <TuilesContrat tiers={tiers} />
          </>
        )}
        {onglet === "alertes" &&
          (d.alertes.length === 0 ? (
            <p className="text-body-sm text-on-surface-variant">{tr("Aucune alerte sur ce tiers.")}</p>
          ) : (
            <ol className="flex flex-col">
              {d.alertes.map((a, k) => (
                <li key={k} className="relative flex gap-space-sm pb-space-md last:pb-0">
                  {k < d.alertes.length - 1 && <span className="absolute top-4 bottom-0 left-1 w-px bg-outline-variant/50" aria-hidden />}
                  <span className={cn("mt-1.5 h-2 w-2 flex-none rounded-full", TEINTES[ALERTE[a.ton]].plein)} />
                  <span className="min-w-0">
                    <span className="flex items-center gap-2 text-mini">
                      <span className={cn("font-semibold", TEINTES[ALERTE[a.ton]].texte)}>{tr(a.categorie)}</span>
                      <span className="text-outline tabular">{a.date}</span>
                    </span>
                    <span className="mt-0.5 block text-caption text-on-surface">{tr(a.texte)}</span>
                  </span>
                </li>
              ))}
            </ol>
          ))}
      </div>

      <footer className="mt-auto flex gap-space-sm border-t border-outline-variant/30 bg-surface-container-low px-space-md py-space-sm">
        <BoutonConfirme
          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary-container px-space-md text-label-sm font-semibold text-on-primary transition-colors hover:bg-primary"
          demande={{
            titre: "Valider l’agrément",
            description: "La demande d’agrément final part au Comité des Risques avec le dossier de due diligence.",
            icone: "verified",
            envoi: "Soumettre au comité",
            toast: "Agrément soumis",
            detail: tr("Demande d'agrément final de {nom} transmise au Comité des Risques.", { nom: tiers.nom }),
            recapitulatif: <Recap lignes={[["Tiers", tiers.nom]]} />,
            champs: [{ nom: "avis", label: "Avis motivé", type: "zone", requis: true }],
          }}
        >
          <Icon name="verified" size="sm" />
          {tr("Valider l'agrément")}
        </BoutonConfirme>
        <BoutonConfirme
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-surface-container-lowest px-space-md text-label-sm font-medium text-on-surface transition-colors hover:bg-surface-container"
          demande={{
            titre: "Planifier un audit sur site",
            description: "La mission s’ajoute au plan d’audit ; le tiers est prévenu selon la clause d’audit du contrat.",
            icone: "assignment_turned_in",
            envoi: "Planifier l’audit",
            toast: "Audit sur site planifié",
            detail: tr("Mission d'audit sur site de {nom} ajoutée au plan d'audit.", { nom: tiers.nom }),
            recapitulatif: <Recap lignes={[["Tiers", tiers.nom]]} />,
            champs: [
              { nom: "date", label: "Date souhaitée", type: "date", requis: true, demi: true },
              { nom: "auditeur", label: "Chef de mission", demi: true },
              { nom: "objet", label: "Objet de l’audit", type: "zone" },
            ],
          }}
        >
          <Icon name="assignment_turned_in" size="sm" />
          {tr("Audit sur site")}
        </BoutonConfirme>
      </footer>
    </article>
  );
}

function Checklist({ points }: { points: PointChecklist[] }) {
  const tr = useT();
  return (
    <ul className="mt-space-xs flex flex-col gap-1.5">
      {points.map((p) => (
        <li key={p.libelle} className="flex items-center gap-2 text-caption">
          <Icon name={CHECKLIST[p.etat].icone} size="sm" className={CHECKLIST[p.etat].classe} />
          <span className="min-w-0 flex-1 truncate text-on-surface">{tr(p.libelle)}</span>
          <span className="flex-none text-mini text-on-surface-variant">{tr(p.resultat)}</span>
        </li>
      ))}
    </ul>
  );
}

function TuilesContrat({ tiers }: { tiers: Tiers }) {
  const tr = useT();
  const c = tiers.dossier.contrat;
  const tuiles: [string, string, string, string?][] = [
    [tr("Contrat"), c.reference, tr("Fin {date}", { date: c.expiration })],
    [tr("SLA garanti"), c.garantieSla, ""],
    [tr("Droit d’audit"), c.droitAudit, c.droitAuditConforme ? tr("Conforme") : tr("Non conforme"), c.droitAuditConforme ? undefined : "text-danger"],
    [tr("Dernier test PCA"), c.dernierTestPca, tr("Réversibilité : {preavis}", { preavis: c.preavisReversibilite })],
  ];
  return (
    <div className="grid grid-cols-2 gap-space-xs">
      {tuiles.map(([l, v, s, alerte]) => (
        <div key={l} className="min-w-0 rounded-lg bg-surface-container-low p-space-sm">
          <span className="block text-mini text-outline">{l}</span>
          <span className={cn("mt-0.5 block truncate text-label-sm font-semibold tabular", alerte ?? "text-on-surface")}>{tr(v)}</span>
          {s && <span className={cn("block truncate text-mini", alerte ?? "text-on-surface-variant")}>{s}</span>}
        </div>
      ))}
    </div>
  );
}

function Circuit({ circuit }: { circuit: CircuitValidation }) {
  const tr = useT();
  return (
    <section className="flex flex-col gap-space-sm">
      <div className="flex items-center justify-between">
        <TitreSection>{tr("Circuit de validation")}</TitreSection>
        <PastillePoint teinte={VISA[circuit.visaTon]}>{tr(circuit.visa)}</PastillePoint>
      </div>
      <ol className="flex">
        {circuit.etapes.map((e, k) => (
          <li key={e.libelle} className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="flex items-center">
              <span
                className={cn(
                  "flex h-5 w-5 flex-none items-center justify-center rounded-full text-nano font-bold",
                  e.etat === "valide" && "bg-primary-container text-on-primary",
                  e.etat === "bloquee" && "border-2 border-warning bg-surface-container-lowest text-warning",
                  e.etat === "a-venir" && "bg-surface-container text-outline",
                )}
              >
                {e.etat === "valide" ? <Icon name="check" size="xs" /> : k + 1}
              </span>
              {k < circuit.etapes.length - 1 && <span className={cn("mx-1.5 h-0.5 flex-1 rounded-full", e.etat === "valide" ? "bg-primary-container" : "bg-surface-container-high")} />}
            </span>
            <span className={cn("truncate text-mini font-semibold", e.etat === "a-venir" ? "text-outline" : e.etat === "bloquee" ? "text-warning" : "text-on-surface")} title={tr(e.libelle)}>
              {tr(e.libelle)}
            </span>
          </li>
        ))}
      </ol>
      {circuit.resolution && (
        <p className="flex items-start gap-1.5 rounded-lg bg-warning-tint p-space-sm text-mini text-warning">
          <Icon name="info" size="xs" className="mt-px flex-none" />
          {tr(circuit.resolution)}
        </p>
      )}
    </section>
  );
}

function Questionnaire({ tiers }: { tiers: Tiers }) {
  const tr = useT();
  const classe =
    "inline-flex h-8 flex-none items-center gap-1 rounded-lg border border-line bg-surface-container-lowest px-space-sm text-label-sm font-semibold text-primary hover:bg-surface-container";
  if (tiers.questionnaireToken)
    return (
      <Link className={classe} href={`/externe/questionnaire/${tiers.questionnaireToken}`}>
        {tr("Ouvrir")}
        <Icon name="arrow_forward" size="xs" />
      </Link>
    );
  return (
    <BoutonConfirme
      className={classe}
      demande={{
        titre: "Consulter le questionnaire archivé",
        description: "Les dernières réponses du tiers sont versées dans son dossier complet.",
        icone: "quiz",
        envoi: "Consulter",
        toast: "Questionnaire archivé",
        detail: tr("Dernières réponses de {nom} disponibles dans le dossier complet.", { nom: tiers.nom }),
        ton: "info",
        recapitulatif: <Recap lignes={[["Tiers", tiers.nom]]} />,
      }}
    >
      {tr("Consulter")}
    </BoutonConfirme>
  );
}
