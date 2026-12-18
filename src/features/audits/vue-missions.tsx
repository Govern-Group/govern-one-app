"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { cn } from "@/lib/cn";
import type { Brut } from "@/lib/api/brut";
import type { AuditApi, MissionAudit } from "@/lib/api/audit-reel";
import { Op } from "@/features/commun/operation-champs";
import { Vide } from "@/features/commun/blocs-module";
import { CARTE_G, Indicateur, PremiersPas, PucesFiltre } from "@/features/gouvernance/elements-api";
import { CarteAnneau, Recherche } from "@/features/controle-interne/elements-ci";
import { Avatar, ETAPES_MISSION, etapeMission, jourFr, ROLES, Segments } from "./elements-audit";
import { DetailMission } from "./vue-audit-api";
import { lireMissionAudit, operationAudit } from "./actions-audit";
import { useT } from "@/i18n/client";

type Filtre = "en-cours" | "preparation" | "terrain" | "rapport" | "closes";
const ouverte = (m: MissionAudit) => m.statut !== "closed" && m.statut !== "cancelled";
const enRetard = (m: MissionAudit, aujourdhui: string) => ouverte(m) && !!m.fin && m.fin < aujourdhui;

/** Ouvrir une mission, rattachée à un sujet du programme ou justifiée hors programme. */
export function OuvrirMission({ donnees, sujet, principal = true, bouton }: { donnees: AuditApi; sujet?: string; principal?: boolean; bouton?: string }) {
  const { annee, programme, entites, personnes } = donnees;
  return (
    <Op
      op="mission-ouvrir"
      titre="Ouvrir une mission"
      bouton={bouton ?? "Ouvrir une mission"}
      icone="add"
      principal={principal}
      envoi="Ouvrir la mission"
      action={operationAudit}
      etapes={[
        {
          id: "cadre",
          label: "Cadre",
          description: "Le sujet du programme, l’entité auditée et la période.",
          champs: [
            {
              nom: "programItemKey",
              label: "Sujet du programme",
              type: "choix",
              defaut: sujet ?? "",
              options: [{ value: "", label: "Hors programme" }, ...(programme?.sujets ?? []).map((s) => ({ value: s.cle, label: s.titre }))],
            },
            { nom: "title", label: "Intitulé", requis: true, defaut: programme?.sujets.find((s) => s.cle === sujet)?.titre },
            { nom: "entityIds", label: "Entité auditée", type: "choix", requis: true, options: [{ value: "", label: "Choisir" }, ...entites.map((e) => ({ value: e.id, label: e.nom }))] },
            { nom: "startDate", label: "Début", type: "date", requis: true, demi: true },
            { nom: "endDate", label: "Fin", type: "date", requis: true, demi: true },
          ],
        },
        {
          id: "perimetre",
          label: "Périmètre",
          description: "Ce que la mission vérifie, et le délai laissé aux audités pour répondre.",
          champs: [
            { nom: "objectives", label: "Objectifs", type: "zone", requis: true },
            { nom: "scope", label: "Périmètre", type: "zone", requis: true },
            { nom: "auditees", label: "Audité principal", type: "choix", options: [{ value: "", label: "Plus tard" }, ...personnes.map((p) => ({ value: p.id, label: p.nom }))] },
            { nom: "responseDays", label: "Délai de réponse des audités (jours)", type: "nombre", defaut: "15", demi: true },
            { nom: "programYear", label: "Année du programme", type: "nombre", defaut: annee, demi: true },
            { nom: "reason", label: "Justification hors programme", type: "zone", aide: "Requise si la mission n’est rattachée à aucun sujet." },
          ],
        },
      ]}
    />
  );
}

export function ActionsMissions({ donnees }: { donnees: AuditApi }) {
  return <OuvrirMission donnees={donnees} />;
}

export function MissionsApi({ donnees }: { donnees: AuditApi }) {
  const t = useT();
  const params = useSearchParams();
  const { missions, aujourdhui, personnes } = donnees;
  const [filtre, setFiltre] = useState<Filtre>("en-cours");
  const [q, setQ] = useState("");
  const [choisie, setChoisie] = useState<string>(() => params.get("mission") ?? missions.find(ouverte)?.id ?? missions[0]?.id ?? "");
  // Arrivée depuis le programme ou un constat (`?mission=`) : la fiche de la mission s’ouvre.
  const [ouverteFiche, setOuverteFiche] = useState<MissionAudit | null>(() => missions.find((x) => x.id === params.get("mission")) ?? null);
  const [detail, setDetail] = useState<{ donnees?: Brut; erreur?: string } | null>(null);
  const [, lire] = useTransition();
  const ouvrir = (m: MissionAudit) => {
    setOuverteFiche(m);
    setDetail(null);
    lire(async () => setDetail(await lireMissionAudit(m.id)));
  };
  useEffect(() => {
    const id = ouverteFiche?.id;
    if (id) lire(async () => setDetail(await lireMissionAudit(id)));
    // Lecture initiale seulement : les ouvertures suivantes passent par ouvrir().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!missions.length)
    return (
      <PremiersPas
        icone="travel_explore"
        titre="Aucune mission ouverte"
        texte="Une mission s’ouvre à partir d’un sujet du programme approuvé, ou hors programme avec un motif. Affectez ensuite l’équipe et les audités."
        etapes={[
          ["Ouvrir", "Depuis un sujet du programme."],
          ["Constituer l’équipe", "Indépendance déclarée par chacun."],
          ["Travailler", "Feuilles, demandes, constats."],
          ["Émettre le rapport", "Scellé, puis diffusé."],
        ]}
        action={<OuvrirMission donnees={donnees} />}
      />
    );

  const enCours = missions.filter(ouverte);
  const parEtape = (n: number) => enCours.filter((m) => etapeMission(m.statut) === n);
  const m = q.trim().toLowerCase();
  const visibles = missions.filter((x) => {
    if (filtre === "en-cours" && !ouverte(x)) return false;
    if (filtre === "preparation" && (!ouverte(x) || etapeMission(x.statut) !== 1)) return false;
    if (filtre === "terrain" && (!ouverte(x) || etapeMission(x.statut) !== 2)) return false;
    if (filtre === "rapport" && (!ouverte(x) || etapeMission(x.statut) !== 3)) return false;
    if (filtre === "closes" && ouverte(x)) return false;
    return !m || [x.titre, x.reference, ...x.entites, ...x.equipe.map((e) => e.nom)].some((v) => v.toLowerCase().includes(m));
  });
  const apercu = missions.find((x) => x.id === choisie) ?? visibles[0];
  const dansLesDelais = enCours.filter((x) => !enRetard(x, aujourdhui)).length;

  return (
    <>
      <div className="grid gap-space-md sm:grid-cols-2 xl:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <CarteAnneau
          pct={enCours.length ? (dansLesDelais / enCours.length) * 100 : null}
          titre="Missions dans les délais"
          detail={t("{a} sur {b} en cours", { a: dansLesDelais, b: enCours.length })}
        />
        <Indicateur icone="travel_explore" valeur={enCours.length} libelle="Missions en cours" ton="info" />
        <Indicateur icone="help" valeur={enCours.reduce((a, x) => a + x.demandesOuvertes, 0)} libelle="Demandes d’information ouvertes" ton="warning" />
        <Indicateur icone="rule" valeur={enCours.reduce((a, x) => a + x.constats, 0)} libelle="Constats formalisés" ton="danger" />
      </div>

      <div className="grid items-start gap-space-md xl:grid-cols-[minmax(0,1fr)_380px]">
        <section className={cn(CARTE_G, "overflow-hidden")}>
          <div className="flex flex-wrap items-center gap-space-sm px-space-lg py-space-md">
            <PucesFiltre<Filtre>
              label={t("Filtrer les missions")}
              actif={filtre}
              choisir={setFiltre}
              options={[
                { id: "en-cours", libelle: "En cours", n: enCours.length },
                { id: "preparation", libelle: "Préparation", n: parEtape(1).length },
                { id: "terrain", libelle: "Terrain", n: parEtape(2).length },
                { id: "rapport", libelle: "Rapport", n: parEtape(3).length },
                { id: "closes", libelle: "Clôturées", n: missions.length - enCours.length },
              ]}
            />
            <span className="flex-1" />
            <Recherche valeur={q} changer={setQ} placeholder="Mission, entité, auditeur…" />
          </div>
          {visibles.length ? (
            <ul>
              {visibles.map((x) => {
                const n = etapeMission(x.statut);
                const retard = enRetard(x, aujourdhui);
                const actif = apercu?.id === x.id;
                return (
                  <li key={x.id}>
                    <button
                      type="button"
                      onClick={() => setChoisie(x.id)}
                      aria-pressed={actif}
                      className={cn(
                        "flex w-full flex-wrap items-center gap-space-md border-l-4 border-t border-t-line/60 px-space-lg py-space-md text-left hover:bg-surface-container-low",
                        actif ? "border-l-info bg-info-tint/40" : "border-l-transparent",
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-center gap-space-xs text-label-sm text-on-surface-variant">
                          <span className="tabular">{x.reference}</span>
                          {retard && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-danger-tint px-2 py-0.5 font-semibold text-danger">
                              <span className="material-symbols-outlined text-compact">schedule</span>
                              {t("Échéance dépassée")}
                            </span>
                          )}
                        </p>
                        <p className="mt-0.5 text-body-md font-semibold text-ink">{x.titre}</p>
                        <p className="text-label-sm text-on-surface-variant">
                          {x.entites.join(", ") || "–"} · <span className="tabular">{[jourFr(x.debut), jourFr(x.fin)].join(" → ")}</span>
                        </p>
                      </div>
                      <div className="w-52 shrink-0">
                        <Segments n={x.statut === "closed" ? 4 : n} total={4} termine={x.statut === "closed"} />
                        <p className="mt-1 flex justify-between text-label-sm">
                          <span className={cn("font-semibold", x.statut === "cancelled" ? "text-on-surface-variant" : "text-info")}>
                            {t(x.statut === "cancelled" ? "Annulée" : ETAPES_MISSION[n - 1])}
                          </span>
                          <span className="tabular text-on-surface-variant">{t("{n} constat(s)", { n: x.constats })}</span>
                        </p>
                      </div>
                      <span className="flex w-20 shrink-0 pl-1.5">
                        {x.equipe.slice(0, 3).map((e) => (
                          <Avatar key={e.id || e.nom} nom={e.nom} className="-ml-1.5" />
                        ))}
                      </span>
                      <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">chevron_right</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-space-lg pb-space-lg">
              <Vide>{t("Aucune mission dans cette catégorie.")}</Vide>
            </div>
          )}
        </section>

        {apercu && <Apercu mission={apercu} ouvrir={() => ouvrir(apercu)} />}
      </div>

      <DetailMission mission={ouverteFiche} detail={detail} personnes={personnes} onClose={() => setOuverteFiche(null)} />
    </>
  );
}

/** Aperçu de la mission choisie : ce qui manque pour l’étape suivante, compteurs, équipe. */
function Apercu({ mission: x, ouvrir }: { mission: MissionAudit; ouvrir: () => void }) {
  const t = useT();
  const n = etapeMission(x.statut);
  const ouverteM = ouverte(x);
  const sansDeclaration = x.equipe.filter((e) => e.independant === null);
  const manque = [...x.manque.map((m) => t(m)), ...(sansDeclaration.length ? [t("la déclaration d’indépendance de {noms}", { noms: sansDeclaration.map((e) => e.nom).join(", ") })] : [])];
  return (
    <aside className={cn(CARTE_G, "flex flex-col gap-space-lg p-space-lg xl:sticky xl:top-space-lg")}>
      <div>
        <p className="flex items-center gap-space-xs text-label-sm text-on-surface-variant">
          <span className="tabular">{x.reference}</span>
          <span className="rounded-full bg-info-tint px-2 py-0.5 font-semibold text-info">{t(x.statut === "cancelled" ? "Annulée" : x.statut === "closed" ? "Clôturée" : ETAPES_MISSION[n - 1])}</span>
        </p>
        <h2 className="mt-space-xs text-body-lg font-semibold leading-snug text-ink">{x.titre}</h2>
        <p className="text-label-sm text-on-surface-variant">
          {x.entites.join(", ") || "–"} · <span className="tabular">{[jourFr(x.debut), jourFr(x.fin)].join(" → ")}</span>
        </p>
      </div>

      {ouverteM && n < 4 && (
        <div className={cn("rounded-xl border p-space-md", manque.length ? "border-warning/30 bg-warning-tint" : "border-success/30 bg-success-tint")}>
          <p className={cn("flex items-center gap-1.5 text-body-sm font-semibold", manque.length ? "text-warning" : "text-success")}>
            <span className="material-symbols-outlined text-icon-sm">{manque.length ? "lock_clock" : "lock_open"}</span>
            {manque.length ? t("Pour passer à l’étape « {e} », il manque :", { e: t(ETAPES_MISSION[n]) }) : t("Rien ne bloque le passage à l’étape « {e} ».", { e: t(ETAPES_MISSION[n]) })}
          </p>
          {manque.length > 0 && (
            <ul className="mt-space-xs flex list-disc flex-col gap-0.5 pl-space-lg text-label-sm text-warning">
              {manque.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="grid grid-cols-3 gap-space-xs">
        {[
          [x.demandesOuvertes, "Demandes ouvertes"],
          [x.constats, "Constats"],
          [x.equipe.length, "Membres d’équipe"],
        ].map(([v, l]) => (
          <div key={String(l)} className="rounded-xl bg-surface-container-low px-space-sm py-space-sm">
            <p className="tabular text-headline-sm font-bold text-ink">{v}</p>
            <p className="text-label-sm text-on-surface-variant">{t(String(l))}</p>
          </div>
        ))}
      </div>

      <section>
        <h3 className="text-label-sm font-semibold uppercase tracking-wide text-on-surface-variant">{t("Équipe")}</h3>
        {x.equipe.length ? (
          <ul className="mt-space-sm flex flex-col gap-space-sm">
            {x.equipe.map((e) => (
              <li key={e.id || e.nom} className="flex items-center gap-space-sm">
                <Avatar nom={e.nom} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-body-sm font-semibold text-ink">{e.nom}</p>
                  <p className="text-label-sm text-on-surface-variant">
                    {t(ROLES[e.role] ?? e.role)}
                    {e.jours !== null && <span className="tabular"> · {t("{n} j", { n: e.jours })}</span>}
                  </p>
                </div>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-label-sm font-semibold",
                    e.independant === true ? "bg-success-tint text-success" : e.independant === false ? "bg-danger-tint text-danger" : "bg-warning-tint text-warning",
                  )}
                >
                  <span className="material-symbols-outlined text-compact">{e.independant === true ? "verified_user" : e.independant === false ? "block" : "hourglass_top"}</span>
                  {t(e.independant === true ? "Indépendant" : e.independant === false ? "Conflit" : "À déclarer")}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-space-xs text-body-sm text-on-surface-variant">{t("Aucun membre affecté.")}</p>
        )}
      </section>

      <div className="flex flex-wrap gap-space-sm">
        <button
          type="button"
          onClick={ouvrir}
          className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-line bg-surface-container-lowest px-space-md text-body-sm font-semibold text-ink hover:bg-surface-container-low"
        >
          <span className="material-symbols-outlined text-icon-sm">open_in_new</span>
          {t("Ouvrir la mission")}
        </button>
        {ouverteM && n < 4 && (
          <Op
            op="mission-avancer"
            titre="Passer à l’étape suivante"
            bouton="Étape suivante"
            icone="arrow_forward"
            principal
            envoi="Passer à l’étape suivante"
            action={operationAudit}
            caches={{ id: x.id }}
            champs={[{ nom: "reason", label: "Motif", type: "zone", motif: true, requis: true }]}
          />
        )}
      </div>
    </aside>
  );
}
