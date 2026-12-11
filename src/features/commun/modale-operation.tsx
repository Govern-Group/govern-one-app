"use client";

import {
  startTransition,
  useActionState,
  useState,
  type ReactNode,
} from "react";
import { useToast, WizardModal } from "@/components/ui";
import { useT } from "@/i18n/client";
import { useOuvrirSurAncre } from "./ancre";

type EtatBase = { erreur?: string; ok?: string };

export type EtapeModale = {
  id: string;
  label: string;
  description?: string;
  contenu: ReactNode;
};

/**
 * Fenêtre partagée (`WizardModal`) autour d’une action serveur : une étape (`children`)
 * ou plusieurs (`etapes`). Les champs restent remplis si l’API refuse ; notification au succès.
 */
export function ModaleOperation<E extends EtatBase>({
  declencheur,
  titre,
  description,
  icone,
  operation,
  toast: titreToast,
  envoyer,
  etapes,
  children,
  ancre,
}: {
  /** Ancre d’adresse qui ouvre la fenêtre à l’arrivée (actions rapides de la recherche). */
  ancre?: string;
  /** Identifiant historique du formulaire (inutile avec la fenêtre partagée). */
  id?: string;
  declencheur: (ouvrir: () => void) => ReactNode;
  titre: string;
  description: string;
  icone?: string;
  operation: (e: E, f: FormData) => Promise<E>;
  toast: string;
  envoyer: string;
  etapes?: EtapeModale[];
  children?: ReactNode;
}) {
  const toast = useToast();
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  useOuvrirSurAncre(ancre, () => setOuvert(true));
  const [etat, agir, enCours] = useActionState<EtatBase, FormData>(
    async (precedent, form) => {
      const suivant: EtatBase = await operation(precedent as E, form);
      if (suivant.ok) {
        setOuvert(false);
        toast({ title: titreToast, description: suivant.ok, tone: "success" });
      }
      return suivant;
    },
    {},
  );
  const liste = etapes ?? [{ id: "saisie", label: titre, contenu: children }];
  return (
    <>
      {declencheur(() => setOuvert(true))}
      <WizardModal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={titre}
        description={description}
        icon={icone ?? "edit_note"}
        submitting={enCours}
        error={
          etat.erreur ? (
            <p
              role="alert"
              className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container"
            >
              {etat.erreur}
            </p>
          ) : null
        }
        onSubmit={(form) => startTransition(() => agir(form))}
        steps={liste.map((e, i) => ({
          id: e.id,
          label: e.label,
          description: e.description,
          content: e.contenu,
          ...(i === liste.length - 1
            ? { nextLabel: t(envoyer), nextIcon: icone ?? "check" }
            : {}),
        }))}
      />
    </>
  );
}
