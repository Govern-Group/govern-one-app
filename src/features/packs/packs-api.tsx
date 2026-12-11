"use client";

import { useState, type ReactNode } from "react";
import { type BadgeTone, Button, Field, Select, Textarea } from "@/components/ui";
import type { ObligationReelle, PackReel, PacksReels } from "@/lib/api/packs-reels";
import { activerPack, desactiverPack, lierObligation, type EtatPack } from "./actions-pack";
import { Operation } from "@/features/risques/operation";
import { useT } from "@/i18n/client";

type Action = (e: EtatPack, f: FormData) => Promise<EtatPack>;

const LIBELLES_OBJET: Record<string, string> = { risk: "Risques", action: "Actions", evidence: "Preuves" };

/** Fenêtre d’opération des packs : présentation partagée (une étape), champs conservés si l’API refuse. */
function Modale({
  declencheur,
  titre,
  description,
  operation,
  toast,
  envoyer,
  icone,
  iconeEnvoi,
  children,
}: {
  id: string;
  declencheur: (ouvrir: () => void) => ReactNode;
  titre: string;
  description: string;
  operation: Action;
  toast: string;
  envoyer: string;
  icone: string;
  iconeEnvoi: string;
  children: ReactNode;
}) {
  return (
    <Operation iconeFenetre={icone} declencheur={declencheur} titre={titre} description={description} action={operation} caches={{}} envoi={envoyer} iconeEnvoi={iconeEnvoi} toast={toast}>
      {children}
    </Operation>
  );
}

export function Activer({ pack: p }: { pack: PackReel }) {
  const tr = useT();
  return (
    <Modale
      id={`activer-${p.cle}`}
      declencheur={(ouvrir) => (
        <Button type="button" size="sm" icon="power_settings_new" onClick={ouvrir}>
          {p.actifPour.length ? "Étendre à d’autres entités" : "Activer"}
        </Button>
      )}
      titre={tr("Activer {cle}", { cle: p.cle })}
      description={tr("Les obligations de la version en vigueur s’appliqueront aux entités choisies ; seules les entités de la juridiction du pack sont proposées.")}
      operation={activerPack}
      toast={tr("Activation du pack")}
      envoyer="Activer"
      icone="power_settings_new"
      iconeEnvoi="power_settings_new"
    >
      <input type="hidden" name="pack" value={p.cle} />
      <fieldset className="flex flex-col gap-space-xs">
        <legend className="mb-space-xs text-label-md font-semibold text-on-surface">{tr("Entités")}</legend>
        {p.activables.map((e, k) => (
          <label key={e.id} className="flex items-center gap-space-sm text-body-sm text-on-surface">
            <input type="checkbox" name="entityIds" value={e.id} defaultChecked={k === 0} /> {tr(e.libelle)}
          </label>
        ))}
      </fieldset>
    </Modale>
  );
}

export function Desactiver({ pack: p }: { pack: PackReel }) {
  const tr = useT();
  return (
    <Modale
      id={`desactiver-${p.cle}`}
      declencheur={(ouvrir) => (
        <Button type="button" size="sm" variant="ghost" icon="block" onClick={ouvrir}>
          Désactiver
        </Button>
      )}
      titre={tr("Désactiver {cle}", { cle: p.cle })}
      description={tr("Les obligations du pack cessent de s’appliquer ; les liens et l’historique sont conservés.")}
      operation={desactiverPack}
      toast={tr("Désactivation du pack")}
      envoyer="Désactiver"
      icone="block"
      iconeEnvoi="block"
    >
      <input type="hidden" name="pack" value={p.cle} />
      <Field label={tr("Motif")} required htmlFor={`motif-${p.cle}`} hint={tr("20 caractères au moins.")}>
        <Textarea id={`motif-${p.cle}`} name="reason" rows={2} required minLength={20} />
      </Field>
    </Modale>
  );
}

export const CRITICITE: Record<string, { libelle: string; ton: BadgeTone }> = {
  critical: { libelle: "Critique", ton: "danger" },
  high: { libelle: "Élevée", ton: "danger-soft" },
  medium: { libelle: "Moyenne", ton: "warning" },
  low: { libelle: "Faible", ton: "muted" },
};

export const FREQUENCE: Record<string, string> = {
  once: "Ponctuelle",
  continuous: "Permanente",
  daily: "Quotidienne",
  monthly: "Mensuelle",
  quarterly: "Trimestrielle",
  semiannual: "Semestrielle",
  annual: "Annuelle",
};

export function Relier({ o, donnees }: { o: ObligationReelle; donnees: PacksReels }) {
  const tr = useT();
  const [operation, setOperation] = useState<"lier" | "retirer">("lier");
  const entite = o.entityId || donnees.entites[0]?.id || "";
  return (
    <Modale
      id={`oblig-${o.cle}-${entite}`}
      declencheur={(ouvrir) => (
        <Button type="button" size="sm" variant="secondary" icon="link" onClick={ouvrir}>
          Relier
        </Button>
      )}
      titre={tr("Relier à {v1}", { v1: o.reference || o.cle })}
      description={tr("Un risque, une action ou une preuve qui répond à cette obligation. Le retrait d’un lien est motivé et tracé.")}
      operation={lierObligation}
      toast={tr("Obligation")}
      envoyer={operation === "lier" ? "Relier" : "Retirer le lien"}
      icone="link"
      iconeEnvoi={operation === "lier" ? "link" : "link_off"}
    >
      <input type="hidden" name="obligation" value={o.cle} />
      <input type="hidden" name="operation" value={operation} />
      {o.entityId ? (
        <input type="hidden" name="entityId" value={o.entityId} />
      ) : (
        <Field label={tr("Entité")} required htmlFor={`oblig-ent-${o.cle}`}>
          <Select id={`oblig-ent-${o.cle}`} name="entityId" defaultValue={entite} options={donnees.entites.map((e) => ({ value: e.id, label: e.libelle }))} />
        </Field>
      )}
      {o.liens.length > 0 && (
        <div className="flex gap-space-sm">
          <Button type="button" size="sm" variant={operation === "lier" ? "primary" : "ghost"} onClick={() => setOperation("lier")}>
            {tr("Ajouter un lien")}
          </Button>
          <Button type="button" size="sm" variant={operation === "retirer" ? "primary" : "ghost"} onClick={() => setOperation("retirer")}>
            {tr("Retirer un lien")}
          </Button>
        </div>
      )}
      {operation === "lier" ? (
        <Field label={tr("Objet")} required htmlFor={`oblig-objet-${o.cle}`}>
          <select
            id={`oblig-objet-${o.cle}`}
            name="objet"
            required
            defaultValue=""
            className="h-10 w-full rounded-lg bg-surface px-space-md text-body-sm text-on-surface focus:outline-hidden focus:ring-1 focus:ring-primary-container"
          >
            <option value="">{tr("Choisir…")}</option>
            {(["risk", "action", "evidence"] as const).map((t) => (
              <optgroup key={t} label={tr(LIBELLES_OBJET[t])}>
                {donnees.objets
                  .filter((x) => x.type === t)
                  .map((x) => (
                    <option key={`${x.type}:${x.id}`} value={`${x.type}:${x.id}`}>
                      {tr(x.libelle)}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </Field>
      ) : (
        <>
          <Field label={tr("Lien à retirer")} required htmlFor={`oblig-retrait-${o.cle}`}>
            <Select id={`oblig-retrait-${o.cle}`} name="objet" options={o.liens.map((l) => ({ value: `${l.type}:${l.id}`, label: l.libelle }))} />
          </Field>
          <Field label={tr("Motif")} required htmlFor={`oblig-motif-${o.cle}`} hint={tr("20 caractères au moins.")}>
            <Textarea id={`oblig-motif-${o.cle}`} name="reason" rows={2} required minLength={20} />
          </Field>
        </>
      )}
    </Modale>
  );
}
