"use client";

import { useState, type FormEvent } from "react";
import { useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { BrouillonDeclaration, Devise, PieceJointe, SensOperation } from "@/types/anti-corruption";
import { formatMontant, formatNombre, lireMontant } from "./format";
import { useT } from "@/i18n/client";

const OPTION_ACTIVE = "flex items-center justify-between px-space-lg py-2.5 rounded-md cursor-pointer transition-all bg-primary-container text-on-primary shadow-xs";
const OPTION_INACTIVE =
  "flex items-center justify-between px-space-lg py-2.5 rounded-md cursor-pointer transition-all bg-transparent text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high";

const SENS: { valeur: SensOperation; icone: string; libelle: string }[] = [
  { valeur: "recu", icone: "move_to_inbox", libelle: "Cadeau ou invitation REÇU" },
  { valeur: "donne", icone: "outbox", libelle: "Cadeau ou invitation DONNÉ (Au nom de la banque)" },
];

const DEVISES: { valeur: Devise; libelle: string }[] = [
  { valeur: "XOF", libelle: "FCFA (XOF)" },
  { valeur: "EUR", libelle: "EUR (€)" },
  { valeur: "USD", libelle: "USD ($)" },
];

const CHAMP = "w-full h-10 pl-9 pr-3 rounded-lg bg-surface-container-lowest text-on-surface font-body-md text-body-md focus:outline-hidden focus:ring-2 focus:ring-primary-container";
const LIBELLE = "font-label-sm text-label-sm font-semibold text-on-surface";
const ICONE_CHAMP = "material-symbols-outlined absolute left-3 top-2.5 text-outline text-icon-md";

function Obligatoire() {
  return <span className="text-error"> *</span>;
}

function tailleFichier(octets: number) {
  const mo = octets / (1024 * 1024);
  return mo >= 1 ? `${mo.toFixed(1)} Mo` : `${Math.max(1, Math.round(octets / 1024))} Ko`;
}

type Props = { brouillon: BrouillonDeclaration; seuils: Record<Devise, number> };

/** Formulaire de déclaration d'un cadeau ou d'une invitation (reçu ou donné). */
export function FormulaireDeclaration({ brouillon, seuils }: Props) {
  const t = useT();
  const toast = useToast();
  const [sens, setSens] = useState<SensOperation>(brouillon.sens);
  const [interlocuteur, setInterlocuteur] = useState(brouillon.interlocuteur);
  const [organisation, setOrganisation] = useState(brouillon.organisation);
  const [valeurSaisie, setValeurSaisie] = useState(formatNombre(brouillon.valeur));
  const [devise, setDevise] = useState<Devise>(brouillon.devise);
  const [dateEvenement, setDateEvenement] = useState(brouillon.dateEvenement);
  const [contexte, setContexte] = useState(brouillon.contexte);
  const [pieces, setPieces] = useState<PieceJointe[]>(brouillon.piecesJointes);
  const [certifie, setCertifie] = useState(brouillon.certifie);

  const valeur = lireMontant(valeurSaisie);
  const seuil = seuils[devise];
  const seuilDepasse = valeur > seuil;
  const equivalent = devise === "EUR" ? formatMontant(seuils.XOF, "XOF") : formatMontant(seuils.EUR, "EUR");

  function transmettre(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!interlocuteur.trim() || !organisation.trim() || valeur <= 0 || !dateEvenement.trim() || !contexte.trim()) {
      toast({ title: t("Déclaration incomplète"), description: t("Renseignez tous les champs obligatoires (*) avant transmission."), tone: "warning" });
      return;
    }
    if (!certifie) {
      toast({ title: t("Certification requise"), description: t("Cochez la certification sur l'honneur pour transmettre la déclaration."), tone: "warning" });
      return;
    }
    toast({
      title: t("Déclaration {id} transmise au Déontologue", { id: brouillon.id }),
      description: seuilDepasse ? `Valeur ${formatMontant(valeur, devise)} : circuit de visa de niveau 2 déclenché.` : "Consignée au registre déontologique avec horodatage cryptographique.",
    });
  }

  function ajouterFichiers(fichiers: FileList | null) {
    if (!fichiers?.length) return;
    const nouveaux = Array.from(fichiers).map((f) => ({ nom: f.name, description: t("{v1} • Analyse antivirus en cours", { v1: tailleFichier(f.size) }) }));
    setPieces((l) => [...l, ...nouveaux]);
    toast({ title: nouveaux.length > 1 ? `${nouveaux.length} justificatifs ajoutés` : "Justificatif ajouté", description: nouveaux.map((n) => n.nom).join(", "), tone: "info" });
  }

  return (
    <form onSubmit={transmettre} noValidate className="xl:col-span-8 bg-surface-container-lowest p-space-xl rounded-xl shadow-xs flex flex-col gap-space-xl">
      <div className="flex flex-col gap-space-xs pb-space-md bg-surface-container-low/40 -mx-space-xl -mt-space-xl p-space-xl rounded-t-xl">
        <div className="flex items-center gap-space-sm">
          <div className="w-9 h-9 rounded-lg bg-primary-container text-on-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-icon-lg">featured_seasonal_and_gifts</span>
          </div>
          <div>
            <h2 className="font-headline-md text-headline-md text-primary">{t("Formulaire de Déclaration d'un Cadeau ou d'une Invitation")}</h2>
            <p className="font-caption text-caption text-on-surface-variant">{t("Remplissage dématérialisé horodaté et opposable · Référence BCEAO / Dispositif LCB-FT & Éthique.")}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span id="libelle-sens" className={LIBELLE}>
          {t("Sens de l'opération déontologique")}
          <Obligatoire />
        </span>
        <div aria-labelledby="libelle-sens" className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm p-1.5 bg-surface-container-low rounded-lg" role="radiogroup">
          {SENS.map((option) => (
            <label key={option.valeur} className={sens === option.valeur ? OPTION_ACTIVE : OPTION_INACTIVE}>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-icon-md">{option.icone}</span>
                <span className="font-label-md text-label-md font-medium">{t(option.libelle)}</span>
              </div>
              <input checked={sens === option.valeur} onChange={() => setSens(option.valeur)} className="accent-secondary-fixed w-4 h-4" name="operation_type" type="radio" value={option.valeur} />
            </label>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-space-lg">
        <div className="flex flex-col gap-1.5">
          <label className={cn(LIBELLE, "flex items-center justify-between")} htmlFor="person_in_charge">
            <span>
              {t("Bénéficiaire ou Offrant")}
              <Obligatoire />
            </span>
            <span className="font-caption text-caption text-on-surface-variant">{t("Interlocuteur direct")}</span>
          </label>
          <div className="relative">
            <span className={ICONE_CHAMP}>badge</span>
            <input className={CHAMP} id="person_in_charge" type="text" value={interlocuteur} onChange={(e) => setInterlocuteur(e.target.value)} />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className={cn(LIBELLE, "flex items-center justify-between")} htmlFor="tierce_org">
            <span>
              {t("Organisation / Entreprise tierce")}
              <Obligatoire />
            </span>
            <span className="font-caption text-caption text-secondary font-semibold">{t("Tiers audité")}</span>
          </label>
          <div className="relative">
            <span className={ICONE_CHAMP}>business</span>
            <input className={CHAMP} id="tierce_org" type="text" value={organisation} onChange={(e) => setOrganisation(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-space-lg">
        <div className="flex flex-col gap-1.5">
          <label className={cn(LIBELLE, "flex items-center justify-between")} htmlFor="gift_value">
            <span>
              {t("Valeur estimée & Devise")}
              <Obligatoire />
            </span>
            <span className="font-caption text-caption text-outline">{t("Marché local")}</span>
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <span className={ICONE_CHAMP}>payments</span>
              <input
                className={cn(CHAMP, "font-semibold tabular")}
                id="gift_value"
                type="text"
                inputMode="decimal"
                value={valeurSaisie}
                onChange={(e) => setValeurSaisie(e.target.value)}
                onBlur={() => valeur > 0 && setValeurSaisie(formatNombre(valeur))}
              />
            </div>
            <select
              aria-label={t("Devise")}
              value={devise}
              onChange={(e) => setDevise(e.target.value as Devise)}
              className="h-10 px-3 rounded-lg bg-surface-container text-on-surface font-label-sm text-label-sm font-semibold focus:outline-hidden cursor-pointer"
            >
              {DEVISES.map((d) => (
                <option key={d.valeur} value={d.valeur}>
                  {t(d.libelle)}
                </option>
              ))}
            </select>
          </div>
          {seuilDepasse && (
            <div role="alert" className="mt-1 p-3 rounded-lg bg-warning/10 text-on-surface flex items-start gap-2.5">
              <span className="material-symbols-outlined text-icon-lg text-warning shrink-0 mt-0.5">warning</span>
              <div className="flex flex-col gap-0.5">
                <span className="font-label-sm text-label-sm font-bold text-warning">{t("Règle Déontologique · Seuil de vigilance dépassé")}</span>
                <p className="font-caption text-caption text-on-surface-variant leading-relaxed">
                  {t("Au-delà de")} <strong>{formatMontant(seuil, devise)}</strong>{" "}
                  {t("(ou {equivalent}), une approbation formelle préalable de la Déontologie / RCCI est requise avant acceptation définitive. Pour cette valeur (", { equivalent })}
                  <span className="font-semibold text-primary tabular">{formatMontant(valeur, devise)}</span>
                  {t("), un")} <strong>{t("circuit de visa de niveau 2")}</strong> {t("sera automatiquement déclenché.")}
                </p>
              </div>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <label className={LIBELLE} htmlFor="gift_date">
            {t("Date de l'événement ou de réception")}
            <Obligatoire />
          </label>
          <div className="relative">
            <span className={ICONE_CHAMP}>calendar_today</span>
            <input className={CHAMP} id="gift_date" type="text" value={dateEvenement} onChange={(e) => setDateEvenement(e.target.value)} />
          </div>
          <p className="font-caption text-caption text-on-surface-variant mt-1">{t("Délai statutaire de notification : 8 jours ouvrés au maximum après l'occurrence.")}</p>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className={cn(LIBELLE, "flex items-center justify-between")} htmlFor="gift_context">
          <span>
            {t("Contexte & Justification professionnelle")}
            <Obligatoire />
          </span>
          <span className="font-caption text-caption text-on-surface-variant">{t("Précision détaillée requise")}</span>
        </label>
        <textarea
          className="w-full p-3 rounded-lg bg-surface-container-lowest text-on-surface font-body-md text-body-md focus:outline-hidden focus:ring-2 focus:ring-primary-container resize-none"
          id="gift_context"
          placeholder={t("Décrivez le cadre professionnel, l'occasion, les liens d'affaires et la nature exacte du présent...")}
          rows={3}
          value={contexte}
          onChange={(e) => setContexte(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-2">
        <span className={LIBELLE}>{t("Pièce jointe & Justificatifs probants")}</span>
        <label className="p-space-lg rounded-xl bg-surface-container-low flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-surface-container transition-colors text-center focus-within:ring-2 focus-within:ring-primary-container">
          <input
            type="file"
            multiple
            accept=".pdf,.png,application/pdf,image/png"
            className="sr-only"
            onChange={(e) => {
              ajouterFichiers(e.target.files);
              e.target.value = "";
            }}
          />
          <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-primary">
            <span className="material-symbols-outlined text-icon-xl">cloud_upload</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label-md text-label-md font-semibold text-on-surface">
              {t("Glissez vos fichiers ou")} <span className="text-primary underline">{t("parcourez votre poste")}</span>
            </span>
            <span className="font-caption text-caption text-on-surface-variant">{t("Facture proforma, photo du cadeau, carton d'invitation officiel (PDF, PNG, max 10 Mo)")}</span>
          </div>
        </label>
        {pieces.map((piece, i) => (
          <div key={`${piece.nom}-${i}`} className="flex items-center justify-between px-space-md py-2.5 rounded-lg bg-surface-container text-on-surface">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="material-symbols-outlined text-primary text-icon-lg">{piece.nom.toLowerCase().endsWith(".pdf") ? "picture_as_pdf" : "image"}</span>
              <div className="flex flex-col min-w-0">
                <span className="font-label-sm text-label-sm font-semibold truncate text-primary">{piece.nom}</span>
                <span className="font-caption text-caption text-on-surface-variant">{t(piece.description)}</span>
              </div>
            </div>
            <button
              aria-label={t("Supprimer le fichier")}
              onClick={() => setPieces((l) => l.filter((_, j) => j !== i))}
              className="w-7 h-7 rounded hover:bg-surface-container-highest flex items-center justify-center text-on-surface-variant hover:text-error transition-colors"
              type="button"
            >
              <span className="material-symbols-outlined text-icon-md">close</span>
            </button>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-space-md pt-space-lg bg-surface-container-low/40 -mx-space-xl -mb-space-xl p-space-xl rounded-b-xl">
        <label className="flex items-start gap-3 cursor-pointer">
          <input checked={certifie} onChange={(e) => setCertifie(e.target.checked)} className="mt-1 w-4 h-4 accent-primary rounded cursor-pointer" type="checkbox" />
          <span className="font-body-sm text-body-sm text-on-surface">
            {t("Je certifie sur l'honneur l'exactitude des informations fournies conformément à la")} <strong>{t("Politique Anti-corruption")}</strong> {t("et au")}{" "}
            <strong>{t("Code de Déontologie")}</strong> {t("de l'établissement. Toute omission intentionnelle engage ma responsabilité disciplinaire.")}
          </span>
        </label>
        <div className="flex flex-wrap items-center justify-between gap-space-md pt-2">
          <div className="flex items-center gap-1.5 text-on-surface-variant font-caption text-caption">
            <span className="material-symbols-outlined text-icon-sm text-secondary">shield</span>
            <span>{t("Chiffrement asymétrique & consignation au registre déontologique")}</span>
          </div>
          <div className="flex items-center gap-space-sm">
            <button
              onClick={() => toast({ title: `Brouillon ${brouillon.id} enregistré`, description: "Vous pourrez le compléter avant le délai de 8 jours ouvrés.", tone: "info" })}
              className="px-space-lg py-2 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-md text-label-md transition-colors"
              type="button"
            >
              {t("Enregistrer comme brouillon")}
            </button>
            <button
              className="inline-flex items-center gap-2 px-space-xl py-2 rounded-lg bg-primary-container text-on-primary hover:bg-primary font-label-md text-label-md transition-colors shadow-xs"
              type="submit"
            >
              <span className="material-symbols-outlined text-icon-md">send</span>
              <span>{t("Transmettre la déclaration au Déontologue")}</span>
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
