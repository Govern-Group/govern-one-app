"use client";

import { useState } from "react";
import type { EntitesGroupe } from "@/types/administration-entites";
import type { FilialeId } from "@/types/commun";
import { FicheEntite } from "./fiche-entite";
import { Organigramme } from "./organigramme";
import { ParametresEntite } from "./parametres-entite";
import { ParametresEntiteApi } from "./parametres-entite-api";
import { SyntheseEntites } from "./synthese-entites";

/** Organigramme, fiche et paramètres de l'entité sélectionnée, puis synthèse utilisateurs × packs. */
export function VueEntites({ groupe }: { groupe: EntitesGroupe }) {
  const [selection, setSelection] = useState<FilialeId>(groupe.entites[0]?.id ?? "groupe");
  const entite = groupe.entites.find((e) => e.id === selection) ?? groupe.entites[0];

  const selectionner = (id: FilialeId) => {
    setSelection(id);
    if (id !== selection) document.getElementById("detail-entite")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  return (
    <>
      <Organigramme entites={groupe.entites} selection={selection} onSelection={selectionner} />
      {entite && (
        <div id="detail-entite" className="grid scroll-mt-20 grid-cols-1 items-start gap-space-xl xl:grid-cols-12">
          <div className="min-w-0 xl:col-span-4">
            <FicheEntite entite={entite} />
          </div>
          <div className="min-w-0 xl:col-span-8">{entite.api ? <ParametresEntiteApi key={entite.id} entite={entite} api={entite.api} /> : <ParametresEntite key={entite.id} entite={entite} />}</div>
        </div>
      )}
      <SyntheseEntites groupe={groupe} selection={selection} onSelection={setSelection} />
    </>
  );
}
