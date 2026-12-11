"use client";

import { useMemo, useState } from "react";
import { Badge, DataTable, Drawer, EmptyState, useToast, type Column } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { FactureCalculee, StatutFacture, TypeFacture } from "@/types/administration-offre";
import { BOUTON_CARTE, CARTE, EnTeteBloc, formatEur, formatXof, RUBRIQUE, STATUT_FACTURE } from "./commun";
import { useT } from "@/i18n/client";

const TYPES: Record<TypeFacture, string> = { abonnement: "Abonnement", option: "Option", prestation: "Prestation" };
const CHAMP = "h-input rounded-lg border border-outline-variant/70 bg-surface-container-lowest px-space-md text-body-sm text-on-surface focus:border-primary-container focus:outline-hidden";

type Props = { factures: FactureCalculee[]; pariteEur: number; tauxTva: number };

/** Historique des factures : synthèse, filtres, tableau et tiroir de détail. */
export function HistoriqueFactures({ factures, pariteEur, tauxTva }: Props) {
  const trad = useT();
  const toast = useToast();
  const [recherche, setRecherche] = useState("");
  const [statut, setStatut] = useState<"" | StatutFacture>("");
  const [annee, setAnnee] = useState("");
  const [type, setType] = useState<"" | TypeFacture>("");
  const [ouverte, setOuverte] = useState<string | null>(null);

  const annees = useMemo(() => [...new Set(factures.map((f) => f.annee))].sort((a, b) => b - a), [factures]);
  const visibles = useMemo(() => {
    const terme = recherche.trim().toLowerCase();
    return factures.filter(
      (f) => (!terme || `${f.numero} ${f.objet} ${f.entite}`.toLowerCase().includes(terme)) && (!statut || f.statut === statut) && (!annee || f.annee === Number(annee)) && (!type || f.type === type),
    );
  }, [factures, recherche, statut, annee, type]);

  const somme = (liste: FactureCalculee[]) => liste.reduce((s, f) => s + f.montantTtc, 0);
  const anneeCourante = annees[0];
  const synthese = [
    { libelle: trad("Facturé {anneeCourante} (TTC)", { anneeCourante }), valeur: somme(factures.filter((f) => f.annee === anneeCourante)), ton: "text-on-surface", icone: "receipt_long" },
    { libelle: trad("En attente de règlement"), valeur: somme(factures.filter((f) => f.statut === "en-attente")), ton: "text-warning", icone: "schedule" },
    { libelle: trad("En retard"), valeur: somme(factures.filter((f) => f.statut === "en-retard")), ton: "text-danger", icone: "error" },
  ];

  const telecharger = (f: FactureCalculee) =>
    toast({ title: trad("Téléchargement de {numero}", { numero: f.numero }), description: trad("{objet} · PDF signé eIDAS ({v2} TTC).", { objet: f.objet, v2: formatXof(f.montantTtc) }) });
  const filtresActifs = Boolean(recherche || statut || annee || type);
  const reinitialiser = () => {
    setRecherche("");
    setStatut("");
    setAnnee("");
    setType("");
  };
  const facture = factures.find((f) => f.numero === ouverte) ?? null;

  const colonnes: Column<FactureCalculee>[] = [
    {
      key: "numero",
      header: trad("N° de facture"),
      render: (f) => (
        <button
          type="button"
          onClick={() => setOuverte(f.numero)}
          className="font-label-md text-label-sm font-semibold whitespace-nowrap text-primary-container tabular hover:text-primary hover:underline"
        >
          {f.numero}
        </button>
      ),
    },
    {
      key: "objet",
      header: trad("Objet & période"),
      render: (f) => (
        <div className="flex min-w-0 flex-col">
          <span className="font-medium text-on-surface">{f.objet}</span>
          <span className="font-caption text-caption text-on-surface-variant">
            {trad(TYPES[f.type])} • <span className="tabular">{f.periode}</span>
          </span>
        </div>
      ),
    },
    {
      key: "echeance",
      header: trad("Émission / échéance"),
      className: "whitespace-nowrap",
      render: (f) => (
        <div className="flex flex-col tabular">
          <span className="text-on-surface">{f.emission}</span>
          <span className={cn("font-caption text-caption", f.statut === "en-retard" ? "font-semibold text-danger" : "text-on-surface-variant")}>{f.echeance}</span>
        </div>
      ),
    },
    { key: "ht", header: trad("Montant HT"), align: "right", className: "whitespace-nowrap tabular text-on-surface", render: (f) => formatXof(f.montantHt) },
    { key: "ttc", header: trad("Montant TTC"), align: "right", className: "whitespace-nowrap tabular font-semibold text-on-surface", render: (f) => formatXof(f.montantTtc) },
    {
      key: "statut",
      header: trad("Statut"),
      render: (f) => (
        <Badge tone={STATUT_FACTURE[f.statut].ton} size="xs">
          {trad(STATUT_FACTURE[f.statut].libelle)}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: <span className="sr-only">{trad("Actions")}</span>,
      align: "right",
      render: (f) => (
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => telecharger(f)}
            aria-label={trad("Télécharger {numero} (PDF)", { numero: f.numero })}
            title={trad("Télécharger (PDF)")}
            className="flex h-8 w-8 items-center justify-center rounded text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary"
          >
            <span className="material-symbols-outlined text-icon-md">picture_as_pdf</span>
          </button>
          <button
            type="button"
            onClick={() => setOuverte(f.numero)}
            aria-label={trad("Détail de {numero}", { numero: f.numero })}
            title={trad("Détail")}
            className="flex h-8 w-8 items-center justify-center rounded text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary"
          >
            <span className="material-symbols-outlined text-icon-md">chevron_right</span>
          </button>
        </div>
      ),
    },
  ];

  return (
    <section className={CARTE} aria-labelledby="titre-factures">
      <EnTeteBloc
        icone="receipt_long"
        titre={<span id="titre-factures">{trad("Historique des factures")}</span>}
        description={trad("Factures émises par Govern One depuis le début du contrat, TVA {v1} % (Sénégal).", { v1: Math.round(tauxTva * 100) })}
      >
        <button
          type="button"
          className={BOUTON_CARTE}
          onClick={() =>
            toast({ title: "Export des factures", description: `${visibles.length} facture${visibles.length > 1 ? "s" : ""} exportée${visibles.length > 1 ? "s" : ""} au format CSV.`, tone: "info" })
          }
        >
          <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">download</span>
          <span>{trad("Exporter (CSV)")}</span>
        </button>
      </EnTeteBloc>

      <div className="grid grid-cols-1 gap-space-md md:grid-cols-3">
        {synthese.map((s) => (
          <div key={s.libelle} className="flex items-center gap-space-md rounded-lg border border-outline-variant/50 bg-surface-container-low/60 p-space-md">
            <span className={cn("material-symbols-outlined text-icon-xl", s.ton)}>{s.icone}</span>
            <div className="flex min-w-0 flex-col">
              <span className={RUBRIQUE}>{trad(s.libelle)}</span>
              <span className={cn("font-headline-sm text-headline-sm tabular", s.ton)}>{formatXof(s.valeur)}</span>
              <span className="font-caption text-caption text-on-surface-variant tabular">≈ {formatEur(Math.round(s.valeur / pariteEur))}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-space-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:w-72">
          <span className="material-symbols-outlined pointer-events-none absolute top-2.5 left-space-md text-icon-md text-on-surface-variant">search</span>
          <input
            type="search"
            aria-label={trad("Rechercher une facture")}
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder={trad("N° de facture, objet, entité…")}
            className={cn(CHAMP, "w-full pl-9 placeholder:text-on-surface-variant")}
          />
        </div>
        <div className="flex flex-wrap items-center gap-space-sm">
          <select aria-label={trad("Statut")} value={statut} onChange={(e) => setStatut(e.target.value as "" | StatutFacture)} className={cn(CHAMP, "cursor-pointer")}>
            <option value="">{trad("Tous les statuts")}</option>
            {(Object.keys(STATUT_FACTURE) as StatutFacture[]).map((s) => (
              <option key={s} value={s}>
                {trad(STATUT_FACTURE[s].libelle)}
              </option>
            ))}
          </select>
          <select aria-label={trad("Année")} value={annee} onChange={(e) => setAnnee(e.target.value)} className={cn(CHAMP, "cursor-pointer")}>
            <option value="">{trad("Toutes les années")}</option>
            {annees.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
          <select aria-label={trad("Type")} value={type} onChange={(e) => setType(e.target.value as "" | TypeFacture)} className={cn(CHAMP, "cursor-pointer")}>
            <option value="">{trad("Tous les types")}</option>
            {(Object.keys(TYPES) as TypeFacture[]).map((t) => (
              <option key={t} value={t}>
                {trad(TYPES[t])}
              </option>
            ))}
          </select>
          {filtresActifs && (
            <button type="button" onClick={reinitialiser} className="flex items-center gap-1 font-label-md text-label-sm font-medium text-secondary hover:text-primary">
              <span className="material-symbols-outlined text-icon-sm">filter_alt_off</span>
              {trad("Réinitialiser")}
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-space-sm">
        <DataTable
          columns={colonnes}
          rows={visibles}
          rowKey={(f) => f.numero}
          rowClassName={(f) => (f.numero === ouverte ? "bg-primary-fixed/30" : undefined)}
          className="rounded-lg border border-outline-variant/50"
          empty={<EmptyState icon="receipt_long" title={trad("Aucune facture")} description={trad("Aucune facture ne correspond à ces filtres.")} />}
        />
        <p className="font-caption text-caption text-on-surface-variant">
          {visibles.length} facture{visibles.length > 1 ? "s" : ""} {trad("sur {length} • montants en francs CFA (XOF)", { length: factures.length })}
        </p>
      </div>

      <Drawer
        open={facture !== null}
        onClose={() => setOuverte(null)}
        title={facture ? trad("Facture {numero}", { numero: facture.numero }) : ""}
        description={facture?.objet}
        footer={
          facture && (
            <>
              {facture.statut !== "payee" && (
                <button
                  type="button"
                  className={BOUTON_CARTE}
                  onClick={() =>
                    toast({
                      title: "Ordre de paiement préparé",
                      description: `Virement de ${formatXof(facture.montantTtc)} soumis à la validation de la Direction Financière.`,
                    })
                  }
                >
                  <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">payments</span>
                  {trad("Préparer le règlement")}
                </button>
              )}
              <button
                type="button"
                onClick={() => telecharger(facture)}
                className="flex h-8 items-center gap-space-xs rounded bg-primary-container px-space-md font-label-md text-label-sm font-semibold text-on-primary transition-colors hover:bg-primary"
              >
                <span className="material-symbols-outlined text-icon-sm">picture_as_pdf</span>
                {trad("Télécharger (PDF)")}
              </button>
            </>
          )
        }
      >
        {facture && <DetailFacture facture={facture} pariteEur={pariteEur} tauxTva={tauxTva} />}
      </Drawer>
    </section>
  );
}

function DetailFacture({ facture: f, pariteEur, tauxTva }: { facture: FactureCalculee; pariteEur: number; tauxTva: number }) {
  const trad = useT();
  const statut = STATUT_FACTURE[f.statut];
  const infos = [
    { libelle: trad("Entité facturée"), valeur: f.entite },
    { libelle: trad("Type"), valeur: TYPES[f.type] },
    { libelle: trad("Période"), valeur: f.periode },
    { libelle: trad("Émission"), valeur: f.emission },
    { libelle: trad("Échéance"), valeur: f.echeance },
  ];
  return (
    <div className="flex flex-col gap-space-lg">
      <div
        className={cn(
          "flex items-center gap-space-sm rounded-lg border p-space-md",
          f.statut === "payee" ? "border-success-line bg-success-tint" : f.statut === "en-retard" ? "border-danger-line bg-danger-tint" : "border-warning-line bg-warning-tint",
        )}
      >
        <Badge tone={statut.ton}>{trad(statut.libelle)}</Badge>
        <span className="font-body-sm text-body-sm text-on-surface">{f.suivi}</span>
      </div>
      <dl className="grid grid-cols-2 gap-x-space-lg gap-y-space-md">
        {infos.map((i) => (
          <div key={i.libelle} className="flex flex-col gap-0.5">
            <dt className={RUBRIQUE}>{trad(i.libelle)}</dt>
            <dd className="font-body-sm text-body-sm font-medium text-on-surface tabular">{i.valeur}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-space-sm">
        <span className={RUBRIQUE}>{trad("Lignes de facture")}</span>
        <table className="w-full border-collapse text-left font-body-sm text-body-sm">
          <thead>
            <tr className="border-b border-outline-variant/60 bg-surface-container-low font-caption text-caption tracking-wider text-on-surface-variant uppercase">
              <th scope="col" className="px-space-sm py-space-sm font-semibold">
                {trad("Désignation")}
              </th>
              <th scope="col" className="px-space-sm py-space-sm text-right font-semibold">
                {trad("Qté")}
              </th>
              <th scope="col" className="px-space-sm py-space-sm text-right font-semibold">
                {trad("Total HT")}
              </th>
            </tr>
          </thead>
          <tbody>
            {f.lignes.map((l) => (
              <tr key={l.libelle} className="border-b border-outline-variant/40">
                <td className="px-space-sm py-space-sm text-on-surface">
                  {trad(l.libelle)}
                  <span className="block font-caption text-caption text-on-surface-variant tabular">{trad("{formatXof} l'unité", { formatXof: formatXof(l.prixUnitaireHt) })}</span>
                </td>
                <td className="px-space-sm py-space-sm text-right text-on-surface tabular">{l.quantite}</td>
                <td className="px-space-sm py-space-sm text-right whitespace-nowrap text-on-surface tabular">{formatXof(l.quantite * l.prixUnitaireHt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="flex flex-col gap-1 self-end font-body-sm text-body-sm">
          {[
            { libelle: trad("Total HT"), valeur: formatXof(f.montantHt) },
            { libelle: trad("TVA {v1} %", { v1: Math.round(tauxTva * 100) }), valeur: formatXof(f.tva) },
          ].map((t) => (
            <div key={t.libelle} className="flex justify-between gap-space-2xl text-on-surface-variant">
              <dt>{trad(t.libelle)}</dt>
              <dd className="tabular">{t.valeur}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-space-2xl border-t border-outline-variant/60 pt-1 font-semibold text-primary">
            <dt>{trad("Total TTC")}</dt>
            <dd className="tabular">{formatXof(f.montantTtc)}</dd>
          </div>
          <div className="flex justify-end font-caption text-caption text-on-surface-variant tabular">≈ {formatEur(Math.round(f.montantTtc / pariteEur))}</div>
        </dl>
      </div>
    </div>
  );
}
