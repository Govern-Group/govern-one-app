"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import { Action, BOUTON } from "@/features/commun/elements-suivi";
import { ETAPES_DEMANDE_PREUVE } from "./etapes-demande";
import { useT } from "@/i18n/client";
import { useOuvrirSurAncre } from "@/features/commun/ancre";

type EtatCoffre = {
  modale: boolean;
  setModale: (v: boolean) => void;
  dossier: string;
  setDossier: (v: string) => void;
};

const Contexte = createContext<EtatCoffre | null>(null);

/**
 * État partagé entre les boutons du bandeau et le coffre de démonstration :
 * la modale de versement et le dossier affiché vivent dans le contenu, les boutons dans le bandeau.
 */
export function CoffreDemo({ children }: { children: ReactNode }) {
  const [modale, setModale] = useState(false);
  const [dossier, setDossier] = useState("");
  return (
    <Contexte.Provider value={{ modale, setModale, dossier, setDossier }}>
      {children}
    </Contexte.Provider>
  );
}

export function useCoffreDemo() {
  const c = useContext(Contexte);
  if (!c) throw new Error("useCoffreDemo doit être utilisé sous <CoffreDemo>.");
  return c;
}

/** Boutons du bandeau sur le coffre de démonstration. */
export function BoutonsCoffreDemo() {
  const t = useT();
  const { setModale, dossier } = useCoffreDemo();
  useOuvrirSurAncre("verser-une-preuve", () => setModale(true));
  return (
    <>
      <Action
        icone="forward_to_inbox"
        toast="Demande de preuve envoyée"
        detail={t("Le propriétaire du dossier « {dossier} » est notifié.", {
          dossier,
        })}
        description="Un lien de dépôt sécurisé est envoyé au destinataire."
        etapes={ETAPES_DEMANDE_PREUVE}
        envoi="Envoyer la demande"
        bandeau
      >
        Demander une preuve
      </Action>
      <button
        type="button"
        className={BOUTON.principal.replace("h-9", "h-10")}
        onClick={() => setModale(true)}
      >
        <span className="material-symbols-outlined text-icon-md">
          cloud_upload
        </span>
        {t("Verser une preuve")}
      </button>
    </>
  );
}
