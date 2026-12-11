"use client";

import { useActionState } from "react";
import { archiverEntite, type EtatArchivage } from "./actions";
import { useT } from "@/i18n/client";

/** Archive l'entité (`POST /entities/{id}/archive`) après confirmation. */
export function ArchiverEntite({ id, nom }: { id: string; nom: string }) {
  const t = useT();
  const [etat, agir, enCours] = useActionState<EtatArchivage, FormData>(archiverEntite, {});
  return (
    <form
      action={agir}
      onSubmit={(e) => {
        if (!confirm(`Archiver « ${nom} » ? Elle disparaît des périmètres actifs ; son historique est conservé.`)) e.preventDefault();
      }}
      className="flex flex-col gap-1 border-t border-outline-variant/40 pt-space-md"
    >
      <input type="hidden" name="entityId" value={id} />
      <button
        type="submit"
        disabled={enCours}
        className="flex items-center gap-1.5 self-start rounded px-2 py-1 font-label-md text-label-sm font-medium text-error transition-colors hover:bg-error-container disabled:opacity-60"
      >
        <span className="material-symbols-outlined text-icon-md">archive</span>
        {enCours ? t("Archivage…") : t("Archiver l’entité")}
      </button>
      {etat.erreur && <span className="text-caption text-error">{etat.erreur}</span>}
    </form>
  );
}
