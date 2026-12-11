"use client";

import { useState, type FormEvent } from "react";
import { Button, Checkbox, Field, Input, Modal, Select, Textarea } from "@/components/ui";
import type { FilialeId } from "@/types/commun";
import type { Delegation, NatureDelegationId } from "@/types/gouvernance-delegations";
import { useDelegations } from "./contexte";
import { acteurParId, ajouterJours, dateFr, joursEntre, xof } from "./outils";
import { useT } from "@/i18n/client";

type Erreurs = Partial<Record<"delegant" | "delegataire" | "intitule" | "plafond" | "debut" | "fin" | "base" | "perimetre", string>>;

const DUREE_MAX = 366;

/** Prochaine référence DEL-<année>-NN du registre. */
function prochaineReference(delegations: Delegation[], annee: string) {
  const max = delegations.map((d) => d.id.match(new RegExp(`^DEL-${annee}-(\\d+)$`))).reduce((m, r) => (r ? Math.max(m, Number(r[1])) : m), 0);
  return `DEL-${annee}-${String(max + 1).padStart(2, "0")}`;
}

function FormulaireNouvelle() {
  const t = useT();
  const { registre, delegations, ouvrir, ajouter } = useDelegations();
  const ref = registre.dateReference;
  const [delegant, setDelegant] = useState("dg");
  const [delegataire, setDelegataire] = useState("");
  const [nature, setNature] = useState<NatureDelegationId>("engagement-credit");
  const [entite, setEntite] = useState<FilialeId>("senegal");
  const [intitule, setIntitule] = useState("");
  const [plafond, setPlafond] = useState("");
  const [debut, setDebut] = useState(ajouterJours(ref, 1));
  const [fin, setFin] = useState(ajouterJours(ref, 90));
  const [base, setBase] = useState("");
  const [perimetre, setPerimetre] = useState("");
  const [subdelegation, setSubdelegation] = useState(false);
  const [erreurs, setErreurs] = useState<Erreurs>({});

  const natureCourante = registre.natures.find((n) => n.id === nature);
  const delegants = registre.acteurs.filter((a) => a.niveau <= 2);
  const delegataires = registre.acteurs.filter((a) => a.niveau >= 1 && a.id !== delegant);
  // Délégation reçue par le délégant pour la même nature : la nouvelle délégation en serait une subdélégation.
  const mere = delegations.find((d) => d.delegataireId === delegant && d.nature === nature && (d.statut === "active" || d.statut === "planifiee"));

  function valider(): Erreurs {
    const e: Erreurs = {};
    if (!delegataire) e.delegataire = "Choisissez le délégataire.";
    else if (delegataire === delegant) e.delegataire = "Le délégataire doit être distinct du délégant.";
    else {
      const a = acteurParId(registre, delegataire);
      const b = acteurParId(registre, delegant);
      if (a && b && a.niveau <= b.niveau) e.delegataire = "Le délégataire doit relever d'un niveau inférieur au délégant.";
    }
    if (intitule.trim().length < 8) e.intitule = "Intitulé requis (8 caractères minimum).";
    if (natureCourante?.financiere) {
      const montant = Number(plafond.replace(/\s/g, ""));
      if (!plafond.trim() || !Number.isFinite(montant) || montant <= 0) e.plafond = "Plafond en XOF requis pour une délégation financière.";
      else if (mere && mere.plafond !== null && montant > mere.plafond) e.plafond = `Plafond supérieur à celui de ${mere.id} (${xof(mere.plafond)}).`;
    }
    if (mere && !mere.subdelegation.autorisee) e.delegant = `${mere.id} n'autorise pas la subdélégation pour cette nature.`;
    if (!debut) e.debut = "Date de début requise.";
    if (!fin) e.fin = "Date de fin requise.";
    if (debut && fin) {
      const duree = joursEntre(debut, fin);
      if (duree <= 0) e.fin = "La fin doit être postérieure au début.";
      else if (duree > DUREE_MAX) e.fin = "Durée limitée à 12 mois (revue annuelle du Conseil).";
      else if (joursEntre(ref, fin) < 0) e.fin = `La fin ne peut précéder la date de situation (${dateFr(ref)}).`;
      else if (mere && joursEntre(mere.fin, fin) > 0) e.fin = `Échéance postérieure à celle de ${mere.id} (${dateFr(mere.fin)}).`;
    }
    if (base.trim().length < 5) e.base = "Indiquez la base juridique (décision du CA, statuts, charte…).";
    if (!perimetre.trim()) e.perimetre = "Décrivez au moins une opération couverte.";
    return e;
  }

  function soumettre(ev: FormEvent) {
    ev.preventDefault();
    const e = valider();
    setErreurs(e);
    if (Object.keys(e).length > 0) return;
    const id = prochaineReference(delegations, ref.slice(0, 4));
    ajouter({
      id,
      delegantId: delegant,
      delegataireId: delegataire,
      nature,
      intitule: intitule.trim(),
      perimetre: perimetre
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
      plafond: natureCourante?.financiere ? Number(plafond.replace(/\s/g, "")) : null,
      entite,
      bases: [...(mere ? [{ libelle: t("Subdélégation de {id}", { id: mere.id }), reference: mere.id }] : []), { libelle: base.trim(), reference: `BASE-${id}` }],
      debut,
      fin,
      subdelegation: { autorisee: subdelegation, conditions: subdelegation ? "Subdélégation écrite, dans la limite du plafond délégué" : "Subdélégation interdite" },
      statut: joursEntre(ref, debut) > 0 ? "planifiee" : "active",
      parentId: mere?.id,
      conditions: ["Compte rendu d'exercice au délégant", "Acte à signer en QES eIDAS avant toute utilisation"],
      historique: [{ date: dateFr(ref), libelle: t("Délégation saisie au registre · acte généré pour signature"), auteur: "A. Okonkwo (RCCI)", icone: "post_add" }],
    });
  }

  return (
    <form id="form-nouvelle-delegation" onSubmit={soumettre} noValidate className="flex flex-col gap-space-md">
      <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
        <Field label={t("Délégant")} htmlFor="del-delegant" required error={erreurs.delegant}>
          <Select id="del-delegant" value={delegant} onChange={(e) => setDelegant(e.target.value)} options={delegants.map((a) => ({ value: a.id, label: a.nom }))} />
        </Field>
        <Field label={t("Délégataire")} htmlFor="del-delegataire" required error={erreurs.delegataire}>
          <Select
            id="del-delegataire"
            value={delegataire}
            onChange={(e) => setDelegataire(e.target.value)}
            aria-invalid={Boolean(erreurs.delegataire) || undefined}
            options={[{ value: "", label: t("Sélectionner…") }, ...delegataires.map((a) => ({ value: a.id, label: a.nom }))]}
          />
        </Field>
        <Field label={t("Nature")} htmlFor="del-nature" required>
          <Select id="del-nature" value={nature} onChange={(e) => setNature(e.target.value as NatureDelegationId)} options={registre.natures.map((n) => ({ value: n.id, label: n.libelle }))} />
        </Field>
        <Field label={t("Entité")} htmlFor="del-entite" required>
          <Select id="del-entite" value={entite} onChange={(e) => setEntite(e.target.value as FilialeId)} options={registre.entites.map((x) => ({ value: x.id, label: x.libelle }))} />
        </Field>
      </div>
      <Field label={t("Intitulé")} htmlFor="del-intitule" required error={t(erreurs.intitule)}>
        <Input
          id="del-intitule"
          value={intitule}
          onChange={(e) => setIntitule(e.target.value)}
          invalid={Boolean(erreurs.intitule)}
          placeholder={t("Ex. Engagement de crédit · Filiale Côte d'Ivoire")}
        />
      </Field>
      <div className="grid grid-cols-1 gap-space-md sm:grid-cols-3">
        <Field
          label={t("Plafond (XOF)")}
          htmlFor="del-plafond"
          required={natureCourante?.financiere}
          error={erreurs.plafond}
          hint={natureCourante?.financiere ? (mere?.plafond ? t("Max. {v1}", { v1: xof(mere.plafond) }) : undefined) : t("Sans objet (validation)")}
        >
          <Input
            id="del-plafond"
            inputMode="numeric"
            className="tabular w-full"
            value={natureCourante?.financiere ? plafond : ""}
            disabled={!natureCourante?.financiere}
            onChange={(e) => setPlafond(e.target.value)}
            invalid={Boolean(erreurs.plafond)}
            placeholder="500000000"
          />
        </Field>
        <Field label={t("Début")} htmlFor="del-debut" required error={erreurs.debut}>
          <Input id="del-debut" type="date" className="tabular w-full" value={debut} onChange={(e) => setDebut(e.target.value)} invalid={Boolean(erreurs.debut)} />
        </Field>
        <Field label={t("Fin")} htmlFor="del-fin" required error={erreurs.fin}>
          <Input id="del-fin" type="date" className="tabular w-full" value={fin} onChange={(e) => setFin(e.target.value)} invalid={Boolean(erreurs.fin)} />
        </Field>
      </div>
      <Field label={t("Base juridique")} htmlFor="del-base" required error={erreurs.base}>
        <Input id="del-base" value={base} onChange={(e) => setBase(e.target.value)} invalid={Boolean(erreurs.base)} placeholder={t("Ex. Décision du CA D-2025-02, Statuts art. 21")} />
      </Field>
      <Field label={t("Périmètre précis (une opération par ligne)")} htmlFor="del-perimetre" required error={erreurs.perimetre}>
        <Textarea id="del-perimetre" rows={3} value={perimetre} onChange={(e) => setPerimetre(e.target.value)} aria-invalid={Boolean(erreurs.perimetre) || undefined} />
      </Field>
      <Checkbox
        id="del-sub"
        checked={subdelegation}
        onChange={(e) => setSubdelegation(e.target.checked)}
        label={t("Subdélégation autorisée")}
        description={t("Le délégataire pourra subdéléguer par écrit, dans la limite du plafond.")}
      />
      {mere && (
        <p className="flex items-start gap-space-xs rounded-lg bg-info-tint p-space-sm text-caption text-info">
          <span className="material-symbols-outlined text-icon-sm">account_tree</span>
          <span>
            {t("Subdélégation de")} <strong className="tabular">{mere.id}</strong>  {t(": plafond et échéance limités par l'acte mère.")}
          </span>
        </p>
      )}
      <div className="flex justify-end gap-space-sm border-t border-line pt-space-md">
        <Button type="button" variant="secondary" onClick={() => ouvrir(null)}>
          {t("Annuler")}
        </Button>
        <Button type="submit" icon="post_add">
          {t("Enregistrer la délégation")}
        </Button>
      </div>
    </form>
  );
}

function FormulaireRevocation({ d }: { d: Delegation }) {
  const t = useT();
  const { ouvrir, revoquer } = useDelegations();
  const [motif, setMotif] = useState("");
  const [erreur, setErreur] = useState("");
  return (
    <form
      noValidate
      className="flex flex-col gap-space-md"
      onSubmit={(e) => {
        e.preventDefault();
        if (motif.trim().length < 10) return setErreur("Motif requis (10 caractères minimum) : il figurera au registre.");
        revoquer(d.id, motif.trim());
      }}
    >
      <p className="text-body-sm text-on-surface-variant">
        {t("La révocation prend effet immédiatement. Le délégataire, les contreparties bancaires et, le cas échéant, le régulateur seront notifiés.")}
      </p>
      <Field label={t("Motif de la révocation")} htmlFor="rev-motif" required error={erreur}>
        <Textarea id="rev-motif" rows={3} value={motif} onChange={(e) => setMotif(e.target.value)} aria-invalid={Boolean(erreur) || undefined} />
      </Field>
      <div className="flex justify-end gap-space-sm border-t border-line pt-space-md">
        <Button type="button" variant="secondary" onClick={() => ouvrir(null)}>
          {t("Annuler")}
        </Button>
        <Button type="submit" variant="danger" icon="block">
          {t("Révoquer {id}", { id: d.id })}
        </Button>
      </div>
    </form>
  );
}

function FormulaireProlongation({ d }: { d: Delegation }) {
  const t = useT();
  const { delegations, ouvrir, prolonger } = useDelegations();
  const [fin, setFin] = useState(ajouterJours(d.fin, 90));
  const [erreur, setErreur] = useState("");
  const mere = d.parentId ? delegations.find((x) => x.id === d.parentId) : undefined;
  return (
    <form
      noValidate
      className="flex flex-col gap-space-md"
      onSubmit={(e) => {
        e.preventDefault();
        if (!fin) return setErreur("Nouvelle échéance requise.");
        if (joursEntre(d.fin, fin) <= 0) return setErreur(`L'échéance doit être postérieure au ${dateFr(d.fin)}.`);
        if (joursEntre(d.debut, fin) > DUREE_MAX) return setErreur("Durée totale limitée à 12 mois : une nouvelle délégation doit être votée.");
        if (mere && joursEntre(mere.fin, fin) > 0) return setErreur(`Ne peut excéder l'échéance de ${mere.id} (${dateFr(mere.fin)}).`);
        prolonger(d.id, fin);
      }}
    >
      <p className="text-body-sm text-on-surface-variant">
        {t("Échéance actuelle :")} <strong className="tabular text-on-surface">{dateFr(d.fin)}</strong>
        {t(". Un avenant sera généré et envoyé en signature électronique qualifiée.")}
      </p>
      <Field label={t("Nouvelle échéance")} htmlFor="pro-fin" required error={erreur} hint={mere ? t("Limite : échéance de {id} ({v2})", { id: mere.id, v2: dateFr(mere.fin) }) : undefined}>
        <Input id="pro-fin" type="date" className="tabular w-full" value={fin} onChange={(e) => setFin(e.target.value)} invalid={Boolean(erreur)} />
      </Field>
      <div className="flex justify-end gap-space-sm border-t border-line pt-space-md">
        <Button type="button" variant="secondary" onClick={() => ouvrir(null)}>
          {t("Annuler")}
        </Button>
        <Button type="submit" icon="update">
          {t("Prolonger")}
        </Button>
      </div>
    </form>
  );
}

/** Modales du registre : nouvelle délégation, révocation, prolongation. */
export function ModalesDelegations() {
  const t = useT();
  const { delegations, modale, ouvrir } = useDelegations();
  const fermer = () => ouvrir(null);
  const cible = modale && modale.type !== "nouvelle" ? delegations.find((d) => d.id === modale.id) : undefined;
  return (
    <>
      <Modal
        open={modale?.type === "nouvelle"}
        onClose={fermer}
        title={t("Nouvelle délégation de pouvoirs")}
        description={t("Saisie au registre ; l'acte sera généré pour signature électronique qualifiée (eIDAS).")}
        className="max-w-2xl"
      >
        <FormulaireNouvelle />
      </Modal>
      <Modal open={modale?.type === "revoquer" && Boolean(cible)} onClose={fermer} title={t("Révoquer la délégation {v1}", { v1: cible?.id ?? "" })} description={t(cible?.intitule)}>
        {cible && <FormulaireRevocation key={cible.id} d={cible} />}
      </Modal>
      <Modal open={modale?.type === "prolonger" && Boolean(cible)} onClose={fermer} title={t("Prolonger la délégation {v1}", { v1: cible?.id ?? "" })} description={t(cible?.intitule)}>
        {cible && <FormulaireProlongation key={cible.id} d={cible} />}
      </Modal>
    </>
  );
}
