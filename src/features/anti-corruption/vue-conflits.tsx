"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import type { Conflit, EthiqueApi } from "@/lib/api/ethique-reel";
import { Op } from "@/features/commun/operation-champs";
import { CARTE_G, Indicateur, PremiersPas, PucesFiltre, TITRE_G } from "@/features/gouvernance/elements-api";
import { CarteAnneau, Recherche } from "@/features/controle-interne/elements-ci";
import { Avatar } from "@/features/audits/elements-audit";
import { jourFr, NATURES_CONFLIT, NIVEAUX_CONFLIT, Pastille } from "./elements-ethique";
import { operationEthique } from "./actions-ethique";
import { useT } from "@/i18n/client";

type Filtre = "en-cours" | "a-qualifier" | "averes" | "termines";
const aQualifier = (c: Conflit) => !c.finLe && !c.niveau;

export function DeclarerConflit({ donnees, principal = true }: { donnees: EthiqueApi; principal?: boolean }) {
  return (
    <Op
      op="conflit-declarer"
      titre="Déclarer un conflit d’intérêts"
      bouton="Déclarer un conflit"
      icone="balance"
      principal={principal}
      description="Votre déclaration est transmise à la conformité, qui la qualifie et fixe les mesures."
      action={operationEthique}
      champs={[
        { nom: "nature", label: "Nature du lien", type: "cartes", requis: true, options: NATURES_CONFLIT.slice(0, 4) },
        { nom: "counterparty", label: "Contrepartie", aide: "Personne ou organisation concernée." },
        { nom: "entityId", label: "Entité", type: "choix", options: donnees.entites.map((e) => ({ value: e.id, label: e.nom })), defaut: donnees.entiteId, requis: true },
        { nom: "description", label: "Description", type: "zone", requis: true, aide: "Le lien, depuis quand, et les décisions qu’il peut toucher." },
      ]}
      envoi="Déclarer"
    />
  );
}

function Jalons({ c }: { c: Conflit }) {
  const t = useT();
  const atteint = [true, !!c.niveau, !!c.finLe];
  const dates = [c.declareLe, c.qualifieLe, c.finLe];
  return (
    <ol className="flex flex-wrap items-center gap-space-xs text-label-sm">
      {["Déclaré", "Qualifié", "Terminé"].map((l, i) => (
        <li key={l} className={cn("flex items-center gap-1", atteint[i] ? "text-ink" : "text-outline")}>
          <span className={cn("h-2 w-2 rounded-full", atteint[i] ? "bg-forest-secondary" : "bg-outline-variant")} />
          {t(l)}
          {atteint[i] && dates[i] && <span className="tabular text-on-surface-variant">{jourFr(dates[i])}</span>}
          {i < 2 && <span className="material-symbols-outlined text-icon-xs text-outline-variant">chevron_right</span>}
        </li>
      ))}
    </ol>
  );
}

function CarteConflit({ c }: { c: Conflit }) {
  const t = useT();
  const nature = NATURES_CONFLIT.find((n) => n.value === c.nature);
  const bord = c.finLe
    ? "border-l-outline-variant"
    : c.niveau === "actual"
      ? "border-l-danger"
      : c.niveau === "potential"
        ? "border-l-warning"
        : c.niveau === "none"
          ? "border-l-success"
          : "border-l-outline";
  const recusation = [...c.tiersRecuses.map((x) => ["storefront", x]), ...c.motsCles.map((x) => ["sell", x])];
  return (
    <li className={cn(CARTE_G, "border-l-4 p-space-lg", bord)}>
      <div className="flex flex-wrap items-center gap-space-sm">
        <Avatar nom={c.declarant || "?"} />
        <p className="min-w-0 flex-1">
          <span className="block text-body-sm font-semibold text-ink">{c.declarant || t("Déclarant")}</span>
          {c.reference && <span className="tabular text-label-sm text-on-surface-variant">{c.reference}</span>}
        </p>
        {nature && (
          <span className="inline-flex items-center gap-1 rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm font-semibold text-on-surface-variant">
            <span className="material-symbols-outlined text-regular">{nature.icone}</span>
            {t(nature.label)}
          </span>
        )}
        {c.finLe ? (
          <span className="rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm font-semibold text-on-surface-variant">{t("Terminé")}</span>
        ) : c.niveau ? (
          <Pastille table={NIVEAUX_CONFLIT} v={c.niveau} />
        ) : (
          <span className="rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm font-semibold text-on-surface-variant">{t("À qualifier")}</span>
        )}
      </div>
      <p className="mt-space-sm text-body-sm leading-relaxed">
        {c.contrepartie && <span className="font-semibold text-ink">{c.contrepartie} · </span>}
        <span className="text-on-surface-variant">{c.description}</span>
      </p>
      <div className="mt-space-sm grid gap-space-sm md:grid-cols-2">
        <div className="rounded-lg bg-surface-container-low p-space-sm">
          <p className="text-label-sm font-semibold uppercase tracking-wide text-outline">{t("Mesures")}</p>
          <p className="mt-0.5 text-body-sm text-ink">{c.mesures || t("Fixées lors de la qualification.")}</p>
        </div>
        <div className="rounded-lg bg-surface-container-low p-space-sm">
          <p className="text-label-sm font-semibold uppercase tracking-wide text-outline">{t("Récusation")}</p>
          <p className="mt-1 flex flex-wrap gap-1">
            {recusation.length ? (
              recusation.map(([i, l]) => (
                <span key={`${i}-${l}`} className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-container-lowest px-2 py-0.5 text-label-sm text-on-surface-variant">
                  <span className="material-symbols-outlined text-compact">{i}</span>
                  {l}
                </span>
              ))
            ) : (
              <span className="text-body-sm text-on-surface-variant">{t("Aucune")}</span>
            )}
          </p>
        </div>
      </div>
      <div className="mt-space-sm flex flex-wrap items-center gap-space-sm">
        <Jalons c={c} />
        <span className="flex-1" />
        {!c.finLe && (
          <>
            <Op
              op="conflit-qualifier"
              titre="Qualifier le conflit"
              bouton={c.niveau ? "Requalifier" : "Qualifier"}
              icone="rule"
              petit
              principal={!c.niveau}
              description="La récusation écarte la personne des dossiers qui mentionnent ces tiers ou ces mots-clés."
              action={operationEthique}
              caches={{ id: c.id }}
              champs={[
                {
                  nom: "level",
                  label: "Niveau",
                  type: "cartes",
                  requis: true,
                  defaut: c.niveau || undefined,
                  options: [
                    { value: "potential", label: "Potentiel", icone: "gpp_maybe", description: "Mesures de vigilance." },
                    { value: "actual", label: "Avéré", icone: "gpp_bad", description: "Mesures et récusation." },
                    { value: "none", label: "Aucun conflit", icone: "gpp_good", description: "Le lien est sans effet." },
                  ],
                },
                { nom: "measures", label: "Mesures", type: "zone", requis: true, defaut: c.mesures },
                { nom: "tiers", label: "Récusation : tiers", aide: "Séparés par des virgules.", defaut: c.tiersRecuses.join(", "), demi: true },
                { nom: "motsCles", label: "Récusation : mots-clés", aide: "Séparés par des virgules.", defaut: c.motsCles.join(", "), demi: true },
              ]}
            />
            {c.niveau && (
              <Op
                op="conflit-terminer"
                titre="Fin de la situation de conflit"
                bouton="Terminer"
                icone="event_busy"
                petit
                action={operationEthique}
                caches={{ id: c.id }}
                champs={[{ nom: "endedAt", label: "Date de fin", type: "date", requis: true }]}
              />
            )}
          </>
        )}
      </div>
    </li>
  );
}

export function ConflitsApi({ donnees }: { donnees: EthiqueApi }) {
  const t = useT();
  const { conflits } = donnees;
  const [filtre, setFiltre] = useState<Filtre>("en-cours");
  const [q, setQ] = useState("");

  if (!conflits.length)
    return (
      <PremiersPas
        icone="balance"
        titre="Aucun conflit d’intérêts déclaré"
        texte="Chacun déclare ses liens d’intérêts ; la conformité les qualifie, fixe les mesures et, si besoin, écarte la personne des dossiers concernés."
        etapes={[
          ["Déclarer", "Nature et contrepartie."],
          ["Qualifier", "Potentiel, avéré ou aucun."],
          ["Récuser", "Tiers et mots-clés écartés."],
          ["Clore", "À la fin de la situation."],
        ]}
        action={<DeclarerConflit donnees={donnees} />}
      />
    );

  const enCours = conflits.filter((c) => !c.finLe);
  const qualifies = conflits.filter((c) => !!c.niveau).length;
  const recusations = enCours.filter((c) => c.tiersRecuses.length || c.motsCles.length);
  const filtres = conflits.filter((c) => {
    if (filtre === "en-cours" && c.finLe) return false;
    if (filtre === "a-qualifier" && !aQualifier(c)) return false;
    if (filtre === "averes" && (c.niveau !== "actual" || c.finLe)) return false;
    if (filtre === "termines" && !c.finLe) return false;
    const s = q.trim().toLowerCase();
    return !s || [c.declarant, c.contrepartie, c.description].some((x) => x.toLowerCase().includes(s));
  });
  const max = Math.max(1, ...NATURES_CONFLIT.map((n) => conflits.filter((c) => c.nature === n.value).length));

  return (
    <>
      <div className="grid gap-space-md md:grid-cols-2 xl:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <CarteAnneau pct={Math.round((qualifies / conflits.length) * 100)} titre={t("Conflits qualifiés")} detail={t("{a} sur {b} déclarés", { a: qualifies, b: conflits.length })} />
        <Indicateur icone="gpp_bad" valeur={enCours.filter((c) => c.niveau === "actual").length} libelle={t("Avérés en cours")} ton="danger" />
        <Indicateur icone="gpp_maybe" valeur={enCours.filter((c) => c.niveau === "potential").length} libelle={t("Potentiels en cours")} ton="warning" />
        <Indicateur icone="hourglass_top" valeur={conflits.filter(aQualifier).length} libelle={t("À qualifier")} ton="info" />
      </div>
      <div className="grid items-start gap-space-md xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-space-md">
          <div className="flex flex-wrap items-center gap-space-sm">
            <PucesFiltre
              label={t("Filtrer les conflits")}
              actif={filtre}
              choisir={setFiltre}
              options={[
                { id: "en-cours", libelle: t("En cours"), n: enCours.length },
                { id: "a-qualifier", libelle: t("À qualifier"), n: conflits.filter(aQualifier).length },
                { id: "averes", libelle: t("Avérés"), n: enCours.filter((c) => c.niveau === "actual").length },
                { id: "termines", libelle: t("Terminés"), n: conflits.length - enCours.length },
              ]}
            />
            <span className="flex-1" />
            <Recherche valeur={q} changer={setQ} placeholder={t("Déclarant, contrepartie…")} />
          </div>
          {filtres.length ? (
            <ul className="flex flex-col gap-space-md">
              {filtres.map((c) => (
                <CarteConflit key={c.id} c={c} />
              ))}
            </ul>
          ) : (
            <p className={cn(CARTE_G, "p-space-lg text-center text-body-sm text-on-surface-variant")}>{t("Aucun conflit dans cette catégorie.")}</p>
          )}
        </div>
        <div className="flex flex-col gap-space-md">
          <section className={cn(CARTE_G, "p-space-lg")}>
            <h2 className={TITRE_G}>{t("Récusations actives")}</h2>
            <p className="mt-1 text-body-sm text-on-surface-variant">{t("La personne n’accède plus aux dossiers qui mentionnent ces tiers ou ces mots-clés.")}</p>
            {recusations.length ? (
              <ul className="mt-space-md flex flex-col gap-space-sm">
                {recusations.map((c) => (
                  <li key={c.id} className="flex items-start gap-space-sm">
                    <Avatar nom={c.declarant || "?"} petit />
                    <p className="min-w-0 text-body-sm">
                      <span className="block font-semibold text-ink">{c.declarant}</span>
                      <span className="text-label-sm text-on-surface-variant">{[...c.tiersRecuses, ...c.motsCles].map((x) => `« ${x} »`).join(", ")}</span>
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-space-sm text-body-sm text-on-surface-variant">{t("Aucune récusation en cours.")}</p>
            )}
          </section>
          <section className={cn(CARTE_G, "p-space-lg")}>
            <h2 className={TITRE_G}>{t("Par nature")}</h2>
            <ul className="mt-space-md flex flex-col gap-space-sm">
              {NATURES_CONFLIT.map((n) => {
                const k = conflits.filter((c) => c.nature === n.value).length;
                return (
                  <li key={n.value} className="flex items-center gap-space-sm text-body-sm">
                    <span className="material-symbols-outlined text-icon-sm text-outline">{n.icone}</span>
                    <span className="w-32 shrink-0">{t(n.label)}</span>
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-container-high">
                      <span className="block h-full rounded-full bg-info" style={{ width: `${(k / max) * 100}%` }} />
                    </span>
                    <span className="tabular w-5 text-right font-semibold">{k}</span>
                  </li>
                );
              })}
            </ul>
          </section>
          <p className="px-space-xs text-label-sm text-on-surface-variant">
            {t("Déclaration la plus récente : {d}.", { d: jourFr([...conflits].sort((a, b) => b.declareLe.localeCompare(a.declareLe))[0]?.declareLe ?? "") })}
          </p>
        </div>
      </div>
    </>
  );
}
