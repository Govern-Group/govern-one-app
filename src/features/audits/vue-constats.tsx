"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import type { AuditApi, ConstatAudit } from "@/lib/api/audit-reel";
import { Op } from "@/features/commun/operation-champs";
import { Vide } from "@/features/commun/blocs-module";
import { CARTE_G, Indicateur, LIEN_G, PremiersPas, PucesFiltre } from "@/features/gouvernance/elements-api";
import { CarteAnneau, Recherche } from "@/features/controle-interne/elements-ci";
import { Avatar, ecart, grave, GRAVITE, jourFr, ORDRE_GRAVITE, PastilleGravite, Segments } from "./elements-audit";
import { operationAudit } from "./actions-audit";
import { useT } from "@/i18n/client";

type Filtre = "tous" | "attente" | "desaccords" | "brouillons";
const ETAPES = ["Brouillon", "Envoyé à l’audité", "Réponse reçue", "Position de l’audit"];
const brouillon = (c: ConstatAudit) => c.statut === "draft";
const desaccord = (c: ConstatAudit) => (c.accord === "disagree" || c.accord === "partially") && !c.position;
const enAttente = (c: ConstatAudit) => !brouillon(c) && !c.accord;
const termine = (c: ConstatAudit) => c.accord === "agree" || !!c.position;
/** Étape du contradictoire atteinte (1 à 4). */
const etape = (c: ConstatAudit) => (brouillon(c) ? 1 : !c.accord ? 2 : c.position || c.accord === "agree" ? 4 : 3);
const REPONSE: Record<string, { libelle: string; icone: string; classe: string }> = {
  agree: { libelle: "Accord", icone: "check_circle", classe: "bg-success-tint text-success" },
  partially: { libelle: "Accord partiel", icone: "rule", classe: "bg-warning-tint text-warning" },
  disagree: { libelle: "Désaccord", icone: "forum", classe: "bg-danger-tint text-danger" },
};

export function ConstatsApi({ donnees }: { donnees: AuditApi }) {
  const t = useT();
  const { constats, aujourdhui } = donnees;
  const [filtre, setFiltre] = useState<Filtre>("tous");
  const [q, setQ] = useState("");

  if (!constats.length)
    return (
      <PremiersPas
        icone="rule"
        titre="Aucun constat formalisé"
        texte="Les constats naissent des feuilles de travail d’une mission. Envoyés à l’audité, ils passent par le contradictoire avant le rapport."
        etapes={[
          ["Formaliser", "Critère, condition, cause, effet."],
          ["Envoyer", "À l’audité, avec une échéance."],
          ["Recueillir", "Accord, accord partiel, désaccord."],
          ["Prendre position", "En cas de désaccord."],
        ]}
        action={
          <Link href="/audits/missions" className={LIEN_G}>
            {t("Voir les missions")}
            <span className="material-symbols-outlined text-icon-sm">arrow_forward</span>
          </Link>
        }
      />
    );

  const retard = (c: ConstatAudit) => enAttente(c) && !!c.echeance && ecart(c.echeance, aujourdhui) < 0;
  const envoyes = constats.filter((c) => !brouillon(c));
  const m = q.trim().toLowerCase();
  const visibles = constats
    .filter((c) => {
      if (filtre === "attente" && !enAttente(c)) return false;
      if (filtre === "desaccords" && !desaccord(c)) return false;
      if (filtre === "brouillons" && !brouillon(c)) return false;
      return !m || [c.titre, c.reference, c.mission, c.audite].some((v) => v.toLowerCase().includes(m));
    })
    .sort((a, b) => ORDRE_GRAVITE.indexOf(a.gravite) - ORDRE_GRAVITE.indexOf(b.gravite));

  return (
    <>
      <div className="grid gap-space-md sm:grid-cols-2 xl:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <CarteAnneau
          pct={envoyes.length ? (envoyes.filter(termine).length / envoyes.length) * 100 : null}
          titre="Contradictoire terminé"
          detail={t("{a} constat(s) sur {b} envoyés", { a: envoyes.filter(termine).length, b: envoyes.length })}
        />
        <Indicateur icone="error" valeur={constats.filter((c) => grave(c.gravite)).length} libelle="Critiques ou élevés" ton="danger" />
        <Indicateur icone="schedule" valeur={constats.filter(retard).length} libelle="Réponses en retard" ton="warning" />
        <Indicateur icone="forum" valeur={constats.filter(desaccord).length} libelle="Désaccords sans position" ton="info" />
      </div>

      <section className={cn(CARTE_G, "overflow-hidden")}>
        <div className="flex flex-wrap items-center gap-space-sm px-space-lg py-space-md">
          <PucesFiltre<Filtre>
            label={t("Filtrer les constats")}
            actif={filtre}
            choisir={setFiltre}
            options={[
              { id: "tous", libelle: "Tous", n: constats.length },
              { id: "attente", libelle: "Attente de réponse", n: constats.filter(enAttente).length },
              { id: "desaccords", libelle: "Désaccords", n: constats.filter(desaccord).length },
              { id: "brouillons", libelle: "Brouillons", n: constats.filter(brouillon).length },
            ]}
          />
          <span className="flex-1" />
          <Recherche valeur={q} changer={setQ} placeholder="Constat, mission, audité…" />
        </div>
        {visibles.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px]">
              <thead>
                <tr className="bg-surface-container-low text-left text-label-sm uppercase tracking-wide text-on-surface-variant">
                  <th className="px-space-md py-space-sm font-semibold">{t("Constat")}</th>
                  <th className="px-space-md py-space-sm font-semibold">{t("Audité")}</th>
                  <th className="w-56 px-space-md py-space-sm font-semibold">{t("Contradictoire")}</th>
                  <th className="px-space-md py-space-sm font-semibold">{t("Réponse de l’audité")}</th>
                  <th className="px-space-md py-space-sm font-semibold">{t("Échéance")}</th>
                  <th className="w-40" />
                </tr>
              </thead>
              <tbody>
                {visibles.map((c) => {
                  const n = etape(c);
                  const r = REPONSE[c.accord];
                  const enRetard = retard(c);
                  return (
                    <tr key={c.id} className="border-t border-line/60 text-body-sm">
                      <td className={cn("border-l-4 px-space-md py-space-sm", (GRAVITE[c.gravite] ?? GRAVITE.low).bord)}>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <PastilleGravite v={c.gravite} />
                          <span className="font-semibold text-ink">{c.titre}</span>
                        </div>
                        <p className="mt-0.5 text-label-sm text-on-surface-variant">
                          {c.reference && <span className="tabular">{c.reference} · </span>}
                          {c.mission}
                        </p>
                      </td>
                      <td className="px-space-md py-space-sm">
                        {c.audite ? (
                          <span className="flex items-center gap-space-xs">
                            <Avatar nom={c.audite} petit />
                            <span className="text-ink">{c.audite}</span>
                          </span>
                        ) : (
                          "–"
                        )}
                      </td>
                      <td className="px-space-md py-space-sm">
                        <Segments n={n} total={4} termine={termine(c)} />
                        <p className="mt-1 text-label-sm text-ink">{t(ETAPES[n - 1])}</p>
                      </td>
                      <td className="px-space-md py-space-sm">
                        {r ? (
                          <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-label-sm font-semibold", r.classe)}>
                            <span className="material-symbols-outlined text-regular">{r.icone}</span>
                            {t(r.libelle)}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm font-semibold text-on-surface-variant">
                            <span className="material-symbols-outlined text-regular">{brouillon(c) ? "edit_note" : "hourglass_top"}</span>
                            {t(brouillon(c) ? "Non envoyé" : "En attente")}
                          </span>
                        )}
                      </td>
                      <td className={cn("tabular whitespace-nowrap px-space-md py-space-sm", enRetard ? "font-bold text-danger" : "text-on-surface-variant")}>{jourFr(c.echeance)}</td>
                      <td className="px-space-md py-space-sm text-right">
                        {brouillon(c) ? (
                          <Op op="constat-envoyer" titre="Envoyer le constat à l’audité" bouton="Envoyer" icone="send" petit action={operationAudit} caches={{ id: c.id }} envoi="Envoyer" />
                        ) : desaccord(c) ? (
                          <Op
                            op="constat-position"
                            titre="Position de l’audit"
                            bouton="Prendre position"
                            icone="gavel"
                            petit
                            description="La position de l’audit figure au rapport à côté de la réponse de l’audité."
                            envoi="Enregistrer la position"
                            action={operationAudit}
                            caches={{ id: c.id }}
                            champs={[{ nom: "text", label: "Position", type: "zone", motif: true, requis: true }]}
                          />
                        ) : (
                          <Link href={`/audits/missions?mission=${c.missionId}`} className={LIEN_G}>
                            {t("Mission")}
                            <span className="material-symbols-outlined text-icon-sm">chevron_right</span>
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-space-lg pb-space-lg">
            <Vide>{t("Aucun constat dans cette catégorie.")}</Vide>
          </div>
        )}
      </section>
    </>
  );
}
