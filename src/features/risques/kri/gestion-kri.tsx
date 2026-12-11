"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Field, Input, Select, Textarea } from "@/components/ui";
import type { KriDetaille } from "@/types/risques-kri";
import { Motif, Operation } from "../operation";
import { approuverSeuilsKri, archiverKri, corrigerMesure, modifierKri, proposerSeuils, refuserSeuilsKri, saisirMesure, supprimerKri } from "./actions-kri";
import { useT } from "@/i18n/client";

/*
 * Opérations d’un KRI de l’API, chacune dans la fenêtre partagée de l’application.
 * Le bouton qui l’ouvre est fourni par la page (`declencheur`).
 */

type Declencheur = (ouvrir: () => void) => ReactNode;

/** Saisie de la mesure d’une période (`POST /kris/{id}/measures`). */
export function SaisirMesureKri({ kri, declencheur }: { kri: KriDetaille; declencheur: Declencheur }) {
  const t = useT();
  const a = kri.api!;
  const plage = a.plage;
  return (
    <Operation
      titre={t("Saisir une mesure")}
      description={`${kri.code} · ${kri.libelle}`}
      action={saisirMesure}
      caches={{ kriId: a.id }}
      envoi={t("Enregistrer la mesure")}
      iconeEnvoi="check"
      iconeFenetre="edit_note"
      toast={t("Mesure enregistrée pour {code}", { code: kri.code })}
      declencheur={declencheur}
    >
      <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
        <Field label={t("Fin de la période mesurée")} required htmlFor="sm-periode" hint={t("Fréquence {v1} : dernier jour de la période.", { v1: kri.frequence.toLowerCase() })}>
          <Input id="sm-periode" name="period" type="date" required defaultValue={a.prochainePeriode ?? undefined} className="w-full" />
        </Field>
        <Field
          label={t("Valeur{v1}", { v1: kri.unite ? ` (${kri.unite})` : "" })}
          required
          htmlFor="sm-valeur"
          hint={plage ? t("Plage attendue : {v1} à {v2}.", { v1: plage.min ?? "–", v2: plage.max ?? "–" }) : undefined}
        >
          <Input id="sm-valeur" name="value" inputMode="decimal" required className="w-full tabular" />
        </Field>
      </div>
      <Field label={t("Commentaire")} htmlFor="sm-commentaire" hint={t("Obligatoire (20 caractères) pour une mesure Rouge ou hors plage.")}>
        <Textarea id="sm-commentaire" name="comment" rows={3} placeholder={t("Contexte de la mesure, justificatif…")} />
      </Field>
      {plage && (
        <label className="flex items-center gap-space-sm text-body-sm text-on-surface">
          <input type="checkbox" name="confirmOutOfRange" /> {t("Je confirme une valeur hors plage")}
        </label>
      )}
    </Operation>
  );
}

/** Modification du libellé, de la formule, de la source et du responsable ; les seuils se changent à part. */
export function ModifierKri({ kri, responsables, declencheur }: { kri: KriDetaille; responsables: { value: string; label: string }[]; declencheur: Declencheur }) {
  const t = useT();
  const v = kri.api!.valeurs;
  return (
    <Operation
      titre={t("Modifier {code}", { code: kri.code })}
      description={t("Les seuils se changent à part (nouvelle version approuvée).")}
      action={modifierKri}
      caches={{ kriId: kri.api!.id, "avant-name": v.name, "avant-formula": v.formula, "avant-source": v.source, "avant-ownerId": v.ownerId }}
      envoi={t("Enregistrer")}
      iconeEnvoi="save"
      toast={t("Indicateur modifié")}
      declencheur={declencheur}
    >
      <Field label={t("Libellé")} required htmlFor="mk-nom" hint={t("3 à 120 caractères.")}>
        <Input id="mk-nom" name="name" defaultValue={v.name} required minLength={3} maxLength={120} className="w-full" />
      </Field>
      <Field label={t("Formule")} htmlFor="mk-formule" hint={t("Documentation du calcul (10 caractères au moins), jamais évaluée.")}>
        <Textarea id="mk-formule" name="formula" defaultValue={v.formula} rows={3} />
      </Field>
      <Field label={t("Source")} htmlFor="mk-source">
        <Input id="mk-source" name="source" defaultValue={v.source} className="w-full" />
      </Field>
      {responsables.length > 0 && (
        <Field label={t("Responsable de la mesure")} htmlFor="mk-responsable">
          <Select id="mk-responsable" name="ownerId" defaultValue={v.ownerId} options={responsables} className="w-full" />
        </Field>
      )}
    </Operation>
  );
}

/** Nouvelle version des seuils, appliquée après approbation par une autre personne. */
export function ProposerSeuilsKri({ kri, declencheur }: { kri: KriDetaille; declencheur: Declencheur }) {
  const t = useT();
  return (
    <Operation
      titre={t("Proposer de nouveaux seuils")}
      description={t("Seuils en vigueur : Orange {seuilVigilance}, Rouge {seuilAlerte} (sens : {v3}). La nouvelle version s’applique après approbation par une autre personne.", {
        seuilVigilance: kri.seuilVigilance,
        seuilAlerte: kri.seuilAlerte,
        v3: kri.sens === "hausse" ? "plus haut = pire" : "plus bas = pire",
      })}
      action={proposerSeuils}
      caches={{ kriId: kri.api!.id }}
      envoi={t("Proposer")}
      iconeEnvoi="tune"
      toast={t("Seuils proposés")}
      declencheur={declencheur}
    >
      <div className="grid grid-cols-2 gap-space-md">
        <Field label={t("Seuil Orange")} required htmlFor="ps-orange">
          <Input id="ps-orange" name="orange" inputMode="decimal" required defaultValue={String(kri.seuilVigilance)} className="w-full" />
        </Field>
        <Field label={t("Seuil Rouge")} required htmlFor="ps-rouge">
          <Input id="ps-rouge" name="red" inputMode="decimal" required defaultValue={String(kri.seuilAlerte)} className="w-full" />
        </Field>
      </div>
      <Field label={t("Date d’effet")} htmlFor="ps-effet" hint={t("Aujourd’hui ou plus tard ; vide = dès l’approbation.")}>
        <Input id="ps-effet" name="effectiveFrom" type="date" className="w-full" />
      </Field>
      <Motif id="ps-motif" />
    </Operation>
  );
}

/** Approbation de la version de seuils en attente, par une autre personne que son auteur. */
export function ApprouverSeuilsKri({ kri, declencheur }: { kri: KriDetaille; declencheur: Declencheur }) {
  const t = useT();
  return (
    <Operation
      titre={t("Approuver les seuils")}
      description={t("Orange {seuilVigilance}, Rouge {seuilAlerte}. Une fois approuvés, l’indicateur devient actif et peut être mesuré.", {
        seuilVigilance: kri.seuilVigilance,
        seuilAlerte: kri.seuilAlerte,
      })}
      action={approuverSeuilsKri}
      caches={{ kriId: kri.api!.id }}
      envoi={t("Approuver")}
      iconeEnvoi="verified"
      toast={t("Seuils approuvés")}
      declencheur={declencheur}
    />
  );
}

/** Refus de la version de seuils en attente, avec son motif. */
export function RefuserSeuilsKri({ kri, declencheur }: { kri: KriDetaille; declencheur: Declencheur }) {
  const t = useT();
  return (
    <Operation
      titre={t("Refuser les seuils")}
      description={t("Le refus est inscrit au journal ; l’auteur pourra proposer une nouvelle version.")}
      action={refuserSeuilsKri}
      caches={{ kriId: kri.api!.id }}
      envoi={t("Refuser")}
      iconeEnvoi="block"
      toast={t("Seuils refusés")}
      declencheur={declencheur}
    >
      <Field label={t("Motif du refus")} required htmlFor="rs-motif" hint={t("10 à 500 caractères.")}>
        <Textarea id="rs-motif" name="motif" rows={3} required minLength={10} maxLength={500} />
      </Field>
    </Operation>
  );
}

/** Correction d’une mesure : nouvelle version, la valeur d’origine reste tracée. */
export function CorrigerMesureKri({ kri, mesure, declencheur }: { kri: KriDetaille; mesure: NonNullable<KriDetaille["api"]>["mesures"][number]; declencheur: Declencheur }) {
  const t = useT();
  return (
    <Operation
      titre={t("Corriger la mesure du {periode}", { periode: new Date(mesure.periode).toLocaleDateString("fr-FR") })}
      description={t("La correction crée une nouvelle version de la mesure ; la valeur d’origine reste tracée.")}
      action={corrigerMesure}
      caches={{ kriId: kri.api!.id, measureId: mesure.id, period: mesure.periode.slice(0, 10) }}
      envoi={t("Corriger")}
      iconeEnvoi="edit_note"
      toast={t("Mesure corrigée")}
      declencheur={declencheur}
    >
      <Field label={t("Valeur corrigée{v1}", { v1: kri.unite ? ` (${kri.unite})` : "" })} required htmlFor={`cm-valeur-${mesure.id}`}>
        <Input id={`cm-valeur-${mesure.id}`} name="value" inputMode="decimal" required defaultValue={String(mesure.valeur ?? "")} className="w-full tabular" />
      </Field>
      <Field label={t("Commentaire")} htmlFor={`cm-commentaire-${mesure.id}`} hint={t("Obligatoire (20 caractères) si la valeur corrigée est Rouge ou hors plage.")}>
        <Textarea id={`cm-commentaire-${mesure.id}`} name="comment" rows={2} />
      </Field>
      <label className="flex items-center gap-space-sm text-body-sm text-on-surface">
        <input type="checkbox" name="confirmOutOfRange" /> {t("Je confirme une valeur hors plage")}
      </label>
      <Motif id={`cm-motif-${mesure.id}`} label={t("Motif de la correction")} />
    </Operation>
  );
}

/** Archivage : l’indicateur n’est plus mesuré, ses mesures restent consultables. */
export function ArchiverKri({ kri, declencheur }: { kri: KriDetaille; declencheur: Declencheur }) {
  const t = useT();
  const router = useRouter();
  return (
    <Operation
      titre={t("Archiver {code}", { code: kri.code })}
      description={t("L’indicateur n’est plus mesuré ; ses mesures et ses seuils restent consultables.")}
      action={archiverKri}
      caches={{ kriId: kri.api!.id }}
      envoi={t("Archiver")}
      iconeEnvoi="archive"
      toast={t("Indicateur archivé")}
      apres={() => router.push("/risques/kri")}
      declencheur={declencheur}
    >
      <Motif id="ak-motif" />
    </Operation>
  );
}

/** Suppression définitive, possible tant que l’indicateur est Brouillon et sans mesure. */
export function SupprimerKri({ kri, declencheur }: { kri: KriDetaille; declencheur: Declencheur }) {
  const t = useT();
  const router = useRouter();
  return (
    <Operation
      titre={t("Supprimer {code}", { code: kri.code })}
      description={t("Possible tant que l’indicateur est Brouillon et n’a aucune mesure. Cette suppression est définitive.")}
      action={supprimerKri}
      caches={{ kriId: kri.api!.id }}
      envoi={t("Supprimer")}
      iconeEnvoi="delete"
      toast={t("Indicateur supprimé")}
      apres={() => router.push("/risques/kri")}
      declencheur={declencheur}
    />
  );
}
