"use client";

import { startTransition, useActionState, useState } from "react";
import { Badge, type BadgeTone, Button, Field, Input, Textarea, useToast, WizardModal } from "@/components/ui";
import type { AcceptationRisque, AcceptationsRisque } from "@/types/risques-acceptations";
import { deciderAcceptation, demanderAcceptation, type EtatAcceptation } from "./actions-acceptation";
import { useT } from "@/i18n/client";

const STATUT: Record<string, { libelle: string; ton: BadgeTone }> = {
  requested: { libelle: "En attente d’approbation", ton: "warning" },
  approved: { libelle: "Approuvée", ton: "success" },
  rejected: { libelle: "Refusée", ton: "danger-soft" },
  revoked: { libelle: "Révoquée", ton: "danger-soft" },
  expired: { libelle: "Expirée", ton: "muted" },
};

/** Qui approuve, selon le niveau résiduel (P-GOV-40). */
const APPROBATION: Record<string, string> = {
  low: "Niveau Faible : approbation par le propriétaire du risque ou un valideur (autre que le demandeur).",
  moderate: "Niveau Modéré : approbation par le propriétaire du risque ou un valideur (autre que le demandeur).",
  high: "Niveau Élevé : approbation par un valideur des risques (autre que le demandeur).",
  critical: "Niveau Critique : approbation adossée à une décision d’instance (Gouvernance).",
};

const BOUTON =
  "flex h-8 items-center gap-1.5 rounded bg-surface-container px-3 font-label-sm text-label-sm font-semibold text-primary-container transition-colors hover:bg-secondary-container/50 disabled:opacity-50";

function useOperation(action: (e: EtatAcceptation, f: FormData) => Promise<EtatAcceptation>, fermer: () => void, titre: string) {
  const toast = useToast();
  return useActionState<EtatAcceptation, FormData>(async (precedent, form) => {
    const suivant = await action(precedent, form);
    if (suivant.ok) {
      fermer();
      toast({ title: titre, description: suivant.ok, tone: "success" });
    }
    return suivant;
  }, {});
}

function Erreur({ etat }: { etat: EtatAcceptation }) {
  return etat.erreur ? (
    <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
      {etat.erreur}
    </p>
  ) : null;
}

/** Bloc « Acceptation du risque » de la fiche, branché sur `/risks/{id}/acceptances`. */
export function AcceptationRisqueApi({ donnees }: { donnees: AcceptationsRisque }) {
  const t = useT();
  const a = donnees.courante;
  const regle = donnees.niveauResiduel ? APPROBATION[donnees.niveauResiduel] : undefined;
  return (
    <div className="flex flex-col gap-space-md rounded-2xl border border-line bg-surface-container-lowest p-space-lg">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <span className="material-symbols-outlined text-icon-lg text-primary-container">gavel</span>
          <div>
            <h2 className="text-body-lg font-semibold text-ink">{t("Acceptation du risque")}</h2>
            <span className="font-caption text-caption text-outline">{t("Durée limitée (12 mois au plus), approuvée par une autre personne que le demandeur")}</span>
          </div>
        </div>
        {a ? <Badge tone={STATUT[a.statut]?.ton ?? "neutral"}>{STATUT[a.statut]?.libelle ?? a.statut}</Badge> : <Demande donnees={donnees} regle={regle} />}
      </div>
      {a ? (
        <Courante a={a} donnees={donnees} />
      ) : (
        <p className="rounded-lg bg-surface-container-low p-4 text-center font-caption text-caption text-outline">
          {donnees.niveauResiduel
            ? t("Aucune acceptation en cours. Accepter le risque est l’alternative au plan de traitement, pour un risque évalué sans plan en cours.")
            : t("Cotez d’abord le risque : l’acceptation porte sur son résiduel officiel.")}
        </p>
      )}
      {regle && <p className="text-caption text-on-surface-variant">{regle}</p>}
      {donnees.historique.length > 0 && (
        <details className="rounded-lg bg-surface-container-low p-space-sm text-body-sm">
          <summary className="cursor-pointer font-semibold text-on-surface">{t("Acceptations précédentes ({length})", { length: donnees.historique.length })}</summary>
          <ul className="mt-space-sm flex flex-col gap-1.5 text-on-surface-variant">
            {donnees.historique.map((h) => (
              <li key={h.id}>
                {STATUT[h.statut]?.libelle ?? h.statut} {t("• demandée le {demandeLe} par {demandeur} • fin", { demandeLe: h.demandeLe, demandeur: h.demandeur })}{" "}
                <span className="tabular">{h.fin}</span>
                {h.motifRevocation && <span className="text-outline"> {t("(motif : {motifRevocation})", { motifRevocation: h.motifRevocation })}</span>}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function Courante({ a, donnees }: { a: AcceptationRisque; donnees: AcceptationsRisque }) {
  const t = useT();
  return (
    <>
      <div className="flex flex-col gap-2 rounded-xl bg-surface-container-low p-4">
        <p className="text-body-sm text-on-surface">{a.justification}</p>
        <p className="text-caption text-on-surface-variant">
          {t("Demandée le")} <span className="tabular">{a.demandeLe}</span> {t("par {demandeur} • fin", { demandeur: a.demandeur })} <span className="tabular">{a.fin}</span>
          {a.approbateur && (
            <>
              {" "}
              {t("• approuvée le")} <span className="tabular">{a.approuveLe}</span> par {a.approbateur}
            </>
          )}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-outline-variant/40 pt-space-md">
        {a.statut === "approved" && <Revocation a={a} riskId={donnees.riskId} />}
        {a.statut === "requested" && <Approbation a={a} donnees={donnees} />}
      </div>
    </>
  );
}

function Demande({ donnees, regle }: { donnees: AcceptationsRisque; regle?: string }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const [longueur, setLongueur] = useState(0);
  const [etat, agir, enCours] = useOperation(demanderAcceptation, () => setOuvert(false), "Acceptation demandée");
  const possible = Boolean(donnees.niveauResiduel);
  return (
    <>
      <button type="button" className={BOUTON} onClick={() => setOuvert(true)} disabled={!possible} title={possible ? undefined : t("Cotez d’abord le risque.")}>
        <span className="material-symbols-outlined text-icon-sm">gavel</span>
        <span>{t("Demander l’acceptation")}</span>
      </button>
      <WizardModal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={t("Demander l’acceptation du risque")}
        description={t("Une fois approuvée, l’acceptation est figée : ni modification ni prolongation. À l’échéance, le risque est à réexaminer.")}
        icon="send"
        onSubmit={(form) => startTransition(() => agir(form))}
        submitting={enCours}
        steps={[
          {
            id: "formulaire",
            label: t("Demander l’acceptation du risque"),
            nextLabel: "Envoyer la demande",
            nextIcon: "send",
            content: (
              <>
                <input type="hidden" name="riskId" value={donnees.riskId} />
                <Field
                  label={t("Justification")}
                  required
                  htmlFor="acc-just"
                  hint={t("100 caractères au moins ({longueur} saisis) : pourquoi le risque est toléré, contrôles en place, coût d’un traitement.", { longueur })}
                >
                  <Textarea id="acc-just" name="justification" required minLength={100} onChange={(e) => setLongueur(e.target.value.trim().length)} />
                </Field>
                <Field label={t("Date de fin")} required htmlFor="acc-fin" hint={t("12 mois au plus.")}>
                  <Input id="acc-fin" name="endDate" type="date" required max={donnees.finMax} className="w-full" />
                </Field>
                {regle && <p className="text-caption text-on-surface-variant">{regle}</p>}
                <Erreur etat={etat} />
              </>
            ),
          },
        ]}
      />
    </>
  );
}

function Approbation({ a, donnees }: { a: AcceptationRisque; donnees: AcceptationsRisque }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const [etat, agir, enCours] = useOperation(deciderAcceptation, () => setOuvert(false), "Acceptation approuvée");
  const critique = donnees.niveauResiduel === "critical";
  return (
    <>
      <Button type="button" icon="verified" onClick={() => setOuvert(true)}>
        {t("Approuver")}
      </Button>
      <WizardModal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={t("Approuver l’acceptation")}
        description={t("Le risque passera Accepté jusqu’au {fin}. L’approbation est tracée et ne peut pas venir du demandeur ({demandeur}).", { fin: a.fin, demandeur: a.demandeur })}
        icon="verified"
        onSubmit={(form) => startTransition(() => agir(form))}
        submitting={enCours}
        steps={[
          {
            id: "formulaire",
            label: t("Approuver l’acceptation"),
            nextLabel: "Approuver",
            nextIcon: "verified",
            content: (
              <>
                <input type="hidden" name="riskId" value={donnees.riskId} />
                <input type="hidden" name="acceptanceId" value={a.id} />
                <input type="hidden" name="operation" value="approuver" />
                {critique && (
                  <Field label={t("Décision d’instance")} required htmlFor="acc-decision" hint={t("Identifiant de la décision du Comité qui autorise l’acceptation.")}>
                    <Input id="acc-decision" name="decisionId" required className="w-full" />
                  </Field>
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

function Revocation({ a, riskId }: { a: AcceptationRisque; riskId: string }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const [etat, agir, enCours] = useOperation(deciderAcceptation, () => setOuvert(false), "Acceptation révoquée");
  return (
    <>
      <Button type="button" variant="ghost" icon="block" onClick={() => setOuvert(true)}>
        {t("Révoquer")}
      </Button>
      <WizardModal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={t("Révoquer l’acceptation")}
        description={t("Le risque devient À réexaminer. Réservé aux valideurs des risques.")}
        icon="block"
        onSubmit={(form) => startTransition(() => agir(form))}
        submitting={enCours}
        steps={[
          {
            id: "formulaire",
            label: t("Révoquer l’acceptation"),
            nextLabel: "Révoquer",
            nextIcon: "block",
            content: (
              <>
                <input type="hidden" name="riskId" value={riskId} />
                <input type="hidden" name="acceptanceId" value={a.id} />
                <input type="hidden" name="operation" value="revoquer" />
                <Field label={t("Motif")} required htmlFor="acc-motif" hint={t("20 caractères au moins.")}>
                  <Textarea id="acc-motif" name="reason" required minLength={20} />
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
