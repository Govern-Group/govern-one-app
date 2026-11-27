"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { Badge, Button, Field, Input, Textarea, useToast } from "@/components/ui";
import type { KriDetaille } from "@/types/risques-kri";
import { approuverSeuilsKri, saisirMesure, type EtatKri } from "./actions-kri";

const ETAT: Record<string, { libelle: string; ton: "muted" | "success" | "warning" }> = {
  draft: { libelle: "Brouillon — seuils à approuver", ton: "warning" },
  active: { libelle: "Actif", ton: "success" },
  archived: { libelle: "Archivé", ton: "muted" },
};

export function EtatKriApi({ etat }: { etat: string }) {
  const e = ETAT[etat] ?? { libelle: etat, ton: "muted" as const };
  return (
    <Badge tone={e.ton} size="sm">
      {e.libelle}
    </Badge>
  );
}

function Erreur({ etat }: { etat: EtatKri }) {
  return etat.erreur ? (
    <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
      {etat.erreur}
    </p>
  ) : null;
}

/** Saisie d'une mesure (`POST /kris/{id}/measures`) ou approbation des seuils d'un KRI Brouillon. */
export function SaisieKriApi({ kri }: { kri: KriDetaille }) {
  const a = kri.api!;
  if (a.etat === "draft") return <ApprobationSeuils kri={kri} />;
  if (a.etat !== "active") return null;
  return <FormulaireMesure kri={kri} />;
}

function ApprobationSeuils({ kri }: { kri: KriDetaille }) {
  const toast = useToast();
  const [etat, agir, enCours] = useActionState<EtatKri, FormData>(async (precedent, form) => {
    const suivant = await approuverSeuilsKri(precedent, form);
    if (suivant.ok) toast({ title: "Seuils approuvés", description: suivant.ok, tone: "success" });
    return suivant;
  }, {});
  return (
    <form action={agir} className="space-y-space-sm rounded-lg border border-warning-line bg-warning-tint p-space-md">
      <input type="hidden" name="kriId" value={kri.api!.id} />
      <h3 className="font-label-md text-label-md font-semibold text-on-surface">Seuils en attente d’approbation</h3>
      <p className="text-body-sm text-on-surface-variant">
        L’indicateur ne peut pas être mesuré tant que ses seuils (Orange {kri.seuilVigilance}, Rouge {kri.seuilAlerte}) ne sont pas approuvés par une personne autre que leur auteur, titulaire du droit
        d’approbation des KRI.
      </p>
      <Erreur etat={etat} />
      <div className="flex justify-end">
        <Button type="submit" size="sm" icon="verified" disabled={enCours}>
          {enCours ? "Approbation…" : "Approuver les seuils"}
        </Button>
      </div>
    </form>
  );
}

function FormulaireMesure({ kri }: { kri: KriDetaille }) {
  const toast = useToast();
  const [horsPlage, setHorsPlage] = useState(false);
  const [etat, agir, enCours] = useActionState<EtatKri, FormData>(async (precedent, form) => {
    const suivant = await saisirMesure(precedent, form);
    if (suivant.ok) toast({ title: `Mesure enregistrée pour ${kri.code}`, description: suivant.ok, tone: suivant.ton ?? "success" });
    if (suivant.horsPlage) setHorsPlage(true);
    return suivant;
  }, {});
  const plage = kri.api!.plage;
  const soumettre = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    startTransition(() => agir(form));
  };
  return (
    <form key={etat.envoi ?? 0} onSubmit={soumettre} className="space-y-space-sm rounded-lg border border-outline-variant/40 p-space-md">
      <input type="hidden" name="kriId" value={kri.api!.id} />
      <h3 className="font-label-md text-label-md font-semibold text-primary">Saisir une mesure</h3>
      <div className="grid grid-cols-1 gap-space-sm sm:grid-cols-2">
        <Field label="Fin de la période mesurée" required htmlFor="kri-periode" hint={`Fréquence ${kri.frequence.toLowerCase()} : dernier jour de la période.`}>
          <Input id="kri-periode" name="period" type="date" required defaultValue={kri.api!.prochainePeriode ?? undefined} className="w-full" />
        </Field>
        <Field label={`Valeur${kri.unite ? ` (${kri.unite})` : ""}`} required htmlFor="kri-valeur" hint={plage ? `Plage attendue : ${plage.min ?? "—"} à ${plage.max ?? "—"}.` : undefined}>
          <Input id="kri-valeur" name="value" inputMode="decimal" required className="w-full" />
        </Field>
      </div>
      <Field label="Commentaire" htmlFor="kri-commentaire" hint="Obligatoire (20 caractères) pour une mesure Rouge ou hors plage.">
        <Textarea id="kri-commentaire" name="comment" rows={2} placeholder="Contexte de la mesure, justificatif…" />
      </Field>
      {horsPlage && (
        <label className="flex items-center gap-space-sm text-body-sm text-on-surface">
          <input type="checkbox" name="confirmOutOfRange" /> Je confirme cette valeur hors plage
        </label>
      )}
      <Erreur etat={etat} />
      <div className="flex justify-end">
        <Button type="submit" size="sm" variant="secondary" icon="save" disabled={enCours}>
          {enCours ? "Enregistrement…" : "Enregistrer la mesure"}
        </Button>
      </div>
    </form>
  );
}
