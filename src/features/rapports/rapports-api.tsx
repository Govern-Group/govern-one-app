"use client";

import { useState, useTransition } from "react";
import {
  Badge,
  type BadgeTone,
  Button,
  EmptyState,
  Field,
  Icon,
  Input,
  Select,
  Textarea,
} from "@/components/ui";
import type {
  PlanificationReelle,
  RapportReel,
  RapportsReels,
} from "@/lib/api/rapports-reels";
import { cn } from "@/lib/cn";
import { SECTIONS_RAPPORT, TYPES_RAPPORT } from "./libelles";
import {
  enregistrerModele,
  erratumRapport,
  etapeRapport,
  genererRapport,
  lireDetailPlanification,
  piloterPlanification,
  planifierRapport,
  revoirRapport,
  traduireRapport,
  type DetailPlanification,
  type EtatRapport,
} from "./actions-rapport";
import { Recap } from "@/features/commun/confirmation";
import { ModaleOperation } from "@/features/commun/modale-operation";
import { useT } from "@/i18n/client";

type Operation = (e: EtatRapport, f: FormData) => Promise<EtatRapport>;

const CARTE =
  "rounded-2xl border border-line bg-surface-container-lowest p-space-lg";

export const STATUTS_RAPPORT: Record<
  string,
  { libelle: string; ton: BadgeTone }
> = {
  draft: { libelle: "Brouillon", ton: "muted" },
  generated: { libelle: "Brouillon", ton: "muted" },
  submitted: { libelle: "En validation", ton: "warning" },
  "in-review": { libelle: "En validation", ton: "warning" },
  returned: { libelle: "Renvoyé", ton: "danger-soft" },
  rejected: { libelle: "Renvoyé", ton: "danger-soft" },
  approved: { libelle: "Validé", ton: "info" },
  frozen: { libelle: "Figé et signé", ton: "success" },
};

const PERIODICITES: Record<string, string> = {
  daily: "Quotidienne",
  weekly: "Hebdomadaire",
  monthly: "Mensuelle",
  quarterly: "Trimestrielle",
};
const JOURS = [
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
  "Dimanche",
];

/** Fenêtre partagée autour d’une action serveur de ce module. */
function Modale(
  props: Omit<
    Parameters<typeof ModaleOperation<EtatRapport>>[0],
    "operation"
  > & { operation: Operation },
) {
  return <ModaleOperation {...props} />;
}

/** Étape du circuit (rafraîchir, soumettre, figer) : confirmée dans la fenêtre partagée. */
function BoutonEtape({
  rapport,
  etape,
  libelle,
  icone,
  variante = "secondary",
}: {
  rapport: string;
  etape: string;
  libelle: string;
  icone: string;
  variante?: "primary" | "secondary";
}) {
  const t = useT();
  const textes: Record<string, string> = {
    refresh:
      "Les données du rapport sont recalculées ; le brouillon actuel est remplacé.",
    submit:
      "Le rapport part en validation ; il n’est plus modifiable pendant la revue.",
    freeze:
      "Le rapport est figé et signé : il ne pourra plus être modifié, seulement corrigé par erratum.",
  };
  return (
    <Modale
      titre={libelle}
      description={t(
        textes[etape] ??
          "Confirmez l’opération ; elle est tracée dans l’historique du rapport.",
      )}
      icone={icone}
      operation={etapeRapport}
      toast={libelle}
      envoyer={libelle}
      declencheur={(ouvrir) => (
        <Button
          type="button"
          size="sm"
          variant={variante}
          icon={icone}
          onClick={ouvrir}
        >
          {libelle}
        </Button>
      )}
    >
      <input type="hidden" name="id" value={rapport} />
      <input type="hidden" name="etape" value={etape} />
      <Recap lignes={[["Rapport", rapport]]} />
    </Modale>
  );
}

/* ------------------------------------------------------------------ En-tête */

export function ActionsEnTeteRapports({ donnees }: { donnees: RapportsReels }) {
  return (
    <div className="flex flex-wrap gap-space-sm">
      <NouveauModele
        indicateurs={donnees.options.indicateurs}
        modules={donnees.options.modules}
      />
      <Generer donnees={donnees} />
      <Planifier donnees={donnees} />
    </div>
  );
}

function NouveauModele({
  indicateurs,
  modules,
}: {
  indicateurs: { cle: string; libelle: string }[];
  modules: string[];
}) {
  const t = useT();
  // Sections de conformité et d’audit : seulement si l’Édition comporte ces modules.
  const sections = Object.entries(SECTIONS_RAPPORT).filter(([cle]) =>
    cle === "compliance"
      ? modules.includes("compliance")
      : cle === "audit-synthesis"
        ? modules.includes("audit")
        : true,
  );
  const [choisies, setChoisies] = useState([
    "text",
    "risks-top",
    "actions-overdue",
    ...(indicateurs.length ? ["kpis"] : []),
  ]);
  return (
    <Modale
      id="nouveau-modele"
      titre={t("Modèle de rapport")}
      description={t(
        "Une clé existante crée une nouvelle version du modèle ; les rapports déjà générés gardent la leur.",
      )}
      operation={enregistrerModele}
      toast={t("Modèle enregistré")}
      envoyer={t("Enregistrer")}
      declencheur={(ouvrir) => (
        <Button variant="secondary" icon="post_add" onClick={ouvrir}>
          Modèle
        </Button>
      )}
    >
      <Field label={t("Intitulé")} required htmlFor="modele-titre">
        <Input
          id="modele-titre"
          name="title"
          required
          placeholder={t("Rapport trimestriel à la Direction")}
        />
      </Field>
      <Field
        label={t("Clé")}
        required
        htmlFor="modele-cle"
        hint={t("Identifiant stable : minuscules et tirets.")}
      >
        <Input
          id="modele-cle"
          name="key"
          required
          placeholder="rapport-direction"
        />
      </Field>
      <Field label={t("Destinataire")} required htmlFor="modele-type">
        <Select
          id="modele-type"
          name="kind"
          options={Object.entries(TYPES_RAPPORT).map(([value, label]) => ({
            value,
            label,
          }))}
        />
      </Field>
      <fieldset className="flex flex-col gap-space-sm">
        <legend className="mb-1 text-label-sm font-semibold text-on-surface">
          {t("Sections (dans l’ordre)")}
        </legend>
        {sections.map(([cle, libelle]) => (
          <div key={cle} className="flex flex-col gap-space-xs">
            <label className="flex items-center gap-space-sm text-body-sm text-on-surface">
              <input
                type="checkbox"
                name="sections"
                value={cle}
                checked={choisies.includes(cle)}
                disabled={cle === "kpis" && !indicateurs.length}
                onChange={(e) =>
                  setChoisies((c) =>
                    e.target.checked ? [...c, cle] : c.filter((x) => x !== cle),
                  )
                }
              />{" "}
              {libelle}
              {cle === "kpis" && !indicateurs.length && (
                <span className="text-caption text-on-surface-variant">
                  {t(
                    "(définissez d’abord un indicateur sur le tableau de bord)",
                  )}
                </span>
              )}
            </label>
            {cle === "text" && choisies.includes(cle) && (
              <Textarea
                aria-label={t("Texte de la section")}
                name="texte"
                rows={2}
                required
                placeholder={t("Message d’introduction du rapport")}
                className="ml-6"
              />
            )}
            {cle === "kpis" && choisies.includes(cle) && (
              <div className="ml-6 flex flex-col gap-1">
                {indicateurs.map((i) => (
                  <label
                    key={i.cle}
                    className="flex items-center gap-space-sm text-caption text-on-surface"
                  >
                    <input
                      type="checkbox"
                      name="kpiKeys"
                      value={i.cle}
                      defaultChecked
                    />{" "}
                    {t(i.libelle)}
                  </label>
                ))}
              </div>
            )}
            {cle === "risks-top" && choisies.includes(cle) && (
              <label className="ml-6 flex items-center gap-space-sm text-caption text-on-surface-variant">
                {t("Nombre de risques")}{" "}
                <Input
                  name="limit"
                  type="number"
                  min={1}
                  max={50}
                  defaultValue={5}
                  className="w-20"
                  aria-label={t("Nombre de risques")}
                />
              </label>
            )}
          </div>
        ))}
      </fieldset>
    </Modale>
  );
}

function ChampsModeleEntite({
  donnees,
  prefixe,
}: {
  donnees: RapportsReels;
  prefixe: string;
}) {
  const t = useT();
  return (
    <>
      <Field label={t("Modèle")} required htmlFor={`${prefixe}-modele`}>
        <Select
          id={`${prefixe}-modele`}
          name="templateKey"
          options={donnees.modeles.map((m) => ({
            value: m.cle,
            label: `${m.titre}${m.version ? ` (v${m.version})` : ""}`,
          }))}
        />
      </Field>
      <Field label={t("Entité")} required htmlFor={`${prefixe}-entite`}>
        <Select
          id={`${prefixe}-entite`}
          name="entityId"
          options={donnees.options.entites.map((e) => ({
            value: e.id,
            label: e.libelle,
          }))}
        />
      </Field>
    </>
  );
}

function Generer({ donnees }: { donnees: RapportsReels }) {
  const t = useT();
  if (!donnees.modeles.length) return null;
  return (
    <Modale
      id="generer-rapport"
      ancre="generer-un-rapport"
      titre={t("Générer un rapport")}
      description={t(
        "Le rapport fige un instantané des données de la période ; il reste rafraîchissable jusqu’à sa soumission.",
      )}
      operation={genererRapport}
      toast={t("Rapport généré")}
      envoyer={t("Générer")}
      declencheur={(ouvrir) => (
        <Button icon="summarize" onClick={ouvrir}>
          Générer
        </Button>
      )}
    >
      <ChampsModeleEntite donnees={donnees} prefixe="gen" />
      <div className="grid grid-cols-2 gap-space-md">
        <Field label={t("Du")} required htmlFor="gen-du">
          <Input
            id="gen-du"
            name="from"
            type="date"
            required
            defaultValue={donnees.debutMois}
          />
        </Field>
        <Field label={t("Au")} required htmlFor="gen-au">
          <Input
            id="gen-au"
            name="to"
            type="date"
            required
            defaultValue={donnees.aujourdHui}
          />
        </Field>
      </div>
      <Field
        label={t("Titre")}
        htmlFor="gen-titre"
        hint={t("Par défaut : celui du modèle.")}
      >
        <Input id="gen-titre" name="title" />
      </Field>
      <Field label={t("Langue")} htmlFor="gen-langue">
        <Select
          id="gen-langue"
          name="language"
          options={[
            { value: "fr", label: t("Français") },
            { value: "en", label: t("Anglais") },
          ]}
        />
      </Field>
    </Modale>
  );
}

function Planifier({ donnees }: { donnees: RapportsReels }) {
  const t = useT();
  const [periodicite, setPeriodicite] = useState("monthly");
  if (!donnees.modeles.length) return null;
  return (
    <Modale
      id="planifier-rapport"
      titre={t("Planifier une émission")}
      description={t(
        "Le rapport est généré automatiquement et adressé aux destinataires choisis.",
      )}
      operation={planifierRapport}
      toast={t("Émission planifiée")}
      envoyer={t("Planifier")}
      declencheur={(ouvrir) => (
        <Button variant="secondary" icon="schedule_send" onClick={ouvrir}>
          Planifier
        </Button>
      )}
    >
      <ChampsModeleEntite donnees={donnees} prefixe="plan" />
      <div className="grid grid-cols-2 gap-space-md">
        <Field label={t("Périodicité")} required htmlFor="plan-periodicite">
          <Select
            id="plan-periodicite"
            name="periodicity"
            value={periodicite}
            onChange={(e) => setPeriodicite(e.target.value)}
            options={Object.entries(PERIODICITES).map(([value, label]) => ({
              value,
              label,
            }))}
          />
        </Field>
        <Field label={t("Heure")} required htmlFor="plan-heure">
          <Input
            id="plan-heure"
            name="time"
            type="time"
            required
            defaultValue="08:00"
          />
        </Field>
      </div>
      {periodicite === "weekly" && (
        <Field label={t("Jour")} required htmlFor="plan-jour">
          <Select
            id="plan-jour"
            name="dayOfWeek"
            options={JOURS.map((label, k) => ({ value: String(k + 1), label }))}
          />
        </Field>
      )}
      {(periodicite === "monthly" || periodicite === "quarterly") && (
        <Field
          label={t("Jour du mois")}
          required
          htmlFor="plan-jour-mois"
          hint={t("31 = dernier jour du mois.")}
        >
          <Input
            id="plan-jour-mois"
            name="dayOfMonth"
            type="number"
            min={1}
            max={31}
            defaultValue={1}
          />
        </Field>
      )}
      <fieldset className="flex flex-col gap-space-xs">
        <legend className="mb-1 text-label-sm font-semibold text-on-surface">
          {t("Destinataires")}
        </legend>
        {donnees.options.destinataires.map((d) => (
          <label
            key={d.email}
            className="flex items-center gap-space-sm text-body-sm text-on-surface"
          >
            <input type="checkbox" name="recipients" value={d.email} /> {d.nom}{" "}
            <span className="text-caption text-on-surface-variant">
              {d.email}
            </span>
          </label>
        ))}
      </fieldset>
    </Modale>
  );
}

/* ---------------------------------------------------- Modèles et planifications */

export function ModelesApi({ donnees }: { donnees: RapportsReels }) {
  const t = useT();
  return (
    <>
      <section aria-labelledby="titre-modeles" className={CARTE}>
        <h2
          id="titre-modeles"
          className="mb-space-md text-label-md font-semibold text-on-surface"
        >
          {t("Modèles")}
        </h2>
        {donnees.modeles.length === 0 ? (
          <p className="text-body-sm text-on-surface-variant">
            {t(
              "Aucun modèle : créez-en un pour générer votre premier rapport.",
            )}
          </p>
        ) : (
          <ul className="flex flex-col gap-space-sm">
            {donnees.modeles.map((m) => (
              <li
                key={m.cle}
                className="rounded bg-surface-container-low p-space-sm"
              >
                <div className="flex items-start justify-between gap-space-sm">
                  <p className="text-body-sm font-semibold text-on-surface">
                    {t(m.titre)}
                  </p>
                  {m.version && (
                    <Badge tone="outline" mono>
                      v{m.version}
                    </Badge>
                  )}
                </div>
                <p className="text-caption text-on-surface-variant">
                  {TYPES_RAPPORT[m.type] ?? m.type} ·{" "}
                  {m.sections.map((s) => SECTIONS_RAPPORT[s] ?? s).join(", ")}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export function PlanificationsApi({ donnees }: { donnees: RapportsReels }) {
  const t = useT();
  return (
    <>
      <section aria-labelledby="titre-planifs" className={CARTE}>
        <h2
          id="titre-planifs"
          className="mb-space-md text-label-md font-semibold text-on-surface"
        >
          {t("Émissions planifiées")}
        </h2>
        {donnees.planifications.length === 0 ? (
          <p className="text-body-sm text-on-surface-variant">
            {t("Aucune émission planifiée.")}
          </p>
        ) : (
          <ul className="flex flex-col gap-space-sm">
            {donnees.planifications.map((p) => (
              <LignePlanification key={p.id} p={p} />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function HistoriquePlanification({ id }: { id: string }) {
  const t = useT();
  const [detail, setDetail] = useState<DetailPlanification | null>(null);
  const [enCours, lancer] = useTransition();
  if (!detail)
    return (
      <Button
        size="xs"
        variant="ghost"
        icon="history"
        disabled={enCours}
        className="self-start"
        onClick={() =>
          lancer(async () => setDetail(await lireDetailPlanification(id)))
        }
      >
        {enCours ? t("Chargement…") : t("Occurrences et historique")}
      </Button>
    );
  if (detail.erreur)
    return <p className="text-caption text-error">{detail.erreur}</p>;
  return (
    <div className="flex flex-col gap-1 rounded bg-surface-container-lowest p-space-xs text-caption text-on-surface-variant">
      {detail.occurrences.length === 0 && detail.historique.length === 0 && (
        <p>{t("Aucune occurrence ni événement.")}</p>
      )}
      {detail.occurrences.map((o, i) => (
        <p key={`o${i}`}>
          <span className="tabular">{o.date}</span> · {o.statut || t("prévue")}
          {o.rapport && ` · ${o.rapport}`}
          {o.detail && ` · ${o.detail}`}
        </p>
      ))}
      {detail.historique.map((h, i) => (
        <p key={`h${i}`}>
          <span className="tabular">{h.date}</span> · {h.action}
          {h.motif && ` · « ${h.motif} »`}
        </p>
      ))}
    </div>
  );
}

function LignePlanification({ p }: { p: PlanificationReelle }) {
  const t = useT();
  const suspendue = p.statut === "paused" || p.statut === "suspended";
  return (
    <li className="flex flex-col gap-space-xs rounded bg-surface-container-low p-space-sm">
      <div className="flex items-start justify-between gap-space-sm">
        <p className="text-body-sm font-semibold text-on-surface">{p.modele}</p>
        <Badge tone={suspendue ? "warning" : "success"}>
          {suspendue ? t("Suspendue") : t("Active")}
        </Badge>
      </div>
      <p className="text-caption text-on-surface-variant">
        {PERIODICITES[p.periodicite] ?? p.periodicite}
        {p.jour &&
          `, ${p.jour.startsWith("jour ") ? JOURS[Number(p.jour.slice(5)) - 1]?.toLowerCase() : p.jour}`}{" "}
        à {p.heure}
        {p.prochaine &&
          t(" · prochaine : {prochaine}", { prochaine: p.prochaine })}
      </p>
      <p className="text-caption text-on-surface-variant">
        <Icon name="mail" size="xs" className="mr-1 align-middle" />
        {p.destinataires} destinataire{p.destinataires > 1 ? "s" : ""} ·{" "}
        {p.entite}
        {p.reference && ` · ${p.reference}`}
      </p>
      {p.motif && (
        <p className="text-caption italic text-on-surface-variant">
          {t("Suspendue : « {motif} »", { motif: p.motif })}
        </p>
      )}
      {p.echecs > 0 && (
        <p className="text-caption text-error">
          {t("{echecs} émission(s) en échec consécutives", {
            echecs: p.echecs,
          })}
        </p>
      )}
      <HistoriquePlanification id={p.id} />
      <Modale
        id={`planif-${p.id}`}
        titre={t("Piloter la planification")}
        description={t(
          "Toute suspension, reprise ou suppression est motivée et tracée.",
        )}
        operation={piloterPlanification}
        toast={t("Planification mise à jour")}
        envoyer={t("Confirmer")}
        declencheur={(ouvrir) => (
          <Button
            size="xs"
            variant="ghost"
            icon="tune"
            onClick={ouvrir}
            className="self-start"
          >
            Gérer
          </Button>
        )}
      >
        <input type="hidden" name="id" value={p.id} />
        <Field label={t("Action")} required htmlFor={`planif-action-${p.id}`}>
          <Select
            id={`planif-action-${p.id}`}
            name="action"
            options={[
              suspendue
                ? { value: "resume", label: t("Reprendre") }
                : { value: "pause", label: t("Suspendre") },
              { value: "delete", label: t("Supprimer") },
            ]}
          />
        </Field>
        <Field
          label={t("Motif")}
          required
          htmlFor={`planif-motif-${p.id}`}
          hint={t("20 caractères au moins.")}
        >
          <Textarea
            id={`planif-motif-${p.id}`}
            name="reason"
            rows={2}
            required
            minLength={20}
          />
        </Field>
      </Modale>
    </li>
  );
}

/* ------------------------------------------------------------------ Rapports */

export function RapportsApi({ donnees }: { donnees: RapportsReels }) {
  const t = useT();
  const [choix, setChoix] = useState(donnees.rapports[0]?.id ?? "");
  const courant =
    donnees.rapports.find((r) => r.id === choix) ?? donnees.rapports[0];
  if (!courant)
    return (
      <div className={CARTE}>
        <EmptyState
          icon="summarize"
          title={t("Aucun rapport")}
          description={
            donnees.modeles.length
              ? t("Générez un rapport à partir d’un modèle.")
              : t(
                  "Créez d’abord un modèle de rapport, puis générez-le pour une entité et une période.",
                )
          }
        />
      </div>
    );
  return (
    <>
      <section aria-labelledby="titre-rapports" className={CARTE}>
        <h2
          id="titre-rapports"
          className="mb-space-md text-label-md font-semibold text-on-surface"
        >
          {t("Rapports ({length})", { length: donnees.rapports.length })}
        </h2>
        <ul className="flex flex-col divide-y divide-outline-variant">
          {donnees.rapports.map((r) => {
            const s = STATUTS_RAPPORT[r.statut] ?? {
              libelle: r.statut,
              ton: "neutral" as BadgeTone,
            };
            return (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => setChoix(r.id)}
                  aria-current={r.id === courant.id}
                  className={cn(
                    "flex w-full flex-wrap items-center gap-space-sm px-space-sm py-space-sm text-left transition-colors hover:bg-surface-container-low",
                    r.id === courant.id && "bg-surface-container-low",
                  )}
                >
                  {r.reference && (
                    <Badge tone="primary" mono>
                      {r.reference}
                    </Badge>
                  )}
                  <span className="min-w-0 flex-1 truncate text-body-sm font-semibold text-on-surface">
                    {t(r.titre)}
                  </span>
                  <span className="text-caption text-on-surface-variant tabular">
                    {r.periode}
                  </span>
                  <Badge tone={s.ton}>{t(s.libelle)}</Badge>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
      <DetailRapport key={courant.id} r={courant} />
    </>
  );
}

function DetailRapport({ r }: { r: RapportReel }) {
  const t = useT();
  const s = STATUTS_RAPPORT[r.statut] ?? {
    libelle: r.statut,
    ton: "neutral" as BadgeTone,
  };
  const brouillon = ["draft", "generated", "returned", "rejected"].includes(
    r.statut,
  );
  const enValidation = ["submitted", "in-review"].includes(r.statut);
  const fige = r.statut === "frozen";
  return (
    <article
      aria-labelledby="titre-detail-rapport"
      className={cn(CARTE, "flex flex-col gap-space-lg")}
    >
      <header className="flex flex-col gap-space-md lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap gap-1">
            <Badge tone={s.ton}>{t(s.libelle)}</Badge>
            {r.langue && <Badge tone="outline">{r.langue}</Badge>}
            {r.lien && (
              <Badge tone="info">
                {r.lien === "erratum" ? t("Erratum") : t("Traduction")}
              </Badge>
            )}
            {r.remplace && (
              <Badge tone="warning">{t("Corrigé par erratum")}</Badge>
            )}
          </div>
          <h2
            id="titre-detail-rapport"
            className="text-headline-sm font-bold text-primary"
          >
            {t(r.titre)}
          </h2>
          <p className="text-caption text-on-surface-variant">
            {r.modele}
            {r.modeleVersion && ` v${r.modeleVersion}`} · {r.entite} ·{" "}
            <span className="tabular">{r.periode}</span>
          </p>
          <p className="text-caption text-on-surface-variant">
            {t("Généré par {auteur}", { auteur: r.auteur })}
            {r.creeLe && ` le ${r.creeLe}`}
            {r.instantaneLe &&
              t(" · instantané du {instantaneLe}", {
                instantaneLe: r.instantaneLe,
              })}
          </p>
        </div>
        <div className="flex flex-wrap gap-space-sm">
          {brouillon && (
            <>
              <BoutonEtape
                rapport={r.id}
                etape="refresh"
                libelle={t("Rafraîchir")}
                icone="refresh"
              />
              <BoutonEtape
                rapport={r.id}
                etape="submit"
                libelle={t("Soumettre")}
                icone="send"
                variante="primary"
              />
            </>
          )}
          {enValidation && <Revoir r={r} />}
          {r.statut === "approved" && (
            <BoutonEtape
              rapport={r.id}
              etape="freeze"
              libelle={t("Figer et signer")}
              icone="verified"
              variante="primary"
            />
          )}
          {fige && (
            <>
              <a
                href={`/rapports/${r.id}/export?nom=${encodeURIComponent(`${r.reference || r.titre}.pdf`)}`}
                className="inline-flex items-center gap-1 rounded-lg bg-primary px-space-md py-space-xs text-label-sm font-semibold text-on-primary"
              >
                <Icon name="picture_as_pdf" size="xs" /> {t("PDF signé")}
              </a>
              <a
                href={`/rapports/${r.id}/signature?nom=${encodeURIComponent(`${r.reference || r.titre}.signature.json`)}`}
                className="inline-flex items-center gap-1 rounded-lg bg-surface-container px-space-md py-space-xs text-label-sm font-semibold text-on-surface"
              >
                <Icon name="draw" size="xs" /> {t("Manifeste de signature")}
              </a>
              <a
                href="/rapports/verification"
                target="_blank"
                rel="noopener"
                title={t(
                  "Page publique à partager avec les destinataires du rapport",
                )}
                className="inline-flex items-center gap-1 rounded-lg bg-surface-container px-space-md py-space-xs text-label-sm font-semibold text-on-surface"
              >
                <Icon name="verified" size="xs" /> {t("Vérifier la signature")}
              </a>
              <Erratum r={r} />
              {!r.lien && <Traduire r={r} />}
            </>
          )}
        </div>
      </header>

      {r.empreinte && (
        <p className="flex items-center gap-space-xs rounded bg-surface-container-low p-space-sm text-caption text-on-surface-variant">
          <Icon name="fingerprint" size="xs" className="text-secondary" />{" "}
          {t("SHA-256")}{" "}
          <span className="truncate font-mono text-on-surface">
            {r.empreinte}
          </span>
        </p>
      )}

      {r.contenu.length === 0 ? (
        <p className="text-body-sm text-on-surface-variant">
          {t("Le contenu sera visible une fois l’instantané pris.")}
        </p>
      ) : (
        r.contenu.map((c) => (
          <section
            key={c.cle}
            aria-label={t(c.titre)}
            className="flex flex-col gap-space-sm"
          >
            <h3 className="text-label-md font-semibold text-on-surface">
              {t(c.titre)}
            </h3>
            {c.texte && (
              <p className="text-body-sm whitespace-pre-line text-on-surface-variant">
                {t(c.texte)}
              </p>
            )}
            {c.lignes.length > 0 && (
              <ul className="divide-y divide-outline-variant rounded bg-surface-container-low">
                {c.lignes.map((l, k) => (
                  <li
                    key={k}
                    className="flex items-center justify-between gap-space-md px-space-sm py-space-xs text-body-sm"
                  >
                    <span className="text-on-surface">
                      {t(l.libelle)}
                      {l.detail && (
                        <span className="ml-2 text-caption text-on-surface-variant">
                          {l.detail}
                        </span>
                      )}
                    </span>
                    <span className="font-semibold text-on-surface tabular">
                      {l.valeur}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {!c.texte && c.lignes.length === 0 && (
              <p className="text-caption text-on-surface-variant">
                {t("Rien à signaler sur la période.")}
              </p>
            )}
          </section>
        ))
      )}

      {r.circuit.length > 0 && (
        <section aria-label={t("Circuit de validation")}>
          <h3 className="mb-space-sm text-label-md font-semibold text-on-surface">
            {t("Circuit")}
          </h3>
          <ol className="flex flex-col gap-space-xs border-l-2 border-outline-variant pl-space-md">
            {r.circuit.map((e, k) => (
              <li key={k} className="text-caption text-on-surface-variant">
                <span className="font-semibold text-on-surface">
                  {t(e.libelle)}
                </span>{" "}
                · {e.auteur}
                {e.date && ` · ${e.date}`}
                {e.commentaire && (
                  <span className="block italic">« {e.commentaire} »</span>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}
    </article>
  );
}

function Revoir({ r }: { r: RapportReel }) {
  const t = useT();
  return (
    <Modale
      id={`revue-${r.id}`}
      titre={t("Valider le rapport")}
      description={t(
        "La validation revient à une autre personne que l’auteur ; un renvoi est motivé.",
      )}
      operation={revoirRapport}
      toast={t("Revue enregistrée")}
      envoyer={t("Enregistrer")}
      declencheur={(ouvrir) => (
        <Button size="sm" icon="fact_check" onClick={ouvrir}>
          Revoir
        </Button>
      )}
    >
      <input type="hidden" name="id" value={r.id} />
      <Field label={t("Décision")} required htmlFor={`revue-decision-${r.id}`}>
        <Select
          id={`revue-decision-${r.id}`}
          name="decision"
          options={[
            { value: "valider", label: t("Valider") },
            { value: "renvoyer", label: t("Renvoyer à l’auteur") },
          ]}
        />
      </Field>
      <Field
        label={t("Commentaire")}
        htmlFor={`revue-com-${r.id}`}
        hint={t("Obligatoire pour un renvoi.")}
      >
        <Textarea id={`revue-com-${r.id}`} name="comment" rows={3} />
      </Field>
    </Modale>
  );
}

function Erratum({ r }: { r: RapportReel }) {
  const t = useT();
  return (
    <Modale
      id={`erratum-${r.id}`}
      titre={t("Préparer un erratum")}
      description={t(
        "Le rapport figé reste intact ; l’erratum le corrige et suit à son tour le circuit de validation.",
      )}
      operation={erratumRapport}
      toast={t("Erratum préparé")}
      envoyer={t("Préparer")}
      declencheur={(ouvrir) => (
        <Button size="sm" variant="secondary" icon="edit_note" onClick={ouvrir}>
          Erratum
        </Button>
      )}
    >
      <input type="hidden" name="id" value={r.id} />
      <Field
        label={t("Motif")}
        required
        htmlFor={`erratum-motif-${r.id}`}
        hint={t("20 caractères au moins.")}
      >
        <Textarea
          id={`erratum-motif-${r.id}`}
          name="reason"
          rows={2}
          required
          minLength={20}
        />
      </Field>
      <Field label={t("Correction")} required htmlFor={`erratum-corr-${r.id}`}>
        <Textarea
          id={`erratum-corr-${r.id}`}
          name="correction"
          rows={3}
          required
        />
      </Field>
    </Modale>
  );
}

function Traduire({ r }: { r: RapportReel }) {
  const t = useT();
  const cible = r.langue === "EN" ? "fr" : "en";
  return (
    <Modale
      id={`traduction-${r.id}`}
      titre={t("Préparer une traduction")}
      description={t(
        "Une version du rapport figé dans l’autre langue est préparée à partir du même instantané ; elle suit son propre circuit de validation.",
      )}
      operation={traduireRapport}
      toast={t("Traduction préparée")}
      envoyer={t("Préparer")}
      declencheur={(ouvrir) => (
        <Button size="sm" variant="ghost" icon="translate" onClick={ouvrir}>
          Traduire
        </Button>
      )}
    >
      <input type="hidden" name="id" value={r.id} />
      <Field label={t("Langue")} required htmlFor={`traduction-langue-${r.id}`}>
        <Select
          id={`traduction-langue-${r.id}`}
          name="language"
          defaultValue={cible}
          options={[
            { value: "fr", label: t("Français") },
            { value: "en", label: t("Anglais") },
          ]}
        />
      </Field>
    </Modale>
  );
}
