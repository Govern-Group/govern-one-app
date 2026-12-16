"use client";

import { useState, useTransition } from "react";
import { cn } from "@/lib/cn";
import type { Brut } from "@/lib/api/brut";
import type { EthiqueApi, Signalement } from "@/lib/api/ethique-reel";
import { CARTE_G, Indicateur, LIEN_G, PremiersPas, PucesFiltre, TITRE_G } from "@/features/gouvernance/elements-api";
import { CarteAnneau } from "@/features/controle-interne/elements-ci";
import { CATEGORIES_SIGNALEMENT, ETAPES_SIGNALEMENT, etapeSignalement, jourFr, joursDepuis, libelleDe, Pastille, STATUTS_SIGNALEMENT } from "./elements-ethique";
import { DossierSignalement } from "./vue-ethique-api";
import { lireSignalement } from "./actions-ethique";
import { useT } from "@/i18n/client";

type Filtre = "ouverts" | "clos";
const clos = (s: Signalement) => ["closed", "destroyed", "inadmissible"].includes(s.statut);
/** Accusé de réception dû sous 7 jours. */
const DELAI_ACCUSE = 7;

/** Lien vers le canal public de signalement de l’organisation. */
export function LienCanal({ donnees }: { donnees: EthiqueApi }) {
  const t = useT();
  if (!donnees.canal) return null;
  return (
    <a
      href={donnees.canal}
      target="_blank"
      rel="noreferrer"
      className="inline-flex h-10 items-center gap-space-xs rounded-lg border border-line bg-surface-container-lowest px-space-md text-body-sm font-semibold text-ink hover:bg-surface-container-low"
    >
      <span className="material-symbols-outlined text-icon-sm">open_in_new</span>
      {t("Canal de signalement")}
    </a>
  );
}

function Alerte({ s, aujourdhui }: { s: Signalement; aujourdhui: string }) {
  const t = useT();
  if (s.represailles)
    return (
      <span className="inline-flex items-center gap-1 font-semibold text-danger">
        <span className="material-symbols-outlined text-[15px]">report</span>
        {t("Représailles signalées")}
      </span>
    );
  if (!s.accuseLe && !clos(s)) {
    const reste = DELAI_ACCUSE - joursDepuis(s.recuLe, aujourdhui);
    return (
      <span className={cn("inline-flex items-center gap-1 font-semibold", reste < 0 ? "text-danger" : "text-warning")}>
        <span className="material-symbols-outlined text-[15px]">schedule</span>
        {reste < 0 ? t("Accusé de réception en retard de {n} j", { n: -reste }) : t("Accusé de réception attendu sous {n} j", { n: reste })}
      </span>
    );
  }
  if (s.detruitLe) return <span className="text-on-surface-variant">{t("Détruit le {d}", { d: jourFr(s.detruitLe) })}</span>;
  return <span className="text-on-surface-variant">{s.accuseLe ? t("Accusé le {d}", { d: jourFr(s.accuseLe) }) : ""}</span>;
}

export function SignalementsApi({ donnees }: { donnees: EthiqueApi }) {
  const t = useT();
  const { signalements, aujourdhui, personnes } = donnees;
  const [filtre, setFiltre] = useState<Filtre>(() => (signalements.some((s) => !clos(s)) || !signalements.length ? "ouverts" : "clos"));
  const [ouvert, setOuvert] = useState<Signalement | null>(null);
  const [dossier, setDossier] = useState<{ donnees?: Brut; erreur?: string } | null>(null);
  const [, lire] = useTransition();
  const ouvrir = (s: Signalement) => {
    setOuvert(s);
    setDossier(null);
    lire(async () => setDossier(await lireSignalement(s.id)));
  };
  const relire = () => ouvert && lire(async () => setDossier(await lireSignalement(ouvert.id)));

  if (!donnees.signalementsLisibles)
    return (
      <div className={cn(CARTE_G, "flex items-start gap-space-md p-space-xl")}>
        <span className="material-symbols-outlined text-icon-lg text-outline">lock</span>
        <div>
          <p className={TITRE_G}>{t("Réservé aux référents et aux enquêteurs")}</p>
          <p className="mt-1 text-body-sm text-on-surface-variant">{t("Les signalements ne sont lisibles que par les référents désignés et l’enquêteur de chaque dossier.")}</p>
        </div>
      </div>
    );

  if (!signalements.length)
    return (
      <PremiersPas
        icone="campaign"
        titre="Aucun signalement reçu"
        texte="Le canal public permet de signaler, anonymement ou non. Les référents désignés reçoivent les alertes et accusent réception sous 7 jours."
        etapes={[
          ["Désigner", "Responsable et référents."],
          ["Diffuser le lien", "Canal public, anonyme possible."],
          ["Accuser réception", "Sous 7 jours."],
          ["Instruire", "Qualifier, enquêter, clore."],
        ]}
        action={<LienCanal donnees={donnees} />}
      />
    );

  const accuses = signalements.filter((s) => s.accuseLe);
  const dansLesDelais = accuses.filter((s) => joursDepuis(s.recuLe, s.accuseLe) <= DELAI_ACCUSE).length;
  const ouverts = signalements.filter((s) => !clos(s));
  const liste = (filtre === "ouverts" ? ouverts : signalements.filter(clos)).sort((a, b) => b.recuLe.localeCompare(a.recuLe));
  const parCategorie = CATEGORIES_SIGNALEMENT.map((c) => ({ ...c, n: signalements.filter((s) => s.categorie === c.value).length })).filter((c) => c.n);

  return (
    <>
      <div className="flex flex-wrap items-center gap-space-md rounded-2xl bg-forest-darker px-space-lg py-space-md text-on-primary">
        <span className="material-symbols-outlined text-icon-md">lock</span>
        <p className="min-w-0 flex-1 text-body-sm">
          <span className="font-semibold">{t("Espace confidentiel.")}</span>{" "}
          <span className="opacity-80">
            {t("Chaque ouverture de dossier est inscrite dans sa piste des accès, visible des seuls instructeurs. Les dossiers qui vous visent ne vous sont jamais montrés.")}
          </span>
        </p>
        {donnees.canal && (
          <a href={donnees.canal} target="_blank" rel="noreferrer" className="rounded-lg bg-on-primary/10 px-space-sm py-1.5 font-mono text-label-sm hover:bg-on-primary/20">
            {donnees.canal}
          </a>
        )}
      </div>
      <div className="grid gap-space-md md:grid-cols-2 xl:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <CarteAnneau
          pct={accuses.length ? Math.round((dansLesDelais / accuses.length) * 100) : null}
          titre={t("Accusés sous 7 jours")}
          detail={t("{a} sur {b} accusés", { a: dansLesDelais, b: accuses.length })}
        />
        <Indicateur icone="manage_search" valeur={ouverts.length} libelle={t("Dossiers en instruction")} ton="info" />
        <Indicateur icone="mark_email_unread" valeur={ouverts.filter((s) => !s.accuseLe).length} libelle={t("Accusés de réception à faire")} ton="warning" />
        <Indicateur icone="report" valeur={signalements.filter((s) => s.represailles).length} libelle={t("Représailles signalées")} ton="danger" />
      </div>
      <div className="grid items-start gap-space-md xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className={cn(CARTE_G, "min-w-0 overflow-hidden")}>
          <div className="flex flex-wrap items-center gap-space-sm p-space-lg">
            <h2 className={cn(TITRE_G, "flex-1")}>{t("Dossiers")}</h2>
            <PucesFiltre
              label={t("Filtrer les dossiers")}
              actif={filtre}
              choisir={setFiltre}
              options={[
                { id: "ouverts", libelle: t("Ouverts"), n: ouverts.length },
                { id: "clos", libelle: t("Clos"), n: signalements.length - ouverts.length },
              ]}
            />
          </div>
          {liste.length ? (
            <ul>
              {liste.map((s) => {
                const k = etapeSignalement(s.statut, !!s.accuseLe);
                const fini = k === 6 || s.statut === "inadmissible";
                return (
                  <li key={s.id} className="border-t border-line">
                    <button type="button" onClick={() => ouvrir(s)} className="block w-full px-space-lg py-space-md text-left hover:bg-surface-container-low">
                      <span className="flex flex-wrap items-center gap-space-sm">
                        <span className="tabular font-mono text-body-sm font-bold text-ink">{s.reference || s.id.slice(-6)}</span>
                        <span className="rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm font-semibold text-on-surface-variant">
                          {t(libelleDe(CATEGORIES_SIGNALEMENT, s.categorie))}
                        </span>
                        {s.anonyme && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-info-tint px-2 py-0.5 text-label-sm font-semibold text-info">
                            <span className="material-symbols-outlined text-[13px]">visibility_off</span>
                            {t("Anonyme")}
                          </span>
                        )}
                        <Pastille table={STATUTS_SIGNALEMENT} v={s.statut} />
                        <span className="flex-1" />
                        <span className="text-label-sm text-on-surface-variant">{t("reçu le {d}", { d: jourFr(s.recuLe) })}</span>
                      </span>
                      <span className="mt-space-sm grid grid-cols-6 gap-1" aria-hidden="true">
                        {ETAPES_SIGNALEMENT.map((e, i) => (
                          <span key={e}>
                            <span className={cn("block h-1.5 rounded-full", i < k ? (fini ? "bg-forest-secondary" : "bg-info") : "bg-surface-container-high")} />
                            <span className={cn("mt-1 block text-[10.5px]", i === k - 1 ? "font-semibold text-ink" : "text-outline")}>{t(e)}</span>
                          </span>
                        ))}
                      </span>
                      <span className="mt-space-xs flex flex-wrap items-center gap-space-sm text-label-sm">
                        <Alerte s={s} aujourdhui={aujourdhui} />
                        <span className="flex-1" />
                        <span className="text-on-surface-variant">{t("Enquêteur :")}</span>
                        <span className="font-semibold text-ink">{s.enqueteur || t("à désigner")}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="border-t border-line p-space-lg text-center text-body-sm text-on-surface-variant">{t("Aucun dossier dans cette catégorie.")}</p>
          )}
        </section>
        <div className="flex flex-col gap-space-md">
          <section className={cn(CARTE_G, "p-space-lg")}>
            <h2 className={TITRE_G}>{t("Ouvrir un dossier")}</h2>
            <p className="mt-1 text-body-sm text-on-surface-variant">
              {t("L’ouverture est inscrite dans la piste des accès du dossier. Elle donne accès aux opérations d’instruction, aux échanges avec le lanceur d’alerte et à l’export motivé.")}
            </p>
          </section>
          <section className={cn(CARTE_G, "p-space-lg")}>
            <h2 className={TITRE_G}>{t("Par catégorie")}</h2>
            <ul className="mt-space-md flex flex-col gap-space-sm">
              {parCategorie.map((c) => (
                <li key={c.value} className="flex items-center gap-space-sm text-body-sm">
                  <span className="w-36 shrink-0 truncate">{t(c.label)}</span>
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-container-high">
                    <span className="block h-full rounded-full bg-info" style={{ width: `${(c.n / signalements.length) * 100}%` }} />
                  </span>
                  <span className="tabular w-5 text-right font-semibold">{c.n}</span>
                </li>
              ))}
            </ul>
          </section>
          {donnees.canal && (
            <a href={donnees.canal} target="_blank" rel="noreferrer" className={cn(LIEN_G, "px-space-xs")}>
              {t("Voir le canal public")}
              <span className="material-symbols-outlined text-icon-sm">open_in_new</span>
            </a>
          )}
        </div>
      </div>
      <DossierSignalement
        signalement={ouvert ? ({ id: ouvert.id, reference: ouvert.reference, status: ouvert.statut } as Brut) : null}
        dossier={dossier}
        personnes={personnes}
        aujourdhui={aujourdhui}
        onClose={() => setOuvert(null)}
        relire={relire}
      />
    </>
  );
}
