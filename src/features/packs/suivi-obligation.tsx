"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Badge, type BadgeTone, Field, Input, Select } from "@/components/ui";
import { Operation, PETIT_BOUTON_OPERATION } from "@/features/risques/operation";
import { type ChaineObligation, declarerPreuveAttendue, lireChaineObligation, lireSuiviObligation, type NoeudChaine, type SuiviObligation as Suivi } from "./actions-suivi-obligation";
import { useT } from "@/i18n/client";

const TON: Record<string, BadgeTone> = { valid: "success", missing: "danger-soft", expired: "danger", "to-renew": "warning", renew: "warning", expiring: "warning" };
const FREQUENCES = [
  { value: "once", label: "Une fois" },
  { value: "monthly", label: "Mensuelle" },
  { value: "quarterly", label: "Trimestrielle" },
  { value: "semiannual", label: "Semestrielle" },
  { value: "annual", label: "Annuelle" },
];
const libelleFrequence = (f: string) => FREQUENCES.find((x) => x.value === f)?.label ?? f;

function Noeuds({ noeuds }: { noeuds: NoeudChaine[] }) {
  const t = useT();
  return (
    <ul className="flex flex-col gap-1 border-l border-outline-variant/60 pl-space-sm">
      {noeuds.map((n, i) => (
        <li key={i} className="flex flex-col gap-1">
          <span className="text-body-sm text-on-surface">
            <span className="mr-1 text-mini font-semibold text-primary uppercase">{n.type}</span>
            {t(n.libelle)}
            {n.detail && <span className="ml-1 text-mini text-on-surface-variant">{n.detail}</span>}
          </span>
          {n.enfants.length > 0 && <Noeuds noeuds={n.enfants} />}
        </li>
      ))}
    </ul>
  );
}

/** Chaîne obligation → risques → contrôles → tests → preuves en vigueur à une date, et dossier de preuve signé. */
function ChaineADate({ cle, entites, entiteParDefaut }: { cle: string; entites: { id: string; libelle: string }[]; entiteParDefaut: string }) {
  const t = useT();
  const [date, setDate] = useState("");
  const [entite, setEntite] = useState(entiteParDefaut);
  const [chaine, setChaine] = useState<ChaineObligation | null>(null);
  const [enCours, lancer] = useTransition();
  const query = new URLSearchParams({ ...(date ? { date } : {}), ...(entite ? { entityId: entite } : {}) }).toString();
  return (
    <section className="flex flex-col gap-space-xs md:col-span-2">
      <h4 className="font-label-sm text-label-sm font-semibold text-primary">{t("Chaîne de conformité à une date")}</h4>
      <div className="flex flex-wrap items-end gap-space-sm">
        <Field label={t("Date")} htmlFor={`ch-date-${cle}`} hint={t("Vide : aujourd’hui.")}>
          <Input id={`ch-date-${cle}`} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <Field label={t("Entité")} htmlFor={`ch-ent-${cle}`}>
          <Select id={`ch-ent-${cle}`} value={entite} onChange={(e) => setEntite(e.target.value)} options={entites.map((e) => ({ value: e.id, label: e.libelle }))} />
        </Field>
        <button type="button" className={PETIT_BOUTON_OPERATION} disabled={enCours} onClick={() => lancer(async () => setChaine(await lireChaineObligation(cle, date, entite)))}>
          <span className="material-symbols-outlined text-icon-sm">account_tree</span>
          {enCours ? t("Lecture…") : t("Afficher la chaîne")}
        </button>
        <a href={`/packs/obligations/${encodeURIComponent(cle)}/dossier${query ? `?${query}` : ""}`} className={PETIT_BOUTON_OPERATION}>
          <span className="material-symbols-outlined text-icon-sm">picture_as_pdf</span>
          {t("Dossier de preuve signé")}
        </a>
      </div>
      {chaine?.erreur && (
        <p role="alert" className="text-body-sm text-error">
          {chaine.erreur}
        </p>
      )}
      {chaine?.message && <p className="text-caption text-warning">{chaine.message}</p>}
      {chaine &&
        !chaine.erreur &&
        (chaine.noeuds.length ? <Noeuds noeuds={chaine.noeuds} /> : <p className="text-caption text-on-surface-variant">{t("Aucun élément dans la chaîne à cette date.")}</p>)}
    </section>
  );
}

/** Suivi d’une obligation, lu à la demande : risques liés, preuves attendues et leur état. */
export function SuiviObligation({ cle, entites, entiteParDefaut }: { cle: string; entites: { id: string; libelle: string }[]; entiteParDefaut: string }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const [suivi, setSuivi] = useState<Suivi | null>(null);
  const [enCours, charger] = useTransition();
  const lire = () => charger(async () => setSuivi(await lireSuiviObligation(cle)));
  return (
    <div className="flex flex-col gap-space-xs">
      <button
        type="button"
        aria-expanded={ouvert}
        onClick={() => {
          setOuvert(!ouvert);
          if (!suivi) lire();
        }}
        className="flex items-center gap-1 self-start text-caption font-semibold text-primary-container hover:underline"
      >
        <span className="material-symbols-outlined text-icon-sm">{ouvert ? "expand_less" : "expand_more"}</span>
        {t("Suivi : risques liés et preuves attendues")}
      </button>
      {ouvert && (
        <div className={`grid grid-cols-1 gap-space-md rounded-lg bg-surface-container-low p-space-md md:grid-cols-2 ${enCours ? "opacity-60" : ""}`}>
          {!suivi ? (
            <div aria-busy="true" className="h-16 animate-pulse rounded bg-surface-container md:col-span-2" />
          ) : suivi.erreur ? (
            <p role="alert" className="text-body-sm text-error md:col-span-2">
              {suivi.erreur}
            </p>
          ) : (
            <>
              <section className="flex flex-col gap-1">
                <h4 className="font-label-sm text-label-sm font-semibold text-primary">{t("Risques liés ({totalRisques})", { totalRisques: suivi.totalRisques })}</h4>
                {suivi.risques.length ? (
                  <ul className="flex flex-col gap-1">
                    {suivi.risques.map((r) => (
                      <li key={r.id}>
                        <Link href={`/risques/${r.id}`} className="text-body-sm text-on-surface hover:text-primary hover:underline">
                          <span className="mr-1 font-mono text-caption text-outline">{r.reference}</span>
                          {t(r.titre)}
                        </Link>
                      </li>
                    ))}
                    {suivi.totalRisques > suivi.risques.length && <li className="text-mini text-on-surface-variant">{t("… et {v1} autre(s).", { v1: suivi.totalRisques - suivi.risques.length })}</li>}
                  </ul>
                ) : (
                  <p className="text-caption text-on-surface-variant">{t("Aucun risque de votre périmètre n’est lié à cette obligation.")}</p>
                )}
              </section>
              <section className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-label-sm text-label-sm font-semibold text-primary">{t("Preuves attendues ({length})", { length: suivi.attendues.length })}</h4>
                  <Operation
                    declencheur={(o) => (
                      <button type="button" onClick={o} className={PETIT_BOUTON_OPERATION}>
                        <span className="material-symbols-outlined text-icon-sm">add</span>
                        Déclarer
                      </button>
                    )}
                    iconeFenetre="assignment_add"
                    titre={t("Déclarer une preuve attendue")}
                    description={t("Son état (manquante, valide, à renouveler, expirée) est ensuite suivi automatiquement.")}
                    action={async (e, f) => {
                      const r = await declarerPreuveAttendue(e, f);
                      if (r.ok) lire();
                      return r;
                    }}
                    caches={{ targetId: cle }}
                    envoi={t("Déclarer")}
                    iconeEnvoi="add"
                    toast={t("Preuve attendue déclarée")}
                  >
                    <Field label={t("Libellé")} required htmlFor={`pa-lib-${cle}`} hint={t("Exemple : procès-verbal de revue annuelle signé.")}>
                      <Input id={`pa-lib-${cle}`} name="label" required minLength={3} className="w-full" />
                    </Field>
                    <div className="grid grid-cols-2 gap-space-md">
                      <Field label={t("Fréquence")} required htmlFor={`pa-freq-${cle}`}>
                        <Select id={`pa-freq-${cle}`} name="frequency" defaultValue="annual" options={FREQUENCES} className="w-full" />
                      </Field>
                      <Field label={t("Entité")} required htmlFor={`pa-ent-${cle}`}>
                        <Select id={`pa-ent-${cle}`} name="entityId" defaultValue={entiteParDefaut} options={entites.map((e) => ({ value: e.id, label: e.libelle }))} className="w-full" />
                      </Field>
                    </div>
                  </Operation>
                </div>
                {suivi.attendues.length ? (
                  <ul className="flex flex-col gap-1">
                    {suivi.attendues.map((a) => (
                      <li key={a.id || a.libelle} className="flex flex-wrap items-center justify-between gap-2 text-body-sm">
                        <span className="text-on-surface">
                          {t(a.libelle)}
                          <span className="ml-1 text-mini text-on-surface-variant">
                            {libelleFrequence(a.frequence)}
                            {a.preuve && ` • ${a.preuve}`}
                            {a.echeance && t(" • échéance {echeance}", { echeance: a.echeance })}
                          </span>
                        </span>
                        <Badge tone={TON[a.etatCle] ?? "muted"} size="xs">
                          {a.etat}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-caption text-on-surface-variant">{t("Aucune preuve attendue déclarée.")}</p>
                )}
              </section>
              <ChaineADate cle={cle} entites={entites} entiteParDefaut={entiteParDefaut} />
            </>
          )}
        </div>
      )}
    </div>
  );
}
