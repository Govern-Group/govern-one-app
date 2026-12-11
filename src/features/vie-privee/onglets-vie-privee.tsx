"use client";

import Link from "next/link";
import { useState } from "react";
import { NIVEAU_LIBELLES } from "@/components/ui";
import {
  CARTE,
  Action,
  Cellule,
  Champs,
  Chronologie,
  Encadre,
  Lab,
  ListeDetail,
  PanneauDetail,
  Pastille,
  Progression,
  Ref,
  TableSuivi,
} from "@/features/commun/elements-suivi";
import { Recherche } from "@/features/controle-interne/elements-ci";
import { PucesFiltre } from "@/features/gouvernance/elements-api";
import { cn } from "@/lib/cn";
import type { NiveauVp, OngletsViePrivee, ViePrivee } from "@/types/vie-privee";
import { CompteARebours } from "./compte-a-rebours";
import { useT } from "@/i18n/client";

/** Bandeau rouge de la violation en cours, affiché sur tous les onglets. */
export function BandeauViolation({
  violation,
  href,
}: {
  violation: ViePrivee["violation"];
  href: string;
}) {
  const t = useT();
  return (
    <section
      aria-label={t("Violation en cours")}
      className="flex flex-col gap-space-md rounded-2xl border border-danger-line bg-danger-tint p-space-lg md:flex-row md:items-center"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-danger text-on-error">
        <span className="material-symbols-outlined text-icon-lg">
          crisis_alert
        </span>
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-body-md font-semibold text-danger">
          {t(
            "Violation {id} : notification à l’autorité avant l’échéance de 72 h",
            { id: violation.id },
          )}
        </p>
        <p className="text-body-sm text-on-surface">
          {t(violation.description)}
        </p>
      </div>
      <CompteARebours secondes={violation.secondesRestantes} />
      <Link
        href={href}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-danger px-space-md text-label-sm font-semibold text-on-error transition-colors hover:bg-error"
      >
        {t("Ouvrir le dossier")}
        <span className="material-symbols-outlined text-icon-md">
          arrow_forward
        </span>
      </Link>
    </section>
  );
}

const TON_NIVEAU: Record<NiveauVp, "faible" | "modere" | "eleve" | "critique"> =
  { faible: "faible", modere: "modere", eleve: "eleve", critique: "critique" };

/* ---------------------------------------------------- Registre des traitements */

export function RegistreTraitements({ donnees }: { donnees: ViePrivee }) {
  const t = useT();
  const [recherche, setRecherche] = useState("");
  const [finalite, setFinalite] = useState("toutes");
  const q = recherche.trim().toLowerCase();
  const liste = donnees.traitements.filter(
    (tr) =>
      (finalite === "toutes" || tr.finaliteCategorie === finalite) &&
      (!q ||
        [tr.id, tr.nom, tr.responsable, tr.finalite].some((x) =>
          x.toLowerCase().includes(q),
        )),
  );
  const urgentes = donnees.demandes.filter((d) => d.ton === "urgent").length;
  return (
    <ListeDetail
      detail={
        <PanneauDetail label="Demandes des personnes">
          <div className="flex items-center justify-between">
            <Lab>Demandes des personnes</Lab>
            {urgentes > 0 && (
              <Pastille ton="danger-soft">
                {t("{n} sous 7 jours", { n: urgentes })}
              </Pastille>
            )}
          </div>
          <ul className="flex flex-col gap-space-md">
            {donnees.demandes.map((d) => (
              <li key={d.id} className="flex flex-col gap-1.5">
                <span className="flex items-center justify-between gap-space-sm">
                  <span className="font-mono text-label-sm text-on-surface-variant">
                    {d.id}
                  </span>
                  <span
                    className={cn(
                      "text-label-sm font-semibold tabular",
                      d.ton === "urgent"
                        ? "text-danger"
                        : "text-on-surface-variant",
                    )}
                  >
                    {t("J-{n}", { n: d.joursMax - d.joursEcoules })}
                  </span>
                </span>
                <span className="text-body-sm font-semibold text-ink">
                  {t(d.objet)}
                </span>
                <Progression
                  pct={(d.joursEcoules / d.joursMax) * 100}
                  ton={d.ton === "urgent" ? "danger" : "forest"}
                />
                <span className="text-label-sm text-on-surface-variant">
                  {t(d.demandeur)} · {t(d.statut)}
                </span>
              </li>
            ))}
          </ul>
          <Encadre icone="schedule" ton="neutre">
            {t(
              "Le délai légal de réponse est de 30 jours à compter de la réception de la demande.",
            )}
          </Encadre>
        </PanneauDetail>
      }
    >
      <div className="flex flex-wrap items-center gap-space-sm">
        <Recherche
          valeur={recherche}
          changer={setRecherche}
          placeholder="Traitement, responsable…"
        />
        <PucesFiltre
          label={t("Finalité")}
          actif={finalite}
          choisir={setFinalite}
          options={[
            { id: "toutes", libelle: "Toutes", n: donnees.traitements.length },
            ...donnees.finalites.map((f) => ({
              id: f.valeur as string,
              libelle: f.libelle,
              n: donnees.traitements.filter(
                (tr) => tr.finaliteCategorie === f.valeur,
              ).length,
            })),
          ]}
        />
      </div>
      <TableSuivi
        titre="Registre des traitements"
        colonnes={[
          { libelle: "Traitement" },
          { libelle: "Finalité et base légale" },
          { libelle: "Données" },
          { libelle: "Analyse d’impact" },
          { libelle: "Prochaine revue" },
        ]}
        vide="Aucun traitement ne correspond."
        pied={
          <span>
            {t("{n} traitements affichés sur {total}", {
              n: liste.length,
              total: donnees.kpis.traitements,
            })}
          </span>
        }
        lignes={liste.map((tr) => ({
          cle: tr.id,
          cellules: [
            <Cellule
              key="n"
              reference={tr.id}
              titre={tr.nom}
              sous={tr.responsable}
            />,
            <span key="f" className="flex flex-col">
              <span>{t(tr.finalite)}</span>
              <span className="text-label-sm text-on-surface-variant">
                {t(tr.baseLegale)}
              </span>
            </span>,
            <span key="d" className="flex flex-wrap gap-1">
              {tr.donnees.map((c) => (
                <Pastille
                  key={c.libelle}
                  ton={c.sensible ? "danger-soft" : "muted"}
                >
                  {t(c.libelle)}
                </Pastille>
              ))}
            </span>,
            <Pastille
              key="a"
              ton={
                tr.aipd.statut === "validee"
                  ? "success"
                  : tr.aipd.statut === "en-revue"
                    ? "warning"
                    : "muted"
              }
            >
              {t(tr.aipd.libelle)}
            </Pastille>,
            <span
              key="r"
              className={cn(
                "tabular",
                tr.revueProche && "font-semibold text-warning",
              )}
            >
              {tr.prochaineRevue}
            </span>,
          ],
        }))}
      />
    </ListeDetail>
  );
}

/* ---------------------------------------------------------- Analyses d’impact */

export function AnalysesImpact({ donnees }: { donnees: OngletsViePrivee }) {
  const t = useT();
  const [choix, setChoix] = useState(donnees.risquesAnalyse.ref);
  const a = donnees.analyses.find((x) => x.ref === choix);
  const risques =
    choix === donnees.risquesAnalyse.ref ? donnees.risquesAnalyse.risques : [];
  return (
    <ListeDetail
      detail={
        a && (
          <PanneauDetail label="Avis du DPO">
            <div className="flex flex-col gap-space-xs">
              <span className="flex flex-wrap gap-space-xs">
                <Ref>{a.ref}</Ref>
                <Pastille ton={a.ton}>{t(a.statut)}</Pastille>
              </span>
              <h2 className="text-headline-sm font-semibold text-ink">
                {t(a.titre)}
              </h2>
              <p className="text-label-sm text-on-surface-variant">
                {t(a.criteres)}
              </p>
            </div>
            <div className="flex flex-col gap-space-sm">
              <Lab>Risques résiduels et mesures</Lab>
              {risques.length ? (
                risques.map((r) => (
                  <div
                    key={r.titre}
                    className="flex flex-col gap-1 rounded-xl border border-line p-space-sm"
                  >
                    <span className="flex items-start justify-between gap-space-sm">
                      <span className="text-body-sm font-semibold text-ink">
                        {t(r.titre)}
                      </span>
                      <Pastille ton={TON_NIVEAU[r.niveau]}>
                        {NIVEAU_LIBELLES[r.niveau]}
                      </Pastille>
                    </span>
                    <span className="text-label-sm text-on-surface-variant">
                      {t(r.mesure)}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-body-sm text-on-surface-variant">
                  {t(
                    "Risque résiduel {niveau}. Mesures documentées dans l’analyse.",
                    { niveau: t(NIVEAU_LIBELLES[a.risque]).toLowerCase() },
                  )}
                </p>
              )}
            </div>
            {a.ton === "warning" || a.ton === "info" ? (
              <>
                <textarea
                  rows={3}
                  placeholder={t("Avis motivé du DPO")}
                  className="rounded-lg border border-line bg-surface-container-lowest p-space-sm text-body-sm focus:ring-1 focus:ring-primary-container focus:outline-hidden"
                />
                <div className="grid grid-cols-2 gap-space-sm">
                  <Action
                    icone="undo"
                    toast="Analyse renvoyée"
                    detail="Le responsable du traitement reçoit votre avis et complète les mesures."
                    ton="warning"
                  >
                    Renvoyer
                  </Action>
                  <Action
                    variante="principal"
                    icone="check"
                    toast="Avis favorable enregistré"
                    detail="L’analyse est validée ; sa prochaine revue est planifiée dans un an."
                  >
                    Avis favorable
                  </Action>
                </div>
              </>
            ) : (
              <Champs
                elements={[
                  {
                    libelle: "Prochaine revue",
                    valeur: <span className="tabular">{a.revue}</span>,
                  },
                  {
                    libelle: "Risque résiduel",
                    valeur: NIVEAU_LIBELLES[a.risque],
                  },
                ]}
              />
            )}
          </PanneauDetail>
        )
      }
    >
      <TableSuivi
        colonnes={[
          { libelle: "Analyse" },
          { libelle: "Critères déclencheurs" },
          { libelle: "Risque résiduel" },
          { libelle: "Statut" },
          { libelle: "Prochaine revue" },
        ]}
        vide="Aucune analyse d’impact."
        onLigne={setChoix}
        lignes={donnees.analyses.map((x) => ({
          cle: x.ref,
          selectionnee: x.ref === choix,
          cellules: [
            <Cellule key="a" reference={x.ref} titre={x.titre} />,
            <span key="c" className="text-label-sm text-on-surface-variant">
              {t(x.criteres)}
            </span>,
            <Pastille key="r" ton={TON_NIVEAU[x.risque]}>
              {NIVEAU_LIBELLES[x.risque]}
            </Pastille>,
            <Pastille key="s" ton={x.ton}>
              {t(x.statut)}
            </Pastille>,
            <span key="v" className="tabular">
              {x.revue}
            </span>,
          ],
        }))}
      />
    </ListeDetail>
  );
}

/* ------------------------------------------------------ Demandes des personnes */

export function DemandesPersonnes({ donnees }: { donnees: OngletsViePrivee }) {
  const t = useT();
  const [choix, setChoix] = useState(donnees.etapesDemande.ref);
  const d = donnees.demandes.find((x) => x.ref === choix);
  const etapes =
    choix === donnees.etapesDemande.ref
      ? donnees.etapesDemande.etapes
      : [
          {
            titre: "Reçue et enregistrée",
            detail: d?.recueLe ?? "",
            etat: "fait" as const,
          },
          {
            titre: "Identité vérifiée",
            detail: d?.identiteVerifiee
              ? "Pièce d’identité contrôlée"
              : "En attente de justificatif",
            etat: d?.identiteVerifiee
              ? ("fait" as const)
              : ("en-cours" as const),
          },
          {
            titre: "Traitement de la demande",
            detail: d?.statut ?? "",
            etat: d?.identiteVerifiee
              ? ("en-cours" as const)
              : ("a-venir" as const),
          },
          {
            titre: "Réponse et clôture",
            detail: t("Au plus tard le {date}", { date: d?.echeance ?? "" }),
            etat: "a-venir" as const,
          },
        ];
  return (
    <ListeDetail
      detail={
        d && (
          <PanneauDetail label="Traitement de la demande">
            <div className="flex flex-col gap-space-xs">
              <span className="flex flex-wrap gap-space-xs">
                <Ref>{d.ref}</Ref>
                <Pastille ton={d.urgent ? "danger-soft" : "muted"}>
                  {t(d.reste)}
                </Pastille>
              </span>
              <h2 className="text-headline-sm font-semibold text-ink">
                {t("Droit : {droit}", { droit: t(d.droit).toLowerCase() })}
              </h2>
              <p className="text-label-sm text-on-surface-variant">
                {t(d.demandeur)} · {t("reçue le {date}", { date: d.recueLe })}
              </p>
            </div>
            <Chronologie etapes={etapes} />
            <Action
              variante="principal"
              icone="send"
              toast="Réponse délivrée"
              detail="La réponse est envoyée par canal sécurisé ; la demande est close et archivée."
            >
              Délivrer la réponse
            </Action>
          </PanneauDetail>
        )
      }
    >
      <TableSuivi
        colonnes={[
          { libelle: "Demande" },
          { libelle: "Droit" },
          { libelle: "Identité" },
          { libelle: "Échéance" },
          { libelle: "Statut" },
        ]}
        vide="Aucune demande en cours."
        onLigne={setChoix}
        lignes={donnees.demandes.map((x) => ({
          cle: x.ref,
          selectionnee: x.ref === choix,
          cellules: [
            <Cellule
              key="d"
              reference={x.ref}
              titre={x.demandeur}
              sous={t("Reçue le {date}", { date: x.recueLe })}
            />,
            t(x.droit),
            <Pastille key="i" ton={x.identiteVerifiee ? "success" : "warning"}>
              {x.identiteVerifiee ? "Vérifiée" : "À vérifier"}
            </Pastille>,
            <span key="e" className="flex flex-col">
              <span className="tabular">{x.echeance}</span>
              <span
                className={cn(
                  "text-label-sm tabular",
                  x.urgent
                    ? "font-semibold text-danger"
                    : "text-on-surface-variant",
                )}
              >
                {t(x.reste)}
              </span>
            </span>,
            <Pastille key="s" ton={x.ton}>
              {t(x.statut)}
            </Pastille>,
          ],
        }))}
      />
    </ListeDetail>
  );
}

/* ----------------------------------------------------------------- Violations */

export function ViolationsDonnees({
  violation,
  donnees,
}: {
  violation: ViePrivee["violation"];
  donnees: OngletsViePrivee;
}) {
  const t = useT();
  const faites = violation.checklist.filter((e) => e.faite).length;
  return (
    <div className="grid items-start gap-space-md xl:grid-cols-[minmax(0,1fr)_380px]">
      <div className="flex min-w-0 flex-col gap-space-md">
        <section className={cn(CARTE, "flex flex-col gap-space-md p-space-lg")}>
          <header className="flex flex-wrap items-start justify-between gap-space-sm">
            <div>
              <span className="flex flex-wrap gap-space-xs">
                <Ref>{violation.id}</Ref>
                <Pastille ton="danger-soft">
                  {t(violation.qualification)}
                </Pastille>
              </span>
              <h2 className="mt-1 text-headline-sm font-semibold text-ink">
                {t("Plan de réponse")}
              </h2>
              <p className="text-body-sm text-on-surface-variant">
                {t(violation.description)}
              </p>
            </div>
            <span className="text-label-sm text-on-surface-variant tabular">
              {t("{n} étapes sur {total}", {
                n: faites,
                total: violation.checklist.length,
              })}
            </span>
          </header>
          <Progression
            pct={(faites / violation.checklist.length) * 100}
            ton="danger"
          />
          <ul className="flex flex-col gap-space-sm">
            {violation.checklist.map((e) => (
              <li
                key={e.libelle}
                className={cn(
                  "flex items-center gap-space-sm rounded-xl px-space-md py-space-sm text-body-sm",
                  e.faite
                    ? "bg-surface-container-low"
                    : "bg-danger-tint font-semibold",
                )}
              >
                <span
                  className={cn(
                    "material-symbols-outlined text-icon-md",
                    e.faite ? "text-success" : "text-danger",
                  )}
                >
                  {e.faite ? "check_circle" : "pending"}
                </span>
                <span className="flex-1 text-ink">{t(e.libelle)}</span>
                <span className="text-label-sm font-normal text-on-surface-variant">
                  {e.horodatage ? t(e.horodatage) : t("À faire")}
                </span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap justify-end gap-space-sm">
            <Action
              icone="description"
              toast="Brouillon de notification ouvert"
              detail="Le formulaire de l’autorité est prérempli avec les éléments du dossier."
              ton="info"
            >
              Préparer la notification
            </Action>
            <Action
              variante="danger"
              icone="send"
              toast="Notification envoyée"
              detail="L’accusé de réception de l’autorité sera joint au dossier."
              ton="warning"
            >
              Notifier l’autorité
            </Action>
          </div>
        </section>
        <TableSuivi
          titre="Violations closes"
          colonnes={[
            { libelle: "Violation" },
            { libelle: "Personnes concernées", droite: true },
            { libelle: "Notification" },
            { libelle: "Close le" },
          ]}
          vide="Aucune violation close."
          lignes={donnees.violationsCloses.map((v) => ({
            cle: v.ref,
            cellules: [
              <Cellule key="v" reference={v.ref} titre={v.titre} />,
              <span key="p" className="tabular">
                {t(v.personnes)}
              </span>,
              <span key="n" className="text-label-sm">
                {t(v.notification)}
              </span>,
              <span key="c" className="tabular">
                {t(v.closeLe)}
              </span>,
            ],
          }))}
        />
      </div>
      <PanneauDetail label="Chronologie">
        <Lab>Chronologie</Lab>
        <Chronologie
          etapes={donnees.chronologie.map((c) => ({
            titre: c.quoi,
            detail: c.quand,
            etat: c.avenir ? "a-venir" : c.alerte ? "alerte" : "fait",
          }))}
        />
      </PanneauDetail>
    </div>
  );
}

/* ------------------------------------------------ Sous-traitants & transferts */

export function SousTraitants({ donnees }: { donnees: OngletsViePrivee }) {
  const t = useT();
  const [filtre, setFiltre] = useState("tous");
  const regle = (f: string, s: OngletsViePrivee["sousTraitants"][number]) =>
    f === "tous" ||
    (f === "hors"
      ? !s.localisation.startsWith("Sénégal")
      : s.tonContrat === "danger-soft" || s.tonTransfert === "danger-soft");
  const liste = donnees.sousTraitants.filter((s) => regle(filtre, s));
  return (
    <div className="flex flex-col gap-space-md">
      <PucesFiltre
        label={t("Filtrer les sous-traitants")}
        actif={filtre}
        choisir={setFiltre}
        options={[
          { id: "tous", libelle: "Tous", n: donnees.sousTraitants.length },
          {
            id: "hors",
            libelle: "Transferts hors pays",
            n: donnees.sousTraitants.filter((s) => regle("hors", s)).length,
          },
          {
            id: "manques",
            libelle: "À régulariser",
            n: donnees.sousTraitants.filter((s) => regle("manques", s)).length,
          },
        ]}
      />
      <TableSuivi
        colonnes={[
          { libelle: "Sous-traitant" },
          { libelle: "Traitements" },
          { libelle: "Contrat de sous-traitance" },
          { libelle: "Localisation" },
          { libelle: "Encadrement du transfert" },
          { libelle: "Fiche tiers" },
        ]}
        vide="Aucun sous-traitant ne correspond."
        lignes={liste.map((s) => ({
          cle: s.nom,
          alerte:
            s.tonContrat === "danger-soft" || s.tonTransfert === "danger-soft",
          cellules: [
            <Cellule key="n" titre={s.nom} sous={t(s.role)} />,
            <span key="t" className="text-label-sm">
              {t(s.traitements)}
            </span>,
            <Pastille key="c" ton={s.tonContrat}>
              {t(s.contrat)}
            </Pastille>,
            t(s.localisation),
            <Pastille key="x" ton={s.tonTransfert}>
              {t(s.transfert)}
            </Pastille>,
            <Link
              key="f"
              href="/tiers"
              className="font-mono text-label-sm text-primary hover:underline"
            >
              {s.tiers}
            </Link>,
          ],
        }))}
      />
    </div>
  );
}

/* --------------------------------------------------------------- Consentements */

export function Consentements({ donnees }: { donnees: OngletsViePrivee }) {
  const t = useT();
  return (
    <div className="flex flex-col gap-space-md">
      <div className="grid gap-space-md sm:grid-cols-2 xl:grid-cols-4">
        {donnees.consentements.map((c) => (
          <section
            key={c.finalite}
            className={cn(CARTE, "flex flex-col gap-space-sm p-space-lg")}
          >
            <span className="text-label-sm font-semibold text-on-surface-variant">
              {t(c.finalite)}
            </span>
            <span className="text-headline-md font-semibold text-ink tabular">
              {c.taux} %
            </span>
            <Progression
              pct={c.taux}
              ton={c.taux < 40 ? "warning" : "forest"}
            />
            <span className="text-label-sm text-on-surface-variant">
              {t(c.detail)}
            </span>
          </section>
        ))}
      </div>
      <TableSuivi
        titre="Mentions d’information"
        actionsTitre={
          <Action
            icone="add"
            toast="Nouvelle version"
            detail="La version en vigueur reste publiée jusqu’à la validation de la nouvelle."
            ton="info"
          >
            Nouvelle version
          </Action>
        }
        colonnes={[
          { libelle: "Mention" },
          { libelle: "Canal" },
          { libelle: "Version" },
          { libelle: "Publiée le" },
          { libelle: "Statut" },
        ]}
        vide="Aucune mention publiée."
        lignes={donnees.mentions.map((m) => ({
          cle: m.titre,
          cellules: [
            <span key="t" className="font-semibold text-ink">
              {t(m.titre)}
            </span>,
            t(m.canal),
            <span key="v" className="font-mono text-label-sm">
              {m.version}
            </span>,
            <span key="p" className="tabular">
              {t(m.publieeLe)}
            </span>,
            <Pastille key="s" ton={m.ton}>
              {t(m.statut)}
            </Pastille>,
          ],
        }))}
      />
      <Encadre icone="history" ton="neutre">
        {t(
          "Chaque consentement est conservé avec la version de la mention présentée à la personne, pour pouvoir le prouver.",
        )}
      </Encadre>
    </div>
  );
}
