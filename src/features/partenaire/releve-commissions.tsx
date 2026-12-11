"use client";

import { useState, type ReactNode } from "react";
import { Icon, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Commission, Periode, ReleveScelle, StatutCommission } from "@/types/partenaire";
import { montant } from "./format";
import { useT } from "@/i18n/client";

type Filtre = "all" | StatutCommission;

const FILTRES: { id: Filtre; libelle: string }[] = [
  { id: "all", libelle: "Tous" },
  { id: "calculee", libelle: "Calculée" },
  { id: "validee", libelle: "Validée" },
  { id: "versee", libelle: "Versée" },
];

const INITIALES: Record<Commission["initialesTon"], string> = {
  "primary-container": "bg-primary-container text-on-primary",
  primary: "bg-primary text-on-primary",
  neutre: "bg-surface-container-highest text-primary",
};

function StatutBadge({ statut }: { statut: StatutCommission }) {
  const t = useT();
  const base = "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-mini font-semibold";
  if (statut === "versee") {
    return (
      <span className={cn(base, "bg-primary-container text-on-primary")}>
        <Icon name="check_circle" size="xs" />
        {t("Versée")}
      </span>
    );
  }
  if (statut === "validee") {
    return (
      <span className={cn(base, "bg-secondary-container text-on-secondary-container")}>
        <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
        {t("Validée")}
      </span>
    );
  }
  return (
    <span className={cn(base, "bg-surface-container-high text-primary")}>
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary-container" />
      {t("Calculée")}
    </span>
  );
}

type Props = {
  periodes: Periode[];
  releves: ReleveScelle[];
  commissions: Commission[];
  /** Encadré affiché sous le tableau. */
  certification: ReactNode;
  /** Colonne latérale (paliers, rapprochement bancaire). */
  aside: ReactNode;
};

/** Sélecteur de période, filtres de statut, relevés scellés et tableau détaillé des commissions. */
export function ReleveCommissions({ periodes, releves, commissions, certification, aside }: Props) {
  const t = useT();
  const [periode, setPeriode] = useState(periodes[0]?.id);
  const [filtre, setFiltre] = useState<Filtre>("all");
  const toast = useToast();
  const visibles = commissions.filter((c) => filtre === "all" || c.statut === filtre);
  const compte = (f: Filtre) => (f === "all" ? commissions.length : commissions.filter((c) => c.statut === f).length);
  const telecharger = (libelle: string) => toast({ title: t("Téléchargement lancé"), description: t("{libelle} (document scellé).", { libelle }) });

  return (
    <>
      <div className="flex flex-col gap-space-md rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
        <div className="flex flex-col items-stretch justify-between gap-space-md lg:flex-row lg:items-center">
          <div role="tablist" aria-label={t("Période")} className="flex items-center gap-1 overflow-x-auto rounded-lg bg-surface-container-low p-1">
            {periodes.map((p) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={p.id === periode}
                onClick={() => setPeriode(p.id)}
                className={cn(
                  "rounded-lg px-space-md py-1.5 text-label-md whitespace-nowrap transition-all",
                  p.id === periode ? "bg-surface-container-lowest font-semibold text-primary shadow-xs" : "text-on-surface-variant hover:text-on-surface",
                )}
              >
                {t(p.libelle)}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-caption font-semibold text-outline uppercase">{t("Filtrer par statut :")}</span>
            <div className="inline-flex rounded-lg bg-surface-container-low p-0.5">
              {FILTRES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={f.id === filtre}
                  onClick={() => setFiltre(f.id)}
                  className={cn(
                    "rounded px-space-sm py-1 text-label-sm",
                    f.id === filtre ? "bg-surface-container-lowest font-semibold text-primary shadow-xs" : "text-on-surface-variant hover:text-on-surface",
                  )}
                >
                  {t(f.libelle)} ({compte(f.id)})
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-space-sm border-t border-surface-container-high pt-space-sm md:flex-row md:items-center">
          <div className="flex items-center gap-2 text-on-surface-variant">
            <Icon name="token" className="text-secondary" />
            <span className="text-caption font-semibold uppercase">{t("Relevés périodiques officiels scellés :")}</span>
          </div>
          <div className="flex flex-wrap items-center gap-space-sm">
            {releves.map((r) => (
              <button
                key={r.libelle}
                type="button"
                onClick={() => telecharger(r.libelle)}
                className="inline-flex items-center gap-1.5 rounded bg-surface-container-low px-space-sm py-1 text-label-sm text-primary transition-colors hover:bg-surface-container"
              >
                <Icon name={r.icone} size="sm" className={r.icone === "picture_as_pdf" ? "text-error" : "text-secondary"} />
                <span>
                  {t(r.libelle)} <span className="text-caption text-outline">({r.taille})</span>
                </span>
                <Icon name="download" size="xs" className="text-outline" />
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 items-start gap-space-xl 2xl:grid-cols-12">
        <div className="flex flex-col gap-space-xl 2xl:col-span-8">
          <div className="overflow-hidden rounded-xl bg-surface-container-lowest shadow-xs">
            <div className="flex items-center justify-between bg-surface-container-low/40 px-space-xl py-space-md">
              <div className="flex items-center gap-2">
                <Icon name="table_chart" size="lg" className="text-secondary" />
                <h2 className="text-headline-sm text-primary">{t("Relevé détaillé des commissions")}</h2>
              </div>
              <span className="font-mono text-caption text-on-surface-variant">{t("Conforme Règlement Régional BCEAO/UEMOA")}</span>
            </div>
            <div className="w-full overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-surface-container-low text-caption tracking-wider text-on-surface-variant uppercase">
                    <th className="px-space-lg py-space-md font-semibold" scope="col">
                      {t("Startup Bénéficiaire")}
                    </th>
                    <th className="px-space-md py-space-md font-semibold" scope="col">
                      {t("Date / Période")}
                    </th>
                    <th className="px-space-md py-space-md font-semibold" scope="col">
                      {t("Offre Souscrite")}
                    </th>
                    <th className="px-space-md py-space-md text-right font-semibold" scope="col">
                      {t("Montant Facturé HT")}
                    </th>
                    <th className="px-space-md py-space-md text-center font-semibold" scope="col">
                      {t("Taux")}
                    </th>
                    <th className="px-space-md py-space-md text-right font-semibold" scope="col">
                      {t("Commission")}
                    </th>
                    <th className="px-space-md py-space-md text-center font-semibold" scope="col">
                      {t("Statut")}
                    </th>
                    <th className="px-space-lg py-space-md text-right font-semibold" scope="col">
                      {t("Pièce Scellée")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-high text-body-md text-on-surface">
                  {visibles.map((c) => {
                    const commission = (c.montantHT * c.taux) / 100;
                    const versee = c.statut === "versee";
                    return (
                      <tr key={c.id} className="group transition-colors hover:bg-surface-container-low/60">
                        <td className="px-space-lg py-space-md">
                          <div className="flex items-center gap-2.5">
                            <div className={cn("flex h-8 w-8 items-center justify-center rounded font-mono text-caption font-bold", INITIALES[c.initialesTon])}>{c.initiales}</div>
                            <div>
                              <div className="text-label-md font-semibold text-primary">{c.startup}</div>
                              <div className="font-mono text-caption text-on-surface-variant">{c.reference}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-space-md py-space-md whitespace-nowrap">
                          <div className="tabular text-label-sm font-semibold">{c.date}</div>
                          <div className="text-caption text-outline">{c.periode}</div>
                        </td>
                        <td className="px-space-md py-space-md">
                          <div className="text-label-sm font-medium text-primary">{c.offre}</div>
                          <div className="text-caption text-on-surface-variant">{c.offreDetail}</div>
                        </td>
                        <td className="px-space-md py-space-md text-right font-mono font-medium whitespace-nowrap text-on-surface">
                          {montant(c.montantHT)} <span className="text-tiny text-outline">XOF</span>
                        </td>
                        <td className="px-space-md py-space-md text-center whitespace-nowrap">
                          <span className="rounded bg-secondary-fixed px-2 py-0.5 text-caption font-bold text-on-secondary-fixed-variant">{c.taux}%</span>
                        </td>
                        <td className="px-space-md py-space-md text-right whitespace-nowrap">
                          <div className={cn("font-mono text-label-md font-bold", versee ? "text-secondary" : "text-primary")}>{montant(commission)} XOF</div>
                          <div className="font-mono text-caption text-outline">≈ {montant(c.commissionEur)} EUR</div>
                        </td>
                        <td className="px-space-md py-space-md text-center whitespace-nowrap">
                          <StatutBadge statut={c.statut} />
                          <div className="mt-0.5 text-tiny text-outline">{c.statutDetail}</div>
                        </td>
                        <td className="px-space-lg py-space-md text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => telecharger(`Pièce ${c.piece}`)}
                            className={cn(
                              "inline-flex items-center gap-1 font-mono text-caption font-medium underline",
                              versee ? "text-primary hover:text-secondary" : "text-secondary hover:text-primary",
                            )}
                          >
                            <Icon name={versee ? "verified" : "description"} size="sm" />
                            {c.piece}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="flex flex-col items-center justify-between gap-space-md bg-surface-container-low px-space-xl py-space-md sm:flex-row">
              <span className="text-caption text-on-surface-variant">
                {t("Affichage de {length} transactions sur {length_} dossiers enregistrés pour la période active.", { length: visibles.length, length_: commissions.length })}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled
                  className="rounded bg-surface-container-lowest px-2.5 py-1 text-label-sm text-on-surface transition-colors hover:bg-surface-container disabled:opacity-40"
                >
                  {t("Précédent")}
                </button>
                <button type="button" aria-current="page" className="rounded bg-primary-container px-2.5 py-1 text-label-sm font-semibold text-on-primary">
                  1
                </button>
                <button
                  type="button"
                  disabled
                  className="rounded bg-surface-container-lowest px-2.5 py-1 text-label-sm text-on-surface transition-colors hover:bg-surface-container disabled:opacity-40"
                >
                  {t("Suivant")}
                </button>
              </div>
            </div>
          </div>
          {certification}
        </div>
        <div className="flex flex-col gap-space-xl 2xl:col-span-4">{aside}</div>
      </div>
    </>
  );
}

/** Bouton « Copier l'IBAN ». */
export function CopierIban({ iban }: { iban: string }) {
  const t = useT();
  const toast = useToast();
  return (
    <button
      type="button"
      title={t("Copier l'IBAN")}
      aria-label={t("Copier l'IBAN")}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(iban.replace(/\s/g, ""));
          toast({ title: "IBAN copié dans le presse-papiers" });
        } catch {
          toast({ title: "Copie impossible", description: "Votre navigateur a refusé l'accès au presse-papiers.", tone: "warning" });
        }
      }}
      className="text-outline hover:text-primary"
    >
      <Icon name="content_copy" size="sm" />
    </button>
  );
}
