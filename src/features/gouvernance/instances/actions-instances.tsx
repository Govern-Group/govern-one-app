"use client";

import { useState } from "react";
import { ToastButton } from "@/components/ui";
import type { Administrateur, TexteReference } from "@/types/gouvernance-instances";
import { BOUTON_PRIMAIRE, BOUTON_SECONDAIRE } from "./commun";
import { ModaleNouvelleInstance } from "./modales";

type Props = { administrateurs: Administrateur[]; chartes: TexteReference[]; prochainConseil?: string; nombreAdministrateurs: number };

/** Actions d'en-tête de l'écran Instances. */
export function ActionsInstances({ administrateurs, chartes, prochainConseil, nombreAdministrateurs }: Props) {
  const [creation, setCreation] = useState(false);
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-space-sm">
      <ToastButton
        toast="Export du registre des mandats lancé"
        toastDescription={`Registre des ${nombreAdministrateurs} administrateurs et de leurs mandats (PDF/A) en cours de génération.`}
        toastTone="info"
        className={BOUTON_SECONDAIRE}
      >
        <span className="material-symbols-outlined text-icon-md text-on-surface-variant">picture_as_pdf</span>
        <span>Registre des mandats</span>
      </ToastButton>
      <button type="button" onClick={() => setCreation(true)} className={BOUTON_PRIMAIRE}>
        <span className="material-symbols-outlined text-icon-md">add_circle</span>
        <span>Nouvelle instance</span>
      </button>
      <ModaleNouvelleInstance
        administrateurs={administrateurs}
        chartes={chartes}
        prochainConseil={prochainConseil}
        ouverte={creation}
        onFermer={() => setCreation(false)}
      />
    </div>
  );
}
