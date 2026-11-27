"use client";

import { useState } from "react";
import { Field, Input, Select, Textarea } from "@/components/ui";
import type { KriDetaille } from "@/types/risques-kri";
import { Motif, Operation, PETIT_BOUTON_OPERATION } from "../operation";
import { archiverKri, corrigerMesure, modifierKri, proposerSeuils, supprimerKri } from "./actions-kri";

/** Gestion d’un KRI de l’API : modifier, nouveaux seuils, corriger une mesure, archiver ou supprimer (Brouillon). */
export function GestionKriApi({ kri, responsables }: { kri: KriDetaille; responsables: { value: string; label: string }[] }) {
  const a = kri.api!;
  if (a.etat === "archived") return null;
  const v = a.valeurs;
  const caches = { kriId: a.id };
  const mesurees = a.mesures.filter((m) => m.valeur !== null && m.id);
  return (
    <div className="flex flex-col gap-space-sm rounded-lg border border-outline-variant/40 p-space-md">
      <h3 className="font-label-md text-label-md font-semibold text-primary">Gestion de l’indicateur</h3>
      <div className="flex flex-wrap gap-2">
        <Operation
          titre={`Modifier ${kri.code}`}
          description="Les seuils se changent à part (nouvelle version approuvée)."
          action={modifierKri}
          caches={{ ...caches, "avant-name": v.name, "avant-formula": v.formula, "avant-source": v.source, "avant-ownerId": v.ownerId }}
          envoi="Enregistrer"
          iconeEnvoi="save"
          toast="Indicateur modifié"
          declencheur={(ouvrir) => (
            <button type="button" className={PETIT_BOUTON_OPERATION} onClick={ouvrir}>
              <span className="material-symbols-outlined text-icon-sm">edit</span>
              Modifier
            </button>
          )}
        >
          <Field label="Libellé" required htmlFor="mk-nom" hint="3 à 120 caractères.">
            <Input id="mk-nom" name="name" defaultValue={v.name} required minLength={3} maxLength={120} className="w-full" />
          </Field>
          <Field label="Formule" htmlFor="mk-formule" hint="Documentation du calcul (10 caractères au moins), jamais évaluée.">
            <Textarea id="mk-formule" name="formula" defaultValue={v.formula} rows={2} />
          </Field>
          <Field label="Source" htmlFor="mk-source">
            <Input id="mk-source" name="source" defaultValue={v.source} className="w-full" />
          </Field>
          {responsables.length > 0 && (
            <Field label="Responsable de la mesure" htmlFor="mk-responsable">
              <Select id="mk-responsable" name="ownerId" defaultValue={v.ownerId} options={responsables} className="w-full" />
            </Field>
          )}
        </Operation>

        {a.etat === "active" && (
          <Operation
            titre="Proposer de nouveaux seuils"
            description={`Seuils en vigueur : Orange ${kri.seuilVigilance}, Rouge ${kri.seuilAlerte} (sens : ${kri.sens === "hausse" ? "plus haut = pire" : "plus bas = pire"}). La nouvelle version s’applique après approbation par une autre personne.`}
            action={proposerSeuils}
            caches={caches}
            envoi="Proposer"
            iconeEnvoi="tune"
            toast="Seuils proposés"
            declencheur={(ouvrir) => (
              <button type="button" className={PETIT_BOUTON_OPERATION} onClick={ouvrir}>
                <span className="material-symbols-outlined text-icon-sm">tune</span>
                Nouveaux seuils
              </button>
            )}
          >
            <div className="grid grid-cols-2 gap-space-md">
              <Field label="Seuil Orange" required htmlFor="ps-orange">
                <Input id="ps-orange" name="orange" inputMode="decimal" required defaultValue={String(kri.seuilVigilance)} className="w-full" />
              </Field>
              <Field label="Seuil Rouge" required htmlFor="ps-rouge">
                <Input id="ps-rouge" name="red" inputMode="decimal" required defaultValue={String(kri.seuilAlerte)} className="w-full" />
              </Field>
            </div>
            <Field label="Date d’effet" htmlFor="ps-effet" hint="Aujourd’hui ou plus tard ; vide = dès l’approbation.">
              <Input id="ps-effet" name="effectiveFrom" type="date" className="w-full" />
            </Field>
            <Motif id="ps-motif" />
          </Operation>
        )}

        {mesurees.length > 0 && <Correction kri={kri} mesurees={mesurees} />}

        <Operation
          titre={`Archiver ${kri.code}`}
          description="L’indicateur n’est plus mesuré ; ses mesures et ses seuils restent consultables."
          action={archiverKri}
          caches={caches}
          envoi="Archiver"
          iconeEnvoi="archive"
          toast="Indicateur archivé"
          declencheur={(ouvrir) => (
            <button type="button" className={PETIT_BOUTON_OPERATION} onClick={ouvrir}>
              <span className="material-symbols-outlined text-icon-sm">archive</span>
              Archiver
            </button>
          )}
        >
          <Motif id="ak-motif" />
        </Operation>

        {a.etat === "draft" && a.mesures.length === 0 && (
          <Operation
            titre={`Supprimer ${kri.code}`}
            description="Possible tant que l’indicateur est Brouillon et n’a aucune mesure. Cette suppression est définitive."
            action={supprimerKri}
            caches={caches}
            envoi="Supprimer"
            iconeEnvoi="delete"
            toast="Indicateur supprimé"
            declencheur={(ouvrir) => (
              <button type="button" className={PETIT_BOUTON_OPERATION} onClick={ouvrir}>
                <span className="material-symbols-outlined text-icon-sm">delete</span>
                Supprimer
              </button>
            )}
          />
        )}
      </div>
    </div>
  );
}

function Correction({ kri, mesurees }: { kri: KriDetaille; mesurees: NonNullable<KriDetaille["api"]>["mesures"] }) {
  const [choix, setChoix] = useState(mesurees[0]!.id);
  const m = mesurees.find((x) => x.id === choix) ?? mesurees[0]!;
  return (
    <Operation
      titre="Corriger une mesure"
      description="La correction crée une nouvelle version de la mesure ; la valeur d’origine reste tracée."
      action={corrigerMesure}
      caches={{ kriId: kri.api!.id, measureId: m.id, period: m.periode.slice(0, 10) }}
      envoi="Corriger"
      iconeEnvoi="edit_note"
      toast="Mesure corrigée"
      declencheur={(ouvrir) => (
        <button type="button" className={PETIT_BOUTON_OPERATION} onClick={ouvrir}>
          <span className="material-symbols-outlined text-icon-sm">edit_note</span>
          Corriger une mesure
        </button>
      )}
    >
      <Field label="Mesure" required htmlFor="cm-mesure">
        <Select
          id="cm-mesure"
          value={choix}
          onChange={(e) => setChoix(e.target.value)}
          options={mesurees.map((x) => ({ value: x.id, label: `${new Date(x.periode).toLocaleDateString("fr-FR")} — ${x.valeur}${kri.unite ? ` ${kri.unite}` : ""} (v${x.version})` }))}
          className="w-full"
        />
      </Field>
      <Field label={`Valeur corrigée${kri.unite ? ` (${kri.unite})` : ""}`} required htmlFor="cm-valeur">
        <Input id="cm-valeur" key={m.id} name="value" inputMode="decimal" required defaultValue={String(m.valeur ?? "")} className="w-full" />
      </Field>
      <Field label="Commentaire" htmlFor="cm-commentaire" hint="Obligatoire (20 caractères) si la valeur corrigée est Rouge ou hors plage.">
        <Textarea id="cm-commentaire" name="comment" rows={2} />
      </Field>
      <label className="flex items-center gap-space-sm text-body-sm text-on-surface">
        <input type="checkbox" name="confirmOutOfRange" /> Je confirme une valeur hors plage
      </label>
      <Motif id="cm-motif" label="Motif de la correction" />
    </Operation>
  );
}
