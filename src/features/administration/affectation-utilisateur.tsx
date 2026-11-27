"use client";

import { useActionState } from "react";
import { Button, Checkbox, Select } from "@/components/ui";
import type { CompteUtilisateur, ReferentielsAdministration } from "@/types/administration";
import { changerAffectation, retirerUtilisateur, type EtatAffectation, type EtatRetrait } from "./actions";

const TITRE = "flex items-center gap-2 font-label-md text-label-md font-semibold text-primary";

/** Rôle et périmètre réels du compte (`PUT /users/{id}/assignments`), et retrait de l'organisation. */
export function AffectationUtilisateur({ compte, referentiels }: { compte: CompteUtilisateur & { api: NonNullable<CompteUtilisateur["api"]> }; referentiels: ReferentielsAdministration }) {
  const [etat, agir, enCours] = useActionState<EtatAffectation, FormData>(changerAffectation, {});
  const [retrait, retirer, retraitEnCours] = useActionState<EtatRetrait, FormData>(retirerUtilisateur, {});
  const nom = `${compte.prenom} ${compte.nom}`.trim();
  const entites = [{ value: "organisation", label: "Toute l’organisation" }, ...referentiels.entites.filter((e) => !e.racine).map((e) => ({ value: e.id, label: e.libelle }))];

  return (
    <div className="space-y-space-sm rounded bg-surface-container-low/60 p-space-md">
      <h3 className={TITRE}>
        <span className="material-symbols-outlined text-icon-md text-primary-container">assignment_ind</span>
        <span>Rôle &amp; périmètre</span>
      </h3>
      <form action={agir} className="flex flex-col gap-space-sm">
        <input type="hidden" name="userId" value={compte.id} />
        <Select
          name="roleId"
          aria-label="Rôle"
          defaultValue={compte.api.roleId}
          options={[...(compte.api.roleId ? [] : [{ value: "", label: "Aucun rôle" }]), ...referentiels.roles.map((r) => ({ value: r.id, label: r.libelle }))]}
        />
        <Select name="entityId" aria-label="Périmètre" defaultValue={compte.api.entityId ?? "organisation"} options={entites} />
        <Checkbox name="inherit" defaultChecked={compte.api.inherit} label="S’applique aussi aux entités filles" />
        <div className="flex items-center justify-between gap-space-sm">
          <p role="status" className={etat.erreur ? "text-caption text-error" : "text-caption text-secondary"}>
            {etat.erreur ?? etat.ok}
          </p>
          <Button type="submit" size="sm" icon="save" disabled={enCours}>
            {enCours ? "Enregistrement…" : "Mettre à jour"}
          </Button>
        </div>
      </form>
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
            {retraitEnCours ? "Retrait…" : "Retirer de l’organisation"}
          </button>
          {retrait.erreur && <span className="text-caption text-error">{retrait.erreur}</span>}
        </form>
      )}
    </div>
  );
}
