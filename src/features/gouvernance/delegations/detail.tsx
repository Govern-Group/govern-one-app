"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ProgressBar, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { ActeurDelegation, Delegation } from "@/types/gouvernance-delegations";
import { useDelegations } from "./contexte";
import { acteurParId, controleSubdelegation, dateFr, expireBientot, joursEntre, xof } from "./outils";
import { BadgeStatut } from "./registre";
import { useT } from "@/i18n/client";

function Partie({ role, acteur }: { role: string; acteur?: ActeurDelegation }) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-space-sm rounded-lg bg-surface-container-low p-space-md">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-container text-caption font-semibold text-on-primary">{acteur?.initiales}</span>
      <div className="flex min-w-0 flex-col">
        <span className="text-tiny font-semibold tracking-wider text-on-surface-variant uppercase">{role}</span>
        <span className="truncate text-label-md font-semibold text-on-surface">{acteur?.nom}</span>
        <span className="truncate text-caption text-on-surface-variant">{acteur?.fonction}</span>
      </div>
    </div>
  );
}

function Fait({ libelle, icone, children }: { libelle: string; icone: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-lg bg-surface-container-low/60 p-space-md">
      <span className="flex items-center gap-1 text-tiny font-semibold tracking-wider text-on-surface-variant uppercase">
        <span className="material-symbols-outlined text-icon-xs">{icone}</span>
        {libelle}
      </span>
      <div className="text-body-sm text-on-surface">{children}</div>
    </div>
  );
}

function Section({ titre, icone, children }: { titre: string; icone: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-space-sm">
      <h3 className="flex items-center gap-space-xs font-label-md text-label-md font-semibold text-primary">
        <span className="material-symbols-outlined text-icon-md">{icone}</span>
        {titre}
      </h3>
      {children}
    </section>
  );
}

const BOUTON = "flex h-8 items-center gap-1 rounded-lg px-space-sm text-caption font-semibold transition-colors";

/** Fiche détaillée de la délégation sélectionnée (colonne droite). */
export function DetailDelegation() {
  const t = useT();
  const { registre, delegations, selectionId, selectionner, ouvrir } = useDelegations();
  const toast = useToast();
  const d: Delegation | undefined = delegations.find((x) => x.id === selectionId) ?? delegations[0];
  if (!d) return null;

  const ref = registre.dateReference;
  const nature = registre.natures.find((n) => n.id === d.nature);
  const entite = registre.entites.find((e) => e.id === d.entite);
  const duree = joursEntre(d.debut, d.fin) + 1;
  const restant = joursEntre(ref, d.fin);
  const expire = expireBientot(d, ref, registre.seuilExpirationJours);
  const ctrl = controleSubdelegation(d, delegations);
  const filles = delegations.filter((x) => x.parentId === d.id);
  const modifiable = d.statut === "active" || d.statut === "planifiee";
  const progression = d.statut === "active" ? Math.min(100, Math.max(0, Math.round((joursEntre(d.debut, ref) / duree) * 100))) : d.statut === "planifiee" ? 0 : 100;

  return (
    <article id="detail-delegation" className="flex scroll-mt-24 flex-col gap-space-xl rounded-xl bg-surface-container-lowest p-space-xl shadow-xs" aria-label={t("Délégation {id}", { id: d.id })}>
      <header className="flex flex-col gap-space-md">
        <div className="flex flex-wrap items-start justify-between gap-space-sm">
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-space-xs">
              <span className="tabular rounded bg-primary px-1.5 py-0.5 font-mono text-tiny font-bold text-on-primary">{d.id}</span>
              <BadgeStatut statut={d.statut} />
              <span className="inline-flex items-center gap-1 rounded bg-surface-container px-2 py-0.5 text-mini font-semibold text-on-surface-variant">
                <span className="material-symbols-outlined text-icon-xs">{nature?.icone}</span>
                {t(nature?.libelle)}
              </span>
            </div>
            <h2 className="font-headline-sm text-headline-sm text-primary">{t(d.intitule)}</h2>
          </div>
          <div className="flex flex-wrap items-center gap-space-xs">
            {modifiable && (
              <>
                <button type="button" onClick={() => ouvrir({ type: "prolonger", id: d.id })} className={cn(BOUTON, "bg-surface-container-low text-on-surface hover:bg-surface-container")}>
                  <span className="material-symbols-outlined text-icon-sm">update</span>
                  {t("Prolonger")}
                </button>
                <button type="button" onClick={() => ouvrir({ type: "revoquer", id: d.id })} className={cn(BOUTON, "bg-error-container text-on-error-container hover:bg-danger-tint")}>
                  <span className="material-symbols-outlined text-icon-sm">block</span>
                  {t("Révoquer")}
                </button>
              </>
            )}
          </div>
        </div>
        <div className="flex flex-col items-stretch gap-space-sm md:flex-row md:items-center">
          <Partie role="Délégant" acteur={acteurParId(registre, d.delegantId)} />
          <span className="material-symbols-outlined self-center text-icon-xl text-primary max-md:rotate-90">arrow_forward</span>
          <Partie role="Délégataire" acteur={acteurParId(registre, d.delegataireId)} />
        </div>
      </header>

      {(d.conflitSod && modifiable) || expire || d.revocation || (ctrl && !ctrl.conforme && modifiable) ? (
        <div className="flex flex-col gap-space-sm">
          {d.conflitSod && modifiable && (
            <div className="flex items-start gap-space-sm rounded-lg border border-danger-line bg-danger-tint p-space-md">
              <span className="material-symbols-outlined text-icon-lg text-danger">safety_divider</span>
              <div className="flex flex-col gap-0.5 text-body-sm">
                <span className="font-semibold text-on-surface">
                  {t("Conflit de séparation des tâches ·")} <span className="tabular">{d.conflitSod.code}</span>
                </span>
                <span className="text-on-surface-variant">{t(d.conflitSod.description)}</span>
                <span className="text-caption text-on-surface-variant">{t("Référence : {reference}", { reference: d.conflitSod.reference })}</span>
              </div>
            </div>
          )}
          {expire && (
            <div className="flex items-start gap-space-sm rounded-lg border border-warning-line bg-warning-tint p-space-md">
              <span className="material-symbols-outlined text-icon-lg text-warning">hourglass_bottom</span>
              <p className="text-body-sm text-on-surface">
                {t("Échéance dans")} <strong className="tabular">{restant} jours</strong> {t("({dateFr}) : prolonger la délégation ou organiser la reprise des pouvoirs.", { dateFr: dateFr(d.fin) })}
              </p>
            </div>
          )}
          {ctrl && !ctrl.conforme && modifiable && (
            <div className="flex items-start gap-space-sm rounded-lg border border-danger-line bg-danger-tint p-space-md">
              <span className="material-symbols-outlined text-icon-lg text-danger">account_tree</span>
              <p className="text-body-sm text-on-surface">{t("Subdélégation non conforme : {motif}.", { motif: ctrl.motif })}</p>
            </div>
          )}
          {d.revocation && (
            <div className="flex items-start gap-space-sm rounded-lg border border-danger-line bg-danger-tint p-space-md">
              <span className="material-symbols-outlined text-icon-lg text-danger">block</span>
              <p className="text-body-sm text-on-surface">
                {t("Révoquée le")} <span className="tabular font-semibold">{dateFr(d.revocation.date)}</span> · {d.revocation.motif}.
              </p>
            </div>
          )}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-space-sm sm:grid-cols-2">
        <Fait libelle={t("Plafond")} icone="payments">
          {d.plafond !== null ? (
            <>
              <span className="tabular font-semibold">{xof(d.plafond)}</span>
              {d.plafondMention && <span className="block text-caption text-on-surface-variant">{d.plafondMention}</span>}
            </>
          ) : (
            <span className="text-on-surface-variant">{t("Sans plafond financier (pouvoir de validation)")}</span>
          )}
        </Fait>
        <Fait libelle={t("Entité")} icone="domain">
          <span className="font-semibold">{t(entite?.libelle)}</span>
        </Fait>
        <Fait libelle={t("Période de validité")} icone="date_range">
          <span className="tabular font-semibold">
            {dateFr(d.debut)} → {dateFr(d.fin)}
          </span>
          <span className="tabular block text-caption text-on-surface-variant">
            {duree} jours
            {d.statut === "active" && t(" • {restant} jours restants", { restant })}
            {d.statut === "planifiee" && t(" • prise d'effet dans {v1} jours", { v1: joursEntre(ref, d.debut) })}
          </span>
          <ProgressBar value={progression} size="sm" className="mt-1.5" barClassName={expire ? "bg-warning" : "bg-secondary"} label={t("Période écoulée")} />
        </Fait>
        <Fait libelle={t("Subdélégation")} icone="account_tree">
          <span className={cn("font-semibold", d.subdelegation.autorisee ? "text-secondary" : "text-on-surface")}>{d.subdelegation.autorisee ? t("Autorisée") : t("Non autorisée")}</span>
          <span className="block text-caption text-on-surface-variant">{d.subdelegation.conditions}</span>
        </Fait>
      </div>

      <div className="grid grid-cols-1 gap-space-xl lg:grid-cols-2">
        <Section titre={t("Périmètre précis")} icone="checklist">
          <ul className="flex flex-col gap-1.5">
            {d.perimetre.map((p) => (
              <li key={p} className="flex items-start gap-space-xs text-body-sm text-on-surface">
                <span className="material-symbols-outlined mt-px text-icon-sm text-secondary">check</span>
                {p}
              </li>
            ))}
          </ul>
        </Section>
        <Section titre={t("Conditions d'exercice")} icone="rule">
          <ul className="flex flex-col gap-1.5">
            {d.conditions.map((c) => (
              <li key={c} className="flex items-start gap-space-xs text-body-sm text-on-surface">
                <span className="material-symbols-outlined mt-px text-icon-sm text-primary-container">chevron_right</span>
                {c}
              </li>
            ))}
          </ul>
        </Section>
      </div>

      <Section titre={t("Base juridique")} icone="gavel">
        <div className="flex flex-wrap gap-space-sm">
          {d.bases.map((b) => {
            const parent = delegations.find((x) => x.id === b.reference);
            const classes = "flex items-center gap-1.5 rounded bg-surface-container-low px-2.5 py-1 text-caption text-on-surface";
            if (parent)
              return (
                <button key={b.reference} type="button" onClick={() => selectionner(parent.id)} className={cn(classes, "hover:bg-surface-container")}>
                  <span className="material-symbols-outlined text-icon-sm text-primary">account_tree</span>
                  {t(b.libelle)}
                </button>
              );
            if (b.href)
              return (
                <Link key={b.reference} href={b.href} className={cn(classes, "hover:bg-surface-container")}>
                  <span className="material-symbols-outlined text-icon-sm text-primary">how_to_vote</span>
                  {t(b.libelle)}
                </Link>
              );
            return (
              <span key={b.reference} className={classes}>
                <span className="material-symbols-outlined text-icon-sm text-primary">menu_book</span>
                {t(b.libelle)}
              </span>
            );
          })}
        </div>
        {(ctrl || filles.length > 0) && (
          <div className="flex flex-wrap items-center gap-x-space-md gap-y-1 text-caption text-on-surface-variant">
            {ctrl && (
              <span className="flex items-center gap-1">
                <span className={cn("material-symbols-outlined text-icon-sm", ctrl.conforme ? "text-secondary" : "text-danger")}>{ctrl.conforme ? "task_alt" : "error"}</span>
                {t("Subdélégation : {motif}", { motif: ctrl.motif })}
              </span>
            )}
            {filles.length > 0 && (
              <span className="flex flex-wrap items-center gap-1">
                {t("Subdéléguée vers :")}
                {filles.map((f) => (
                  <button key={f.id} type="button" onClick={() => selectionner(f.id)} className="tabular font-semibold text-primary hover:underline">
                    {f.id}
                  </button>
                ))}
              </span>
            )}
          </div>
        )}
      </Section>

      <Section titre={t("Acte de délégation")} icone="draw">
        {d.acte ? (
          <div className="flex flex-col gap-space-sm rounded-lg bg-surface-container-low p-space-md 2xl:flex-row 2xl:items-center 2xl:justify-between">
            <div className="flex min-w-0 items-start gap-space-sm">
              <span className="material-symbols-outlined text-icon-2xl text-error">picture_as_pdf</span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate text-label-sm font-semibold text-on-surface" title={d.acte.nom}>
                  {d.acte.nom}
                </span>
                <span className="text-caption text-on-surface-variant">{d.acte.signataires}</span>
                <span className="flex flex-wrap items-center gap-x-space-sm gap-y-0.5 text-caption text-on-surface-variant">
                  <span className="flex items-center gap-1 font-semibold text-secondary">
                    <span className="material-symbols-outlined text-icon-xs">verified</span>
                    {t("QES eIDAS")}
                  </span>
                  <span className="tabular">{t("Horodaté le {horodatage}", { horodatage: d.acte.horodatage })}</span>
                  <span className="tabular font-mono text-mini" title={d.acte.empreinte}>
                    {t("SHA-256 {v1}…", { v1: d.acte.empreinte.slice(0, 12) })}
                  </span>
                </span>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-space-xs">
              <button
                type="button"
                onClick={() => toast({ title: "Téléchargement de l'acte", description: `${d.acte?.nom} (${d.acte?.reference})`, tone: "info" })}
                className={cn(BOUTON, "bg-surface-container-lowest text-on-surface shadow-xs hover:bg-surface-container")}
              >
                <span className="material-symbols-outlined text-icon-sm">download</span>
                {t("Télécharger")}
              </button>
              <Link href="/preuves" className={cn(BOUTON, "bg-primary-container text-on-primary hover:bg-primary")}>
                <span className="material-symbols-outlined text-icon-sm">folder_managed</span>
                <span className="tabular">{t("Coffre de preuves • {reference}", { reference: d.acte.reference })}</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-space-sm rounded-lg border border-dashed border-outline-variant p-space-md md:flex-row md:items-center md:justify-between">
            <span className="flex items-center gap-space-xs text-body-sm text-on-surface-variant">
              <span className="material-symbols-outlined text-icon-md text-warning">pending</span>
              {t("Acte en attente de signature électronique qualifiée (QES eIDAS).")}
            </span>
            <button
              type="button"
              onClick={() => toast({ title: "Acte envoyé en signature", description: `Circuit de signature eIDAS lancé pour ${d.id}.`, tone: "info" })}
              className={cn(BOUTON, "shrink-0 bg-primary-container text-on-primary hover:bg-primary")}
            >
              <span className="material-symbols-outlined text-icon-sm">signature</span>
              {t("Envoyer en signature")}
            </button>
          </div>
        )}
      </Section>

      <Section titre={t("Historique")} icone="history">
        <ol className="flex flex-col">
          {[...d.historique].reverse().map((h, i, l) => (
            <li key={`${h.date}-${h.libelle}`} className="relative flex gap-space-sm pb-space-md last:pb-0">
              {i < l.length - 1 && <span className="absolute top-7 bottom-0 left-3.5 w-px bg-outline-variant" aria-hidden />}
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-container text-primary">
                <span className="material-symbols-outlined text-icon-sm">{h.icone}</span>
              </span>
              <div className="flex min-w-0 flex-col pt-0.5">
                <span className="text-body-sm text-on-surface">{t(h.libelle)}</span>
                <span className="text-caption text-on-surface-variant">
                  <span className="tabular">{h.date}</span> • {h.auteur}
                </span>
              </div>
            </li>
          ))}
        </ol>
      </Section>
    </article>
  );
}
