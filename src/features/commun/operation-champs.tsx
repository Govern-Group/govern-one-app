"use client";

import type { ReactNode } from "react";
import { ChampFichier, ChoiceCard, Field, Input, Select, Textarea } from "@/components/ui";
import { BOUTON_OPERATION, type EtatOperation, Operation, PETIT_BOUTON_OPERATION } from "@/features/risques/operation";
import { BOUTON_PRINCIPAL } from "@/features/risques/vue-commune";
import { useT } from "@/i18n/client";

export type Option = {
  value: string;
  label: string;
  description?: string;
  icone?: string;
};

/** Champ décrit une fois : rendu dans la fenêtre de l’opération. */
export type ChampOp = {
  nom: string;
  label: string;
  /** `coches` : choix multiple en cases à cocher, une valeur par case cochée (`defaut` : valeurs séparées par des virgules). */
  /** `cartes` : choix exclusif présenté en cartes (décision, niveau…), `options` avec description facultative. */
  type?: "texte" | "zone" | "nombre" | "date" | "choix" | "cartes" | "coches" | "case" | "fichier";
  options?: Option[];
  requis?: boolean;
  defaut?: string;
  aide?: string;
  /** 20 caractères au moins. */
  motif?: boolean;
  /** Demi-largeur : deux champs « demi » consécutifs se partagent une ligne (dates, montants…). */
  demi?: boolean;
};

export function ChampsOperation({ champs, prefixe }: { champs: ChampOp[]; prefixe: string }) {
  const t = useT();
  const grille = champs.some((c) => c.demi);
  const contenu = champs.map((c) => {
    const id = `${prefixe}-${c.nom}`;
    if (c.type === "case")
      return (
        <label key={c.nom} className="flex items-center gap-space-sm text-body-sm text-on-surface">
          <input type="checkbox" name={c.nom} defaultChecked={c.defaut === "true"} /> {t(c.label)}
        </label>
      );
    if (c.type === "coches") {
      const cochees = (c.defaut ?? "").split(",").map((x) => x.trim());
      return (
        <fieldset key={c.nom} className="m-0 flex min-w-0 flex-col gap-space-sm border-0 p-0">
          <legend className="mb-1 text-label-sm text-on-surface-variant">
            {t(c.label)}
            {c.requis && <span className="text-error"> *</span>}
          </legend>
          <div className="grid max-h-64 gap-space-xs overflow-y-auto rounded-lg border border-line p-space-sm sm:grid-cols-2">
            {(c.options ?? []).map((o) => (
              <label
                key={o.value}
                className="flex cursor-pointer items-center gap-space-sm rounded-md px-space-xs py-1.5 text-body-sm text-on-surface hover:bg-surface-container-low has-[:checked]:bg-forest-tint has-[:checked]:font-semibold"
              >
                <input type="checkbox" name={c.nom} value={o.value} defaultChecked={cochees.includes(o.value)} className="accent-forest" />
                <span className="min-w-0 truncate">{t(o.label)}</span>
              </label>
            ))}
          </div>
          {c.aide && <p className="text-body-sm text-on-surface-variant">{t(c.aide)}</p>}
        </fieldset>
      );
    }
    if (c.type === "cartes")
      return (
        <fieldset key={c.nom} className="m-0 flex min-w-0 flex-col gap-space-sm border-0 p-0">
          <legend className="mb-1 text-label-sm text-on-surface-variant">
            {t(c.label)}
            {c.requis && <span className="text-error"> *</span>}
          </legend>
          <div className="grid gap-space-sm sm:grid-flow-col sm:auto-cols-fr">
            {(c.options ?? []).map((o, i) => (
              <ChoiceCard
                key={o.value}
                name={c.nom}
                value={o.value}
                required={c.requis}
                defaultChecked={c.defaut ? c.defaut === o.value : !c.requis && i === 0}
                title={t(o.label)}
                description={o.description && t(o.description)}
                icon={o.icone}
              />
            ))}
          </div>
          {c.aide && <p className="text-body-sm text-on-surface-variant">{t(c.aide)}</p>}
        </fieldset>
      );
    const aide = c.aide ?? (c.motif ? "20 caractères au moins." : undefined);
    return (
      <Field key={c.nom} label={t(c.label)} htmlFor={id} required={c.requis} hint={aide} demi={c.demi}>
        {c.type === "zone" ? (
          <Textarea id={id} name={c.nom} required={c.requis} minLength={c.motif ? 20 : undefined} defaultValue={c.defaut} />
        ) : c.type === "choix" ? (
          <Select
            id={id}
            name={c.nom}
            required={c.requis}
            defaultValue={c.defaut}
            options={(c.options ?? []).map((o) => ({
              ...o,
              label: t(o.label),
            }))}
          />
        ) : c.type === "fichier" ? (
          <ChampFichier id={id} name={c.nom} required={c.requis} />
        ) : (
          <Input id={id} name={c.nom} type={c.type === "nombre" ? "number" : c.type === "date" ? "date" : "text"} required={c.requis} defaultValue={c.defaut} />
        )}
      </Field>
    );
  });
  // Grille à deux colonnes seulement si un champ est en demi-largeur (dates côte à côte…).
  return grille ? <div className="grid grid-cols-1 gap-space-lg sm:grid-cols-2 [&>*]:sm:col-span-2 [&>[data-demi]]:sm:col-span-1">{contenu}</div> : <>{contenu}</>;
}

/** Opération décrite : bouton, fenêtre et champs ; l’action serveur du module aiguille sur le champ caché `op`. */
export function Op({
  op,
  titre,
  bouton,
  icone,
  petit,
  principal,
  description,
  action,
  caches = {},
  champs = [],
  etapes,
  envoi = "Enregistrer",
  toast,
  desactive,
  apres,
  iconeFenetre,
  ouvrirSi,
  sansBouton,
  children,
}: {
  op: string;
  titre: string;
  bouton?: string;
  icone?: string;
  petit?: boolean;
  /** Bouton principal de l’écran (fond vert). */
  principal?: boolean;
  description?: string;
  action: (e: EtatOperation, f: FormData) => Promise<EtatOperation>;
  caches?: Record<string, string>;
  champs?: ChampOp[];
  /** Formulaire long en plusieurs étapes (à la place de `champs`) : barre d’étapes, Précédent / Suivant, envoi depuis la dernière. */
  etapes?: { id: string; label: string; description?: string; champs: ChampOp[] }[];
  envoi?: string;
  toast?: string;
  desactive?: boolean;
  /** Appelé après une opération réussie (relire un panneau ouvert, par exemple). */
  apres?: () => void;
  /** Présentation dans la fenêtre partagée (voir `Operation`). */
  iconeFenetre?: string;
  /** Clé d’ouverture à distance (`demanderOuverture(cle)`, depuis un menu « ⋯ » par exemple). */
  ouvrirSi?: string;
  /** Pas de bouton : la fenêtre ne s’ouvre que par `ouvrirSi`. */
  sansBouton?: boolean;
  children?: ReactNode;
}) {
  const t = useT();
  const prefixe = `${op}-${Object.values(caches).join("-")}`;
  return (
    <Operation
      etapes={etapes?.map((e, i) => ({
        id: e.id,
        label: t(e.label),
        description: e.description && t(e.description),
        content: (
          <>
            <ChampsOperation champs={e.champs} prefixe={`${prefixe}-${e.id}`} />
            {i === etapes.length - 1 && children}
          </>
        ),
      }))}
      apres={apres}
      iconeFenetre={iconeFenetre}
      ouvrirSi={ouvrirSi}
      titre={titre}
      description={description}
      action={action}
      caches={{ op, ...caches }}
      envoi={envoi}
      iconeEnvoi={icone ?? "check"}
      toast={toast ?? titre}
      declencheur={(ouvrir) =>
        sansBouton ? null : (
          <button type="button" onClick={ouvrir} disabled={desactive} className={principal ? BOUTON_PRINCIPAL : petit ? PETIT_BOUTON_OPERATION : BOUTON_OPERATION}>
            {icone && !petit && <span className="material-symbols-outlined text-icon-md">{icone}</span>}
            {t(bouton ?? titre)}
          </button>
        )
      }
    >
      <ChampsOperation champs={champs} prefixe={prefixe} />
      {children}
    </Operation>
  );
}

/** Personnes proposées dans un champ de choix. */
export const optionsPersonnes = (personnes: { id: string; nom: string }[], vide = "Choisir"): Option[] => [{ value: "", label: vide }, ...personnes.map((p) => ({ value: p.id, label: p.nom }))];
