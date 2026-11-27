"use client";

import { startTransition, useActionState, useState } from "react";
import { Badge, Button, Field, Modal, Select, Textarea, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Entite, EntiteApi } from "@/types/administration-entites";
import { deplacerEntite, type EtatDeplacement } from "./actions";
import { CARTE, SURTITRE } from "./constantes";

/** Paramètres réels de l’entité (`/entities`) : localisation, rattachement et historique des déplacements. */
export function ParametresEntiteApi({ entite, api }: { entite: Entite; api: EntiteApi }) {
  const lignes = [
    { cle: "Pays", valeur: api.pays ? `${api.libellePays} (${api.pays})` : "—" },
    { cle: "Devise de référence", valeur: api.devise || "—", mono: true },
    { cle: "Fuseau horaire", valeur: api.fuseau ? `${api.fuseau}${api.fuseauHerite ? " (hérité)" : ""}` : "—" },
    { cle: "Créée le", valeur: api.creeLe || "—", mono: true },
  ];
  return (
    <section aria-label={`Paramètres — ${entite.nom}`} className={cn(CARTE, "flex flex-col gap-space-lg")}>
      <div className="flex flex-wrap items-start justify-between gap-space-md">
        <div className="flex flex-col gap-space-xs">
          <span className={SURTITRE}>Paramètres de l’entité</span>
          <h2 className="font-headline-sm text-headline-sm text-on-surface">{entite.nom}</h2>
          {api.gestionSeule && (
            <Badge tone="warning" size="xs" icon="info" className="self-start">
              Pays hors référentiel : couche gestion seule
            </Badge>
          )}
        </div>
        {api.destinations.length > 0 && <Deplacer entite={entite} api={api} />}
      </div>

      <dl className="grid grid-cols-1 gap-x-space-xl sm:grid-cols-2">
        {lignes.map((l) => (
          <div key={l.cle} className="flex items-baseline justify-between gap-space-md border-b border-outline-variant/40 py-1.5">
            <dt className="shrink-0 font-caption text-caption text-on-surface-variant">{l.cle}</dt>
            <dd className={cn("text-right font-body-sm text-body-sm text-on-surface", l.mono && "font-mono tabular")}>{l.valeur}</dd>
          </div>
        ))}
      </dl>
      <p className="font-caption text-caption text-on-surface-variant">Le fuseau sert aux échéances, mandats et relances de l’entité. Pays, devise et fuseau sont fixés à la création.</p>

      <div className="flex flex-col gap-space-sm">
        <span className={SURTITRE}>Historique des déplacements</span>
        {api.historique.length === 0 ? (
          <p className="font-body-sm text-body-sm text-on-surface-variant">Aucun déplacement depuis sa création.</p>
        ) : (
          <ol className="flex flex-col gap-space-xs border-l-2 border-outline-variant pl-space-md">
            {api.historique.map((h, k) => (
              <li key={k} className="font-caption text-caption text-on-surface-variant">
                <span className="font-semibold text-on-surface">{h.libelle}</span> · {h.auteur}
                {h.date && ` · ${h.date}`}
                {h.motif && <span className="block italic">« {h.motif} »</span>}
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

/** Déplacement en deux temps : aperçu d’impact, puis confirmation motivée. */
function Deplacer({ entite, api }: { entite: Entite; api: EntiteApi }) {
  const toast = useToast();
  const [ouvert, setOuvert] = useState(false);
  const [etat, agir, enCours] = useActionState<EtatDeplacement, FormData>(async (precedent, form) => {
    const suivant = await deplacerEntite(precedent, form);
    if (suivant.ok) {
      setOuvert(false);
      toast({ title: "Entité déplacée", description: suivant.ok, tone: "success" });
    }
    return suivant;
  }, {});
  const apercu = etat.apercu;
  return (
    <>
      <Button variant="secondary" icon="drive_file_move" onClick={() => setOuvert(true)}>
        Déplacer
      </Button>
      <Modal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={`Déplacer « ${entite.nom} »`}
        description="Ses entités filles la suivent ; affectations héritées et périmètres sont recalculés. L’aperçu ne modifie rien."
        footer={
          <>
            <Button variant="ghost" type="button" onClick={() => setOuvert(false)}>
              Fermer
            </Button>
            <Button type="submit" form={`deplacer-${entite.id}`} name="etape" value={apercu ? "confirmer" : "apercu"} disabled={enCours}>
              {enCours ? "Envoi…" : apercu ? "Confirmer le déplacement" : "Voir l’impact"}
            </Button>
          </>
        }
      >
        <form
          id={`deplacer-${entite.id}`}
          key={etat.envoi ?? 0}
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const bouton = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
            if (bouton?.name) form.set(bouton.name, bouton.value);
            startTransition(() => agir(form));
          }}
          className="flex flex-col gap-space-md"
        >
          <input type="hidden" name="entityId" value={entite.id} />
          <Field label="Nouveau parent" required htmlFor={`deplacer-parent-${entite.id}`}>
            <Select
              id={`deplacer-parent-${entite.id}`}
              name={apercu ? undefined : "parentId"}
              defaultValue={apercu?.parentId}
              disabled={!!apercu}
              options={api.destinations.map((d) => ({ value: d.id, label: d.libelle }))}
            />
          </Field>
          {apercu && (
            <>
              <input type="hidden" name="parentId" value={apercu.parentId} />
              <div className="rounded bg-surface-container-low p-space-sm">
                <p className="mb-space-xs text-label-sm font-semibold text-on-surface">Impact du déplacement</p>
                {apercu.lignes.length === 0 ? (
                  <p className="text-caption text-on-surface-variant">Aucun impact signalé.</p>
                ) : (
                  <dl className="flex flex-col gap-1">
                    {apercu.lignes.map((l) => (
                      <div key={l.libelle} className="flex justify-between gap-space-md text-caption">
                        <dt className="text-on-surface-variant">{l.libelle}</dt>
                        <dd className="font-semibold text-on-surface tabular">{l.valeur}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
              <Field label="Motif" required htmlFor={`deplacer-motif-${entite.id}`} hint="20 caractères au moins ; tracé dans l’historique.">
                <Textarea id={`deplacer-motif-${entite.id}`} name="reason" rows={2} required minLength={20} />
              </Field>
            </>
          )}
          {etat.erreur && (
            <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
              {etat.erreur}
            </p>
          )}
        </form>
      </Modal>
    </>
  );
}
