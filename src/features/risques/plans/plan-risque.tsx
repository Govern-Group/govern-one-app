"use client";

import { startTransition, useActionState, useState } from "react";
import { Badge, type BadgeTone, Button, Field, Input, Select, Textarea, useToast, WizardModal } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { OptionPlan, PlanRisqueReel, PlansRisqueReels } from "@/types/risques-plans";
import { ajouterActionPlan, changerEtatPlan, creerPlan, type EtatPlan } from "./actions-plan";
import { useT } from "@/i18n/client";

const OPTION: Record<OptionPlan, { libelle: string; aide: string; minimum: number }> = {
  reduce: { libelle: "Réduire", aide: "Actions qui abaissent la probabilité ou l’impact, avec un résiduel cible.", minimum: 20 },
  transfer: { libelle: "Transférer", aide: "Assurance, sous-traitance ou clause contractuelle (100 caractères au moins).", minimum: 100 },
  avoid: { libelle: "Éviter", aide: "Arrêt ou modification de l’activité à l’origine du risque (100 caractères au moins).", minimum: 100 },
};

const STATUT: Record<string, { libelle: string; ton: BadgeTone }> = {
  draft: { libelle: "Brouillon", ton: "muted" },
  active: { libelle: "Actif", ton: "primary-soft" },
  closed: { libelle: "Clos", ton: "success" },
  cancelled: { libelle: "Annulé", ton: "danger-soft" },
};

const BOUTON =
  "flex h-8 items-center gap-1.5 rounded bg-surface-container px-3 font-label-sm text-label-sm font-semibold text-primary-container transition-colors hover:bg-secondary-container/50 disabled:opacity-50";

/** Action serveur + toast + fermeture de la modale au succès. */
function useOperation(action: (e: EtatPlan, f: FormData) => Promise<EtatPlan>, fermer: () => void, titre: string) {
  const toast = useToast();
  return useActionState<EtatPlan, FormData>(async (precedent, form) => {
    const suivant = await action(precedent, form);
    if (suivant.ok) {
      fermer();
      toast({ title: titre, description: suivant.ok, tone: "success" });
    }
    return suivant;
  }, {});
}

function Erreur({ etat }: { etat: EtatPlan }) {
  return etat.erreur ? (
    <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
      {etat.erreur}
    </p>
  ) : null;
}

/** Bloc « Plan de traitement » de la fiche risque, branché sur `/risks/{id}/plans` et `/actions`. */
export function PlanRisqueApi({ donnees }: { donnees: PlansRisqueReels }) {
  const t = useT();
  const plan = donnees.courant;
  return (
    <div className="flex flex-col gap-space-md rounded-2xl border border-line bg-surface-container-lowest p-space-lg">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <span className="material-symbols-outlined text-icon-lg text-primary-container">assignment_turned_in</span>
          <div>
            <h2 className="text-body-lg font-semibold text-ink">{t("Plan de traitement")}</h2>
            <span className="font-caption text-caption text-outline">
              {plan ? t("{v1} • créé le {creeLe}", { v1: OPTION[plan.option]?.libelle ?? plan.option, creeLe: plan.creeLe }) : t("Aucun plan en cours")}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {plan && <Badge tone={STATUT[plan.statut]?.ton ?? "neutral"}>{STATUT[plan.statut]?.libelle ?? plan.statut}</Badge>}
          {!plan && <CreationPlan donnees={donnees} />}
        </div>
      </div>
      {plan ? <PlanCourant plan={plan} donnees={donnees} /> : <SansPlan donnees={donnees} />}
      {donnees.historique.length > 0 && (
        <details className="rounded-lg bg-surface-container-low p-space-sm text-body-sm">
          <summary className="cursor-pointer font-semibold text-on-surface">{t("Plans précédents ({length})", { length: donnees.historique.length })}</summary>
          <ul className="mt-space-sm flex flex-col gap-1.5 text-on-surface-variant">
            {donnees.historique.map((p) => (
              <li key={p.id}>
                {STATUT[p.statut]?.libelle ?? p.statut} · {t(OPTION[p.option]?.libelle)} • {p.creeLe} • {t(p.description)}
                {p.motifAnnulation && <span className="text-outline"> {t("(motif : {motifAnnulation})", { motifAnnulation: p.motifAnnulation })}</span>}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function SansPlan({ donnees }: { donnees: PlansRisqueReels }) {
  const t = useT();
  return (
    <p className="rounded-lg bg-surface-container-low p-4 text-center font-caption text-caption text-outline">
      {donnees.residuel
        ? t("Le risque est évalué : définissez une stratégie de traitement (réduire, transférer, éviter) ou demandez son acceptation.")
        : t("Cotez d’abord le risque : un plan de traitement part du résiduel officiel.")}
    </p>
  );
}

function CreationPlan({ donnees }: { donnees: PlansRisqueReels }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const [option, setOption] = useState<OptionPlan>("reduce");
  const [etat, agir, enCours] = useOperation(creerPlan, () => setOuvert(false), "Plan de traitement créé");
  const r = donnees.residuel;
  const echelons = (max: number) => Array.from({ length: max }, (_, k) => ({ value: String(k + 1), label: String(k + 1) }));
  return (
    <>
      <button type="button" className={BOUTON} onClick={() => setOuvert(true)} disabled={!r} title={r ? undefined : t("Cotez d’abord le risque.")}>
        <span className="material-symbols-outlined text-icon-sm">add</span>
        <span>{t("Créer un plan")}</span>
      </button>
      <WizardModal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={t("Créer un plan de traitement")}
        description={t("Le plan est créé au statut Brouillon ; ajoutez ses actions puis activez-le (le risque passe alors En traitement).")}
        icon="add"
        onSubmit={(form) => startTransition(() => agir(form))}
        submitting={enCours}
        steps={[
          {
            id: "formulaire",
            label: t("Créer un plan de traitement"),
            nextLabel: "Créer le plan",
            nextIcon: "add",
            content: (
              <>
                <input type="hidden" name="riskId" value={donnees.riskId} />
                <Field label={t("Stratégie")} htmlFor="plan-option" hint={t(OPTION[option].aide)}>
                  <Select
                    id="plan-option"
                    name="option"
                    value={option}
                    onChange={(e) => setOption(e.target.value as OptionPlan)}
                    options={(Object.keys(OPTION) as OptionPlan[]).map((o) => ({ value: o, label: OPTION[o].libelle }))}
                  />
                </Field>
                <Field label={t("Description")} required htmlFor="plan-description" hint={t("{minimum} caractères au moins.", { minimum: OPTION[option].minimum })}>
                  <Textarea id="plan-description" name="description" required minLength={OPTION[option].minimum} placeholder={t("Mesures prévues, périmètre et résultat attendu.")} />
                </Field>
                {option === "reduce" && r && (
                  <div className="grid grid-cols-2 gap-space-md">
                    <Field label={t("Probabilité cible")} htmlFor="plan-pc" hint={t("Résiduel actuel : {probabilite}", { probabilite: r.probabilite })}>
                      <Select id="plan-pc" name="targetLikelihood" defaultValue={String(Math.max(1, r.probabilite - 1))} options={echelons(5)} />
                    </Field>
                    <Field label={t("Impact cible")} htmlFor="plan-ic" hint={t("Résiduel actuel : {impact}", { impact: r.impact })}>
                      <Select id="plan-ic" name="targetImpact" defaultValue={String(r.impact)} options={echelons(5)} />
                    </Field>
                  </div>
                )}
                <Erreur etat={etat} />
              </>
            ),
          },
        ]}
      />
    </>
  );
}

function PlanCourant({ plan, donnees }: { plan: PlanRisqueReel; donnees: PlansRisqueReels }) {
  const t = useT();
  const terminees = plan.actions.filter((a) => a.statut === "Terminée").length;
  const avancement = plan.actions.length ? Math.round(plan.actions.reduce((s, a) => s + (a.statut === "Terminée" ? 100 : a.avancement), 0) / plan.actions.length) : 0;
  return (
    <>
      <div className="flex flex-col gap-2 rounded-xl bg-surface-container-low p-4">
        <p className="text-body-sm text-on-surface">{t(plan.description)}</p>
        {plan.cible && (
          <p className="text-body-sm text-on-surface-variant">
            {t("Résiduel cible :")}{" "}
            <strong className="text-on-surface tabular">
              {plan.cible.probabilite} × {plan.cible.impact}
            </strong>
            {donnees.residuel && (
              <span className="tabular">
                {" "}
                (actuel {donnees.residuel.probabilite} × {donnees.residuel.impact})
              </span>
            )}
          </p>
        )}
        <div className="flex items-center justify-between font-label-sm text-label-sm">
          <span className="font-semibold text-on-surface">{t("Avancement des actions")}</span>
          <span className="font-mono font-bold text-primary-container">
            {avancement} % • {terminees}/{plan.actions.length || plan.actionIds.length} {t("terminée")}
            {terminees > 1 ? "s" : ""}
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-container-highest">
          <div className="h-full rounded-full bg-primary-container" style={{ width: `${avancement}%` }} />
        </div>
      </div>

      {plan.actions.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {plan.actions.map((a, n) => (
            <li key={a.id || n} className="flex flex-col justify-between gap-2 rounded-lg border border-outline-variant/50 p-3 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <p className="font-label-md text-label-md font-semibold text-on-surface">{t(a.titre)}</p>
                <p className="text-caption text-on-surface-variant">
                  {t("{responsable} • échéance", { responsable: a.responsable })} <span className="tabular">{a.echeance || "–"}</span>
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {a.retardJours > 0 && (
                  <Badge tone="danger" icon="schedule">
                    J+{a.retardJours}
                  </Badge>
                )}
                <Badge tone={a.statut === "Terminée" ? "success" : "neutral"}>{a.statut}</Badge>
                <span className="w-10 text-right font-mono text-caption tabular">{a.avancement} %</span>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-lg bg-surface-container-low p-4 text-center font-caption text-caption text-outline">
          {plan.actionIds.length
            ? t("{length} action(s) rattachée(s), détail non disponible.", { length: plan.actionIds.length })
            : t("Aucune action : ajoutez-en au moins une avant d’activer le plan.")}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-outline-variant/40 pt-space-md">
        {plan.statut === "draft" && <AjoutAction plan={plan} donnees={donnees} />}
        <AnnulationPlan plan={plan} riskId={donnees.riskId} />
        {plan.statut === "draft" && <ChangementEtat plan={plan} riskId={donnees.riskId} operation="activer" />}
        {plan.statut === "active" && <ChangementEtat plan={plan} riskId={donnees.riskId} operation="clore" />}
      </div>
    </>
  );
}

function AjoutAction({ plan, donnees }: { plan: PlanRisqueReel; donnees: PlansRisqueReels }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const [etat, agir, enCours] = useOperation(ajouterActionPlan, () => setOuvert(false), "Action ajoutée");
  return (
    <>
      <button type="button" className={BOUTON} onClick={() => setOuvert(true)}>
        <span className="material-symbols-outlined text-icon-sm">add_task</span>
        <span>{t("Ajouter une action")}</span>
      </button>
      <WizardModal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={t("Ajouter une action au plan")}
        description={t("L’action est créée dans le module Actions, affectée à son responsable (relances J-7, J et escalade J+7), puis rattachée au plan.")}
        icon="add_task"
        onSubmit={(form) => startTransition(() => agir(form))}
        submitting={enCours}
        steps={[
          {
            id: "formulaire",
            label: t("Ajouter une action au plan"),
            nextLabel: "Créer l’action",
            nextIcon: "add_task",
            content: (
              <>
                <input type="hidden" name="riskId" value={donnees.riskId} />
                <input type="hidden" name="planId" value={plan.id} />
                <input type="hidden" name="entityId" value={donnees.entityId} />
                <input type="hidden" name="actionIds" value={plan.actionIds.join(",")} />
                <Field label={t("Intitulé")} required htmlFor="act-titre">
                  <Input id="act-titre" name="title" required minLength={5} maxLength={200} placeholder={t("Mettre en place la double validation des virements urgents")} />
                </Field>
                <div className="grid grid-cols-1 gap-space-md sm:grid-cols-3">
                  <Field label={t("Responsable")} required htmlFor="act-resp" className="sm:col-span-2">
                    <Select
                      id="act-resp"
                      name="ownerId"
                      required
                      defaultValue=""
                      options={[{ value: "", label: t("Choisir…") }, ...donnees.responsables.map((u) => ({ value: u.id, label: u.nom }))]}
                    />
                  </Field>
                  <Field label={t("Priorité")} htmlFor="act-prio">
                    <Select
                      id="act-prio"
                      name="priority"
                      defaultValue="medium"
                      options={[
                        { value: "low", label: t("Basse") },
                        { value: "medium", label: t("Normale") },
                        { value: "high", label: t("Haute") },
                        { value: "critical", label: t("Critique") },
                      ]}
                    />
                  </Field>
                </div>
                <Field label={t("Échéance")} required htmlFor="act-echeance" hint={t("Date non passée (fuseau de l’entité).")}>
                  <Input id="act-echeance" name="dueDate" type="date" required className="w-full" />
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

function ChangementEtat({ plan, riskId, operation }: { plan: PlanRisqueReel; riskId: string; operation: "activer" | "clore" }) {
  const t = useT();
  const toast = useToast();
  const [etat, agir, enCours] = useActionState<EtatPlan, FormData>(async (precedent, form) => {
    const suivant = await changerEtatPlan(precedent, form);
    toast(
      suivant.ok
        ? { title: operation === "activer" ? "Plan activé" : "Plan clos", description: suivant.ok, tone: "success" }
        : { title: t("Opération refusée"), description: suivant.erreur, tone: "danger" },
    );
    return suivant;
  }, {});
  return (
    <form action={agir}>
      <input type="hidden" name="riskId" value={riskId} />
      <input type="hidden" name="planId" value={plan.id} />
      <input type="hidden" name="operation" value={operation} />
      <Button type="submit" icon={operation === "activer" ? "play_arrow" : "task_alt"} disabled={enCours} className={cn(etat.erreur && "ring-1 ring-error")}>
        {enCours ? "…" : operation === "activer" ? t("Activer le plan") : t("Clore le plan")}
      </Button>
    </form>
  );
}

function AnnulationPlan({ plan, riskId }: { plan: PlanRisqueReel; riskId: string }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const [etat, agir, enCours] = useOperation(changerEtatPlan, () => setOuvert(false), "Plan annulé");
  return (
    <>
      <Button type="button" variant="ghost" icon="cancel" onClick={() => setOuvert(true)}>
        {t("Annuler le plan")}
      </Button>
      <WizardModal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={t("Annuler le plan de traitement")}
        description={t("Le plan reste dans l’historique avec son motif. Les actions déjà créées ne sont pas annulées.")}
        icon="cancel"
        onSubmit={(form) => startTransition(() => agir(form))}
        submitting={enCours}
        steps={[
          {
            id: "formulaire",
            label: t("Annuler le plan de traitement"),
            nextLabel: "Annuler le plan",
            nextIcon: "cancel",
            content: (
              <>
                <input type="hidden" name="riskId" value={riskId} />
                <input type="hidden" name="planId" value={plan.id} />
                <input type="hidden" name="operation" value="annuler" />
                <Field label={t("Motif")} required htmlFor="plan-motif" hint={t("20 caractères au moins.")}>
                  <Textarea id="plan-motif" name="reason" required minLength={20} />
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
