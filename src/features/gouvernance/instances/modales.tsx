"use client";

import { useState, type FormEvent } from "react";
import { Checkbox, Field, Input, Modal, Select, Textarea, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Administrateur, InstanceVue, TexteReference } from "@/types/gouvernance-instances";
import { formatPct } from "../anneau";
import { BOUTON_PRIMAIRE, BOUTON_SECONDAIRE, formatPart, QUALITES } from "./commun";
import { useT } from "@/i18n/client";

/* ------------------------------------------------------------------ */
/* Modifier la composition                                             */
/* ------------------------------------------------------------------ */

type PropsComposition = { instance: InstanceVue; administrateurs: Administrateur[]; ouverte: boolean; onFermer: () => void };

/** Projet de modification de la composition d'une instance, avec contrôles de conformité en direct. */
export function ModaleComposition({ instance, administrateurs, ouverte, onFermer }: PropsComposition) {
  const t = useT();
  return (
    <Modal
      open={ouverte}
      onClose={onFermer}
      title={t("Modifier la composition · {sigle}", { sigle: instance.sigle })}
      description={t("Le projet est soumis à délibération du Conseil d'Administration ; tout nouveau membre requiert l'agrément de la Commission bancaire.")}
      className="sm:max-w-2xl"
    >
      {ouverte && <FormulaireComposition key={instance.id} instance={instance} administrateurs={administrateurs} onFermer={onFermer} />}
    </Modal>
  );
}

function Controle({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <li className={cn("flex items-start gap-1.5 text-body-sm", ok ? "text-on-surface" : "text-danger")}>
      <span className={cn("material-symbols-outlined text-icon-sm", ok ? "text-secondary" : "text-danger")}>{ok ? "check_circle" : "error"}</span>
      <span>{children}</span>
    </li>
  );
}

function FormulaireComposition({ instance, administrateurs, onFermer }: Omit<PropsComposition, "ouverte">) {
  const t = useT();
  const toast = useToast();
  const [membres, setMembres] = useState<string[]>(instance.membres.map((m) => m.administrateurId));
  const [president, setPresident] = useState(instance.president.administrateurId);
  const [motif, setMotif] = useState("");
  const [soumis, setSoumis] = useState(false);

  const choisis = administrateurs.filter((a) => membres.includes(a.id));
  const independants = choisis.filter((a) => a.qualite === "independant").length;
  const part = choisis.length ? independants / choisis.length : 0;
  const presidentValide = membres.includes(president);
  const presidentIndependant = administrateurs.find((a) => a.id === president)?.qualite === "independant";
  const estComite = instance.id !== "ca";
  const executifs = choisis.filter((a) => a.qualite === "executif").length;
  const ajouts = choisis.filter((a) => !instance.membres.some((m) => m.administrateurId === a.id));
  const retraits = instance.membres.filter((m) => !membres.includes(m.administrateurId));
  const inchange = ajouts.length === 0 && retraits.length === 0 && president === instance.president.administrateurId;

  const erreurMembres = choisis.length < 3 ? "Une instance compte au moins trois membres." : null;
  const erreurPresident = !presidentValide ? "Le président doit être membre de l'instance." : null;
  const erreurMotif = !motif.trim() ? "Indiquez le motif de la modification." : null;

  const basculer = (id: string) => setMembres((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));

  const valider = (e: FormEvent) => {
    e.preventDefault();
    setSoumis(true);
    if (erreurMembres || erreurPresident || erreurMotif || inchange) return;
    const reserves = part < instance.exigenceIndependance.part || (estComite && (!presidentIndependant || executifs > 0)) || ajouts.some((a) => a.agrement !== "agree");
    toast({
      title: reserves ? "Projet soumis avec réserves de conformité" : "Projet de composition soumis au Conseil",
      tone: reserves ? "warning" : "success",
      description: t("{sigle} : {length} membres dont {independants} indépendants. Inscription à l'ordre du jour de la prochaine séance du CA.", {
        sigle: instance.sigle,
        length: choisis.length,
        independants,
      }),
    });
    onFermer();
  };

  return (
    <form onSubmit={valider} noValidate className="flex flex-col gap-space-md">
      <fieldset className="flex flex-col gap-1">
        <legend className="mb-1 text-label-sm text-on-surface-variant">
          {t("Membres")} <span className="text-error">*</span>
        </legend>
        <ul className="grid grid-cols-1 gap-space-xs sm:grid-cols-2">
          {administrateurs.map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-space-sm rounded-lg bg-surface-container-low px-space-sm py-1.5">
              <Checkbox id={`membre-${instance.id}-${a.id}`} label={a.nom} checked={membres.includes(a.id)} onChange={() => basculer(a.id)} />
              <span className={cn("shrink-0 rounded px-1.5 py-0.5 text-tiny font-semibold", QUALITES[a.qualite].classes)}>{t(QUALITES[a.qualite].libelle)}</span>
            </li>
          ))}
        </ul>
        {soumis && erreurMembres && <p className="text-label-sm text-danger">{erreurMembres}</p>}
      </fieldset>

      <Field label={t("Présidence")} required htmlFor={`president-${instance.id}`} error={soumis && erreurPresident}>
        <Select
          id={`president-${instance.id}`}
          value={president}
          onChange={(e) => setPresident(e.target.value)}
          options={administrateurs.map((a) => ({ value: a.id, label: `${a.civilite} ${a.nom}${membres.includes(a.id) ? "" : " (non membre)"}` }))}
        />
      </Field>

      <div className="flex flex-col gap-space-xs rounded-lg bg-surface-container-low p-space-md">
        <div className="flex items-center justify-between gap-space-sm">
          <span className="text-label-sm font-semibold text-primary">{t("Contrôles de conformité")}</span>
          <span className="tabular text-caption text-on-surface-variant">
            {t("{length} membres • {independants} indépendants ({formatPct} %)", { length: choisis.length, independants, formatPct: formatPct(part * 100) })}
          </span>
        </div>
        <ul className="flex flex-col gap-1">
          <Controle ok={part >= instance.exigenceIndependance.part}>
            {t("Part d'indépendants ≥ {formatPart} ({v2})", { formatPart: formatPart(instance.exigenceIndependance.part), v2: instance.exigenceIndependance.libelle.toLowerCase() })}
          </Controle>
          {estComite && <Controle ok={presidentIndependant}>{t("Présidence assurée par un administrateur indépendant")}</Controle>}
          {estComite && <Controle ok={executifs === 0}>{t("Aucun administrateur exécutif parmi les membres du comité")}</Controle>}
          {ajouts.some((a) => a.agrement !== "agree") && <Controle ok={false}>{t("Agrément de la Commission bancaire en cours pour un membre proposé")}</Controle>}
        </ul>
      </div>

      <Field label={t("Motif & délibération de référence")} required htmlFor={`motif-${instance.id}`} error={soumis && erreurMotif}>
        <Textarea
          id={`motif-${instance.id}`}
          value={motif}
          onChange={(e) => setMotif(e.target.value)}
          placeholder={t("Ex. Renforcement de l'expertise cybersécurité suite à l'évaluation 2024")}
          aria-invalid={soumis && Boolean(erreurMotif)}
        />
      </Field>

      {soumis && inchange && <p className="text-label-sm text-danger">{t("La composition proposée est identique à la composition en vigueur.")}</p>}

      <div className="flex items-center justify-end gap-space-sm border-t border-line pt-space-md">
        <button type="button" onClick={onFermer} className={BOUTON_SECONDAIRE}>
          {t("Annuler")}
        </button>
        <button type="submit" className={BOUTON_PRIMAIRE}>
          <span className="material-symbols-outlined text-icon-md">send</span>
          {t("Soumettre au Conseil")}
        </button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Nouvelle instance                                                   */
/* ------------------------------------------------------------------ */

type PropsCreation = {
  administrateurs: Administrateur[];
  chartes: TexteReference[];
  prochainConseil?: string;
  ouverte: boolean;
  onFermer: () => void;
};

const TYPES = ["Comité spécialisé du Conseil", "Comité ad hoc du Conseil", "Comité de direction (exécutif)"];
const PERIODICITES = ["Trimestrielle", "Semestrielle", "Mensuelle", "À la demande"];

/** Projet de création d'une instance, soumis à délibération du Conseil. */
export function ModaleNouvelleInstance({ administrateurs, chartes, prochainConseil, ouverte, onFermer }: PropsCreation) {
  const t = useT();
  return (
    <Modal
      open={ouverte}
      onClose={onFermer}
      title={t("Nouvelle instance")}
      description={t("La création d'un comité relève du Conseil d'Administration et donne lieu à une charte de fonctionnement.")}
      className="sm:max-w-2xl"
    >
      {ouverte && <FormulaireCreation administrateurs={administrateurs} chartes={chartes} prochainConseil={prochainConseil} onFermer={onFermer} />}
    </Modal>
  );
}

function FormulaireCreation({ administrateurs, chartes, prochainConseil, onFermer }: Omit<PropsCreation, "ouverte">) {
  const t = useT();
  const toast = useToast();
  const [nom, setNom] = useState("");
  const [type, setType] = useState(TYPES[0]);
  const [president, setPresident] = useState(administrateurs.find((a) => a.qualite === "independant")?.id ?? "");
  const [periodicite, setPeriodicite] = useState(PERIODICITES[0]);
  const [charte, setCharte] = useState(chartes[0]?.code ?? "");
  const [attributions, setAttributions] = useState("");
  const [soumis, setSoumis] = useState(false);

  const erreurNom = !nom.trim() ? "La dénomination est obligatoire." : null;
  const erreurAttributions = !attributions.trim() ? "Décrivez les attributions de l'instance." : null;

  const valider = (e: FormEvent) => {
    e.preventDefault();
    setSoumis(true);
    if (erreurNom || erreurAttributions) return;
    toast({
      title: t("Projet de création d'instance enregistré"),
      description: t("« {v1} » sera soumis à délibération du Conseil{v2}.", { v1: nom.trim(), v2: prochainConseil ? ` du ${prochainConseil}` : "" }),
    });
    onFermer();
  };

  return (
    <form onSubmit={valider} noValidate className="flex flex-col gap-space-md">
      <Field label={t("Dénomination")} required htmlFor="instance-nom" error={soumis && erreurNom}>
        <Input id="instance-nom" value={nom} onChange={(e) => setNom(e.target.value)} placeholder={t("Ex. Comité Stratégique & RSE")} invalid={soumis && Boolean(erreurNom)} autoFocus />
      </Field>
      <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
        <Field label={t("Nature")} htmlFor="instance-type">
          <Select id="instance-type" value={type} onChange={(e) => setType(e.target.value)} options={TYPES} />
        </Field>
        <Field label={t("Périodicité")} htmlFor="instance-periodicite">
          <Select id="instance-periodicite" value={periodicite} onChange={(e) => setPeriodicite(e.target.value)} options={PERIODICITES} />
        </Field>
        <Field label={t("Présidence pressentie")} htmlFor="instance-president" hint={t("Un administrateur indépendant est recommandé.")}>
          <Select
            id="instance-president"
            value={president}
            onChange={(e) => setPresident(e.target.value)}
            options={administrateurs.map((a) => ({ value: a.id, label: `${a.civilite} ${a.nom} · ${QUALITES[a.qualite].libelle}` }))}
          />
        </Field>
        <Field label={t("Charte de référence")} htmlFor="instance-charte">
          <Select id="instance-charte" value={charte} onChange={(e) => setCharte(e.target.value)} options={chartes.map((c) => ({ value: c.code, label: `${c.code} · ${c.titre}` }))} />
        </Field>
      </div>
      <Field label={t("Attributions")} required htmlFor="instance-attributions" error={soumis && erreurAttributions}>
        <Textarea
          id="instance-attributions"
          value={attributions}
          onChange={(e) => setAttributions(e.target.value)}
          placeholder={t("Missions confiées par le Conseil, périmètre et pouvoirs consultatifs…")}
          aria-invalid={soumis && Boolean(erreurAttributions)}
        />
      </Field>
      <div className="flex items-center justify-end gap-space-sm border-t border-line pt-space-md">
        <button type="button" onClick={onFermer} className={BOUTON_SECONDAIRE}>
          {t("Annuler")}
        </button>
        <button type="submit" className={BOUTON_PRIMAIRE}>
          <span className="material-symbols-outlined text-icon-md">add</span>
          {t("Enregistrer le projet")}
        </button>
      </div>
    </form>
  );
}
