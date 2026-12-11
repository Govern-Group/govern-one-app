"use client";

import { type ReactNode, useState, useTransition } from "react";
import { Input } from "@/components/ui";
import { BOUTON_OPERATION } from "@/features/risques/operation";
import { Vide } from "./blocs-module";
import { useT } from "@/i18n/client";

/**
 * Calcul ou lecture à la demande (simulation, comparaison, carte…) : un champ facultatif, un bouton, puis le résultat
 * mis en forme par `rendu` (JSON indenté par défaut).
 */
export function Calcul({
  libelle,
  champ,
  defaut = "",
  lancer,
  rendu,
}: {
  libelle: string;
  champ?: string;
  defaut?: string;
  lancer: (valeur: string) => Promise<{ donnees?: unknown; erreur?: string }>;
  rendu?: (donnees: unknown) => ReactNode;
}) {
  const t = useT();
  const [valeur, setValeur] = useState(defaut);
  const [res, setRes] = useState<{ donnees?: unknown; erreur?: string } | null>(null);
  const [enCours, demarrer] = useTransition();
  return (
    <div className="flex flex-col gap-space-sm">
      <div className="flex flex-wrap items-end gap-space-sm">
        {champ && <Input aria-label={champ} placeholder={champ} value={valeur} onChange={(e) => setValeur(e.target.value)} className="w-72" />}
        <button type="button" disabled={enCours} onClick={() => demarrer(async () => setRes(await lancer(valeur)))} className={BOUTON_OPERATION}>
          {enCours ? t("Calcul…") : t(libelle)}
        </button>
      </div>
      {res?.erreur && <Vide>{res.erreur}</Vide>}
      {res?.donnees !== undefined &&
        (rendu ? rendu(res.donnees) : <pre className="max-h-96 overflow-auto rounded bg-surface-container p-space-sm text-label-sm">{JSON.stringify(res.donnees, null, 2)}</pre>)}
    </div>
  );
}
