"use client";

import { useActionState, useState } from "react";
import { Button, Checkbox, Select } from "@/components/ui";
import type { CompteUtilisateur, ReferentielsAdministration } from "@/types/administration";
import { changerAffectation, retirerUtilisateur, type EtatAffectation, type EtatRetrait } from "./actions";
import { useT } from "@/i18n/client";
import { ConfirmationMfa, demandeMfa } from "@/features/commun/confirmation-mfa";

const TITRE = "flex items-center gap-2 font-label-md text-label-md font-semibold text-primary";

/** Rôle et périmètre réels du compte (`PUT /users/{id}/assignments`), et retrait de l'organisation. */
export function AffectationUtilisateur({ compte, referentiels }: { compte: CompteUtilisateur & { api: NonNullable<CompteUtilisateur["api"]> }; referentiels: ReferentielsAdministration }) {
  const t = useT();
  // Choix conservé après un refus (ex. confirmation MFA demandée) : sans cela, la réinitialisation du formulaire
  // par React ramène le menu sur le rôle actuel et la personne croit que sa modification a été ignorée.
  const [choix, setChoix] = useState<{ roleId?: string; entityId?: string; inherit?: boolean }>({});
  const [etat, agir, enCours] = useActionState<EtatAffectation, FormData>(async (precedent, form) => {
    setChoix({ roleId: String(form.get("roleId") ?? ""), entityId: String(form.get("entityId") ?? ""), inherit: form.get("inherit") === "on" });
    const suivant = await changerAffectation(precedent, form);
    if (suivant.ok) setChoix({});
    return suivant;
  }, {});
  const [retrait, retirer, retraitEnCours] = useActionState<EtatRetrait, FormData>(retirerUtilisateur, {});
  const nom = `${compte.prenom} ${compte.nom}`.trim();
  const entites = [{ value: "organisation", label: t("Toute l’organisation") }, ...referentiels.entites.filter((e) => !e.racine).map((e) => ({ value: e.id, label: e.libelle }))];

  return (
    <div className="space-y-space-sm rounded bg-surface-container-low/60 p-space-md">
      <h3 className={TITRE}>
        <span className="material-symbols-outlined text-icon-md text-primary-container">assignment_ind</span>
        <span>{t("Rôle & périmètre")}</span>
      </h3>
      <form key={`${compte.api.roleId}-${etat.erreur ?? etat.ok ?? ""}`} action={agir} className="flex flex-col gap-space-sm">
        <input type="hidden" name="userId" value={compte.id} />
        <Select
          name="roleId"
          aria-label={t("Rôle")}
          defaultValue={choix.roleId || compte.api.roleId}
          options={[...(compte.api.roleId ? [] : [{ value: "", label: t("Aucun rôle") }]), ...referentiels.roles.map((r) => ({ value: r.id, label: r.libelle }))]}
        />
        <Select name="entityId" aria-label={t("Périmètre")} defaultValue={choix.entityId || (compte.api.entityId ?? "organisation")} options={entites} />
        <Checkbox name="inherit" defaultChecked={choix.inherit ?? compte.api.inherit} label={t("S’applique aussi aux entités filles")} />
        {etat.erreur && (
          <p role="alert" className="rounded bg-error-container p-space-sm text-body-sm text-on-error-container">
            {t(etat.erreur)}
          </p>
        )}
        <div className="flex items-center justify-between gap-space-sm">
          <p role="status" className="text-caption text-secondary">
            {etat.ok && t(etat.ok)}
          </p>
          <Button type="submit" size="sm" icon="save" disabled={enCours}>
            {enCours ? t("Enregistrement…") : t("Mettre à jour")}
          </Button>
        </div>
      </form>
      {demandeMfa(etat.erreur) && <ConfirmationMfa key={etat.erreur} id={`affectation-${compte.id}`} />}
      {!compte.api.moi && (
        <form
          action={retirer}
          onSubmit={(e) => {
            if (!confirm(`Retirer ${nom} de l’organisation ? Ses accès sont coupés immédiatement (ses autres clients Govern One ne sont pas touchés).`)) e.preventDefault();
          }}
          className="flex flex-col items-start gap-1 border-t border-surface-container-high pt-space-sm"
        >
          <input type="hidden" name="userId" value={compte.id} />
          <button
            type="submit"
            disabled={retraitEnCours}
            className="flex items-center gap-1.5 rounded px-2 py-1 font-label-md text-label-sm font-medium text-error transition-colors hover:bg-error-container disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-icon-md">person_remove</span>
            {retraitEnCours ? t("Retrait…") : t("Retirer de l’organisation")}
          </button>
          {retrait.erreur && <span className="text-caption text-error">{retrait.erreur}</span>}
        </form>
      )}
    </div>
  );
}
