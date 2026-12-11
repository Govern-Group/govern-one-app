import type { ReactNode } from "react";
import { CadreOnglets } from "@/features/commun/cadre-onglets";
import { type EthiqueApi, getEthiqueApi } from "@/lib/api/ethique-reel";
import { ONGLETS_ETHIQUE } from "./onglets-api";

/** Écran réel Anticorruption : une lecture, quatre onglets. */
export function ModuleEthique({ actif, rendu, actions }: { actif: string; rendu: (d: EthiqueApi) => ReactNode; actions?: (d: EthiqueApi) => ReactNode }) {
  return (
    <CadreOnglets
      module="Anticorruption"
      racine={{ libelle: "Anticorruption", href: "/anti-corruption/declarations" }}
      label="Sections de l’anticorruption"
      onglets={ONGLETS_ETHIQUE}
      actif={actif}
      lecture={getEthiqueApi()}
      rendu={rendu}
      actions={actions}
    />
  );
}
