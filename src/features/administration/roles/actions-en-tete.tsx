"use client";

import { useToast } from "@/components/ui";
import { useRoles } from "./contexte";
import { useT } from "@/i18n/client";

/** Actions de l'en-tête : export de la matrice et création d'un rôle (classes des boutons fournies par la page). */
export function ActionsEnTeteRoles({ classeBouton, classePrincipal }: { classeBouton: string; classePrincipal: string }) {
  const t = useT();
  const toast = useToast();
  const { roles, donnees, modifications, ouvrirCreation } = useRoles();
  return (
    <>
      <button
        type="button"
        className={classeBouton}
        onClick={() =>
          toast({
            title: "Export de la matrice lancé",
            description: `${roles.length} rôles × ${donnees.modules.length} modules × 4 niveaux de droit (CSV signé et horodaté)${modifications ? " · brouillons non enregistrés exclus" : ""}.`,
          })
        }
      >
        <span className="material-symbols-outlined text-icon-md text-on-surface-variant">download</span>
        <span>{t("Exporter la matrice (CSV)")}</span>
      </button>
      <button type="button" className={classePrincipal} onClick={ouvrirCreation}>
        <span className="material-symbols-outlined text-icon-md">add_moderator</span>
        <span>{t("Créer un rôle")}</span>
      </button>
    </>
  );
}
