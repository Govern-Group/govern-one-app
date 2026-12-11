import Link from "next/link";
import { Fragment } from "react";
import { Icon } from "@/components/ui";
import { BoutonConfirme, Recap } from "@/features/commun/confirmation";
import { cn } from "@/lib/cn";
import type { NiveauRisque } from "@/types/commun";
import type {
  AlerteTiers,
  CircuitValidation,
  DossierTiers as Dossier,
  PilierEvaluation,
  PointChecklist,
  Tiers,
} from "@/types/tiers";
import { useT } from "@/i18n/client";

const TITRE_SECTION =
  "font-caption text-caption text-outline uppercase font-bold tracking-wider";
const SECTION =
  "flex flex-col gap-space-xs pt-space-xs border-t border-surface-container";

const TON_SCORE: Record<NiveauRisque, string> = {
  faible: "text-primary",
  modere: "text-on-surface",
  eleve: "text-tertiary-container",
  critique: "text-error",
};

const PASTILLE_STATUT: Record<Dossier["statutTon"], string> = {
  surveillance: "bg-secondary",
  approuve: "bg-primary-container",
  alerte: "bg-error",
  neutre: "bg-outline",
};

const CHECKLIST: Record<
  PointChecklist["etat"],
  { icone: string; ton: string }
> = {
  conforme: { icone: "check_circle", ton: "text-secondary" },
  reserve: { icone: "warning", ton: "text-tertiary-container" },
  "non-conforme": { icone: "cancel", ton: "text-error" },
};

const PILIER: Record<
  PilierEvaluation["ton"],
  {
    carte: string;
    libelle: string;
    score: string;
    appreciation: string;
    barre: string;
  }
> = {
  fort: {
    carte: "bg-surface-container-low",
    libelle: "text-outline",
    score: "text-primary",
    appreciation: "text-secondary",
    barre: "bg-primary-container",
  },
  optimal: {
    carte: "bg-surface-container-low",
    libelle: "text-outline",
    score: "text-primary",
    appreciation: "text-secondary",
    barre: "bg-secondary",
  },
  alerte: {
    carte: "bg-tertiary-fixed/30",
    libelle: "text-on-tertiary-fixed",
    score: "text-tertiary-container",
    appreciation: "text-tertiary-container font-semibold",
    barre: "bg-tertiary-container",
  },
  modere: {
    carte: "bg-surface-container-low",
    libelle: "text-outline",
    score: "text-primary",
    appreciation: "text-outline",
    barre: "bg-primary-fixed-dim",
  },
};

const PASTILLE_ALERTE: Record<AlerteTiers["ton"], string> = {
  critique: "bg-error",
  positif: "bg-secondary",
  neutre: "bg-outline",
};

const VISA: Record<CircuitValidation["visaTon"], string> = {
  provisoire: "bg-tertiary-fixed text-on-tertiary-fixed",
  accorde: "bg-secondary-container text-on-secondary-container",
  suspendu: "bg-error-container text-on-error-container",
};

const ETAPE = {
  valide: {
    rond: "bg-primary-container text-on-primary",
    libelle: "text-primary",
    trait: "bg-primary-container",
  },
  bloquee: {
    rond: "bg-tertiary-container text-on-tertiary",
    libelle: "text-tertiary-container",
    trait: "bg-tertiary-container",
  },
  "a-venir": {
    rond: "bg-surface-container-high text-outline",
    libelle: "text-outline",
    trait: "bg-surface-container-high",
  },
} as const;

const ICONE_BOUTON =
  "p-1 rounded text-outline hover:text-on-surface hover:bg-surface-container";

/** Volet d'inspection du tiers sélectionné dans le registre. */
export function DossierTiers({
  tiers,
  onFermer,
}: {
  tiers: Tiers;
  onFermer: () => void;
}) {
  const tr = useT();
  const d = tiers.dossier;
  const valides = d.checklist.filter((p) => p.etat === "conforme").length;
  const lienQuestionnaire = tiers.questionnaireToken
    ? `/externe/questionnaire/${tiers.questionnaireToken}`
    : null;
  const libelleQuestions = `Voir détails (${d.nombreQuestions} questions)`;
  return (
    <div className="flex flex-col gap-space-md rounded-2xl border border-line bg-surface-container-lowest p-space-xl">
      <div className="flex items-start justify-between border-b border-surface-container pb-space-sm">
        <div className="flex min-w-0 flex-col">
          <div className="flex items-center gap-2">
            <span className="rounded bg-primary-container px-1.5 py-0.5 font-caption text-tiny font-bold text-on-primary tabular">
              {tr("TIER-ID {numero}", { numero: tiers.numero })}
            </span>
            <span
              className={cn(
                "rounded px-1.5 py-0.5 font-caption text-tiny font-bold",
                tiers.psee
                  ? "bg-error-container text-on-error-container"
                  : "bg-surface-container-high text-on-surface-variant",
              )}
            >
              {d.badge}
            </span>
          </div>
          <h2 className="mt-1 truncate font-headline-sm text-headline-sm font-bold text-primary">
            {tiers.nom}
          </h2>
          <span className="font-caption text-caption text-outline">
            {d.entite}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <BoutonConfirme
            className={ICONE_BOUTON}
            title={tr("Ouvrir le dossier complet")}
            aria-label={tr("Ouvrir le dossier complet")}
            demande={{
              titre: "Ouvrir le dossier complet",
              description:
                "Le dossier du tiers s’ouvre dans la GED ; la consultation est tracée.",
              icone: "folder_open",
              envoi: "Ouvrir",
              toast: "Dossier complet",
              detail: tr("Ouverture du dossier {nom} dans la GED.", {
                nom: tiers.nom,
              }),
              ton: "info",
              recapitulatif: <Recap lignes={[["Tiers", tiers.nom]]} />,
            }}
          >
            <Icon name="open_in_new" size="md" />
          </BoutonConfirme>
          <button
            className={ICONE_BOUTON}
            title={tr("Fermer le volet")}
            aria-label={tr("Fermer le volet")}
            type="button"
            onClick={onFermer}
          >
            <Icon name="close" size="md" />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-lg bg-surface-container-low p-space-sm">
        <div className="flex flex-col">
          <span className="font-caption text-caption font-semibold text-outline uppercase">
            {tr("Statut Prudentiel")}
          </span>
          <div className="mt-0.5 flex items-center gap-1.5">
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                PASTILLE_STATUT[d.statutTon],
              )}
            />
            <span className="font-label-sm text-label-sm font-bold text-on-surface">
              {d.statutPrudentiel}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <span className="font-caption text-caption font-semibold text-outline uppercase">
            {tr("Score Risque Global")}
          </span>
          <span
            className={cn(
              "font-headline-sm text-headline-sm font-bold tabular",
              TON_SCORE[tiers.niveau],
            )}
          >
            {tiers.score}{" "}
            <span className="text-caption font-normal text-outline">/ 100</span>
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-space-xs">
        <div className="flex items-center justify-between">
          <span className={TITRE_SECTION}>
            {tr("1. Due Diligence Checklist")}
          </span>
          <span className="font-caption text-caption font-semibold text-secondary tabular">
            {valides}/{d.checklist.length} Validés
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          {d.checklist.map((p) => (
            <div
              key={p.libelle}
              className="flex items-center justify-between rounded bg-surface-container-lowest p-2 transition-colors hover:bg-surface-container-low"
            >
              <div className="flex items-center gap-2">
                <Icon
                  name={CHECKLIST[p.etat].icone}
                  size="md"
                  className={CHECKLIST[p.etat].ton}
                />
                <span className="font-body-sm text-body-sm text-on-surface">
                  {tr(p.libelle)}
                </span>
              </div>
              <span
                className={cn(
                  "font-caption text-caption font-semibold",
                  CHECKLIST[p.etat].ton,
                )}
              >
                {p.resultat}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className={SECTION}>
        <div className="flex items-center justify-between">
          <span className={TITRE_SECTION}>
            {tr("2. Scores par Pilier d'Évaluation")}
          </span>
          {lienQuestionnaire ? (
            <Link
              className="font-caption text-caption font-semibold text-primary hover:underline"
              href={lienQuestionnaire}
            >
              {libelleQuestions}
            </Link>
          ) : (
            <BoutonConfirme
              className="font-caption text-caption font-semibold text-primary hover:underline"
              demande={{
                titre: "Consulter le questionnaire archivé",
                description:
                  "Les dernières réponses du tiers sont versées dans son dossier complet.",
                icone: "quiz",
                envoi: "Consulter",
                toast: "Questionnaire archivé",
                detail: tr(
                  "Dernières réponses de {nom} disponibles dans le dossier complet.",
                  { nom: tiers.nom },
                ),
                ton: "info",
                recapitulatif: (
                  <Recap
                    lignes={[
                      ["Tiers", tiers.nom],
                      ["Questionnaire", libelleQuestions],
                    ]}
                  />
                ),
              }}
            >
              {libelleQuestions}
            </BoutonConfirme>
          )}
        </div>
        <div className="mt-1 grid grid-cols-2 gap-space-xs">
          {d.piliers.map((p) => {
            const t = PILIER[p.ton];
            return (
              <div
                key={p.libelle}
                className={cn("flex flex-col rounded p-2", t.carte)}
              >
                <span className={cn("font-caption text-caption", t.libelle)}>
                  {tr(p.libelle)}
                </span>
                <div className="mt-1 flex items-baseline justify-between">
                  <span
                    className={cn(
                      "font-headline-sm text-headline-sm font-bold tabular",
                      t.score,
                    )}
                  >
                    {p.score}%
                  </span>
                  <span
                    className={cn("font-caption text-caption", t.appreciation)}
                  >
                    {p.appreciation}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-container-high">
                  <div
                    className={cn("h-full rounded-full", t.barre)}
                    style={{ width: `${p.score}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className={SECTION}>
        <span className={TITRE_SECTION}>
          {tr("3. Contrats, SLA & Clauses Réglementaires")}
        </span>
        <div className="flex flex-col gap-2 rounded bg-surface-container-low p-2.5">
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm font-bold text-on-surface">
                {tr(d.contrat.titre)}
              </span>
              <span className="font-caption text-caption text-outline tabular">
                {tr("Réf. : {reference}", { reference: d.contrat.reference })}
              </span>
            </div>
            <span className="rounded bg-surface-container-highest px-1.5 py-0.5 font-caption text-caption font-semibold text-on-surface-variant tabular">
              {tr("Expire {expiration}", { expiration: d.contrat.expiration })}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1 font-caption text-caption text-on-surface-variant">
            {[
              {
                libelle: tr("Droit d'audit régulateur"),
                valeur: d.contrat.droitAudit,
                ton: d.contrat.droitAuditConforme
                  ? "text-secondary"
                  : "text-error",
              },
              {
                libelle: tr("Préavis de réversibilité"),
                valeur: d.contrat.preavisReversibilite,
                ton: "text-on-surface",
              },
              {
                libelle: tr("Garantie SLA contractuelle"),
                valeur: d.contrat.garantieSla,
                ton: "text-on-surface",
              },
              {
                libelle: tr("Dernier test PCA"),
                valeur: d.contrat.dernierTestPca,
                ton: "text-primary",
              },
            ].map((c) => (
              <div key={c.libelle}>
                <span className="text-outline">{tr(c.libelle)}&nbsp;:</span>
                <span className={cn("block font-semibold tabular", c.ton)}>
                  {c.valeur}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={SECTION}>
        <span className={TITRE_SECTION}>
          {tr("4. Flux d'Alertes en Direct & Signaux Faibles")}
        </span>
        <div className="flex flex-col gap-2">
          {d.alertes.map((a) => (
            <div key={a.date + a.categorie} className="flex items-start gap-2">
              <span
                className={cn(
                  "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                  PASTILLE_ALERTE[a.ton],
                )}
              />
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5 font-caption text-caption">
                  <span className="font-bold text-on-surface tabular">
                    {a.date}
                  </span>
                  <span className="text-outline">• {a.categorie}</span>
                </div>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  {tr(a.texte)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={SECTION}>
        <div className="flex items-center justify-between">
          <span className={TITRE_SECTION}>
            {tr("5. Circuit de Validation Réglementaire")}
          </span>
          <span
            className={cn(
              "rounded px-1.5 py-0.5 font-caption text-caption font-bold",
              VISA[d.circuit.visaTon],
            )}
          >
            {d.circuit.visa}
          </span>
        </div>
        <div className="relative flex items-center justify-between p-2">
          {d.circuit.etapes.map((e, i) => (
            <Fragment key={e.libelle}>
              {i > 0 && (
                <div
                  className={cn("-mx-2 mb-4 h-0.5 flex-1", ETAPE[e.etat].trait)}
                />
              )}
              <div className="z-10 flex flex-col items-center">
                <div
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full font-caption text-mini font-bold",
                    ETAPE[e.etat].rond,
                  )}
                >
                  {e.etat === "valide"
                    ? "✓"
                    : e.etat === "bloquee"
                      ? "!"
                      : i + 1}
                </div>
                <span
                  className={cn(
                    "mt-1 font-caption text-tiny font-semibold",
                    ETAPE[e.etat].libelle,
                  )}
                >
                  {tr(e.libelle)}
                </span>
              </div>
            </Fragment>
          ))}
        </div>
        {d.circuit.resolution && (
          <div className="flex items-start gap-1.5 rounded bg-tertiary-fixed/30 p-2 font-caption text-caption text-on-tertiary-fixed">
            <Icon
              name="info"
              size="sm"
              className="mt-0.5 shrink-0 text-tertiary-container"
            />
            <span>{d.circuit.resolution}</span>
          </div>
        )}
        <div className="mt-space-xs grid grid-cols-2 gap-space-xs">
          <BoutonConfirme
            className="flex h-9 items-center justify-center gap-1 rounded bg-surface-container-low font-label-sm text-label-sm text-on-surface shadow-xs transition-colors hover:bg-surface-container"
            demande={{
              titre: "Planifier un audit sur site",
              description:
                "La mission s’ajoute au plan d’audit ; le tiers est prévenu selon la clause d’audit du contrat.",
              icone: "assignment_turned_in",
              envoi: "Planifier l’audit",
              toast: "Audit sur site planifié",
              detail: tr(
                "Mission d'audit sur site de {nom} ajoutée au plan d'audit.",
                { nom: tiers.nom },
              ),
              recapitulatif: <Recap lignes={[["Tiers", tiers.nom]]} />,
              champs: [
                {
                  nom: "date",
                  label: "Date souhaitée",
                  type: "date",
                  requis: true,
                  demi: true,
                },
                { nom: "auditeur", label: "Chef de mission", demi: true },
                { nom: "objet", label: "Objet de l’audit", type: "zone" },
              ],
            }}
          >
            <Icon name="assignment_turned_in" size="sm" />
            <span>{tr("Audit sur site")}</span>
          </BoutonConfirme>
          <BoutonConfirme
            className="flex h-9 items-center justify-center gap-1 rounded bg-primary-container font-label-sm text-label-sm text-on-primary shadow-xs transition-colors hover:bg-primary"
            demande={{
              titre: "Valider l’agrément",
              description:
                "La demande d’agrément final part au Comité des Risques avec le dossier de due diligence.",
              icone: "verified",
              envoi: "Soumettre au comité",
              toast: "Agrément soumis",
              detail: tr(
                "Demande d'agrément final de {nom} transmise au Comité des Risques.",
                { nom: tiers.nom },
              ),
              recapitulatif: <Recap lignes={[["Tiers", tiers.nom]]} />,
              champs: [
                {
                  nom: "avis",
                  label: "Avis motivé",
                  type: "zone",
                  requis: true,
                },
              ],
            }}
          >
            <Icon name="verified" size="sm" />
            <span>{tr("Valider l'agrément")}</span>
          </BoutonConfirme>
        </div>
      </div>
    </div>
  );
}
