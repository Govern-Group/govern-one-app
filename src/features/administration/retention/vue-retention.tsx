"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useState, useTransition } from "react";
import { Badge, type BadgeTone, EmptyState, Field, Input, Radio, Select } from "@/components/ui";
import type { EvenementDepart, ListePurge, Politique, Retention, StatutListe, StatutType, TypeRetention, UniteDuree } from "@/lib/api/retention";
import { cn } from "@/lib/cn";
import { Motif, Operation } from "@/features/risques/operation";
import { useLangue, useT } from "@/i18n/client";
import { LOCALES } from "@/i18n/langues";
import { annulerListe, apercuPolitique, approuverPolitique, exclureObjet, produireListes, proposerPolitique, validerListe } from "./actions-retention";

type Droits = { gerer: boolean; approuver: boolean; valider: boolean };
type Donnees = Extract<Retention, { acces: "ok" }>;

const CARTE = "rounded-xl border border-line bg-surface-container-lowest shadow-hairline";
const BOUTON_PRIMAIRE =
  "flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-primary-container px-space-md text-label-sm font-semibold text-on-primary transition-colors hover:bg-primary disabled:opacity-50";
const BOUTON_SECONDAIRE =
  "flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-line bg-surface-container-lowest px-space-md text-label-sm font-semibold text-on-surface transition-colors hover:bg-surface-container-low";
const BOUTON_CONTOUR =
  "flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-primary-container bg-surface-container-lowest px-space-md text-label-sm font-semibold text-primary-container transition-colors hover:bg-secondary-container/40";

const STATUTS_TYPE: Record<StatutType, { libelle: string; ton: BadgeTone; icone?: string }> = {
  "en-vigueur": { libelle: "En vigueur", ton: "success" },
  programmee: { libelle: "Programmée", ton: "primary-soft" },
  "non-confirmee": { libelle: "Non confirmée par un conseil", ton: "warning" },
  "a-approuver": { libelle: "À approuver", ton: "info" },
  "non-configure": { libelle: "Non configuré", ton: "muted" },
  "lecture-seule": { libelle: "Lecture seule", ton: "muted", icone: "lock" },
};

const STATUTS_LISTE: Record<StatutListe, { libelle: string; ton: BadgeTone }> = {
  "a-valider": { libelle: "À valider", ton: "info" },
  grace: { libelle: "Délai de grâce", ton: "warning" },
  purgee: { libelle: "Purgée", ton: "success" },
  expiree: { libelle: "Expirée sans validation", ton: "muted" },
  annulee: { libelle: "Annulée", ton: "muted" },
  autre: { libelle: "", ton: "muted" },
};

const DEPARTS: { valeur: EvenementDepart; libelle: string; colonne: string }[] = [
  { valeur: "creation", libelle: "la création", colonne: "Création" },
  { valeur: "closure", libelle: "la clôture", colonne: "Clôture" },
  { valeur: "end-of-validity", libelle: "la fin de validité", colonne: "Fin de validité" },
  { valeur: "last-modification", libelle: "la dernière modification", colonne: "Dernière modification" },
];

const UNITES: { value: UniteDuree; label: string }[] = [
  { value: "days", label: "jours" },
  { value: "months", label: "mois" },
  { value: "years", label: "ans" },
];

/** « 10 ans », « 1 an », « 6 mois », « 90 jours ». */
function useDuree() {
  const t = useT();
  return (p: Politique | null) => {
    if (!p?.duree) return null;
    const { valeur: n, unite } = p.duree;
    if (unite === "years") return n > 1 ? t("{n} ans", { n }) : t("{n} an", { n });
    if (unite === "months") return t("{n} mois", { n });
    return n > 1 ? t("{n} jours", { n }) : t("{n} jour", { n });
  };
}

function useDates() {
  const langue = useLangue();
  const jour = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString(LOCALES[langue], { day: "numeric", month: "short", year: "numeric" }) : "–");
  const heure = (iso: string | null) =>
    iso ? new Date(iso).toLocaleString(LOCALES[langue], { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "–";
  return { jour, heure };
}

/** Date du jour + `n` jours, au format des champs date. */
const dansJours = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);

/** Rubrique « Rétention & purge » : registre des types et listes de purge. */
export function VueRetention({ donnees, vueInitiale, aValider, droits }: { donnees: Donnees; vueInitiale: "registre" | "listes"; aValider: number; droits: Droits }) {
  const t = useT();
  const [vue, setVue] = useState(vueInitiale);
  const onglets = [
    { id: "registre" as const, libelle: t("Registre"), compte: <span className="text-on-surface-variant tabular">{donnees.types.length}</span> },
    {
      id: "listes" as const,
      libelle: t("Listes de purge"),
      compte: aValider > 0 && <span className="rounded-full bg-warning-tint px-1.5 text-mini font-bold text-warning tabular">{t("{n} liste(s) à valider", { n: aValider })}</span>,
    },
  ];
  return (
    <div className="flex flex-col gap-space-md">
      <div className="flex flex-wrap items-end justify-between gap-space-md border-b border-line">
        <div role="tablist" aria-label={t("Rétention & purge")} className="flex gap-space-lg">
          {onglets.map((o) => (
            <button
              key={o.id}
              type="button"
              role="tab"
              aria-selected={vue === o.id}
              onClick={() => setVue(o.id)}
              className={cn(
                "-mb-px flex items-center gap-1.5 border-b-2 py-space-sm text-label-md transition-colors",
                vue === o.id ? "border-primary-container font-semibold text-primary" : "border-transparent text-on-surface-variant hover:text-on-surface",
              )}
            >
              {o.libelle}
              {o.compte}
            </button>
          ))}
        </div>
        {droits.gerer && (
          <div className="pb-space-sm">
            <Operation
              titre={t("Produire les listes de purge")}
              description={t("Sinon, elles sont produites le 1er de chaque mois.")}
              action={produireListes}
              caches={{}}
              envoi={t("Produire maintenant")}
              iconeEnvoi="playlist_add_check"
              toast={t("Listes de purge")}
              declencheur={(ouvrir) => (
                <button type="button" onClick={ouvrir} className={BOUTON_SECONDAIRE}>
                  <span className="material-symbols-outlined text-icon-sm">playlist_add_check</span>
                  {t("Produire les listes de purge")}
                </button>
              )}
            >
              <p className="text-body-sm text-on-surface-variant">
                {t("Seuls les types en vigueur et confirmés par un avis y entrent. Les listes ne contiennent que des identifiants et des dates, jamais le contenu.")}
              </p>
            </Operation>
          </div>
        )}
      </div>
      {vue === "registre" ? <Registre types={donnees.types} droits={droits} /> : <Listes donnees={donnees} droits={droits} />}
    </div>
  );
}

/* ------------------------------------------------ Registre */

function Registre({ types, droits }: { types: TypeRetention[]; droits: Droits }) {
  const t = useT();
  const duree = useDuree();
  if (types.length === 0) return <EmptyState icon="auto_delete" title={t("Aucun type de rétention")} description={t("L’API ne renvoie encore aucun type de donnée à configurer.")} />;
  return (
    <>
      <div className={cn(CARTE, "overflow-x-auto")}>
        <table className="w-full text-left text-body-sm">
          <thead className="bg-surface-container-low text-caption tracking-wider text-on-surface-variant uppercase">
            <tr>
              {["Type de donnée", "Durée", "À partir de", "Avis", "Statut"].map((c) => (
                <th key={c} scope="col" className="px-space-md py-3">
                  {t(c)}
                </th>
              ))}
              <th scope="col" className="px-space-md py-3 text-right">
                {t("Actions")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {types.map((ty) => {
              const p = ty.enAttente ?? ty.enVigueur;
              const s = STATUTS_TYPE[ty.statut];
              return (
                <tr key={ty.cle} className={cn(ty.statut === "a-approuver" && "bg-forest-tint/40")}>
                  <td className="px-space-md py-3 font-semibold text-on-surface">{t(ty.libelle)}</td>
                  {ty.lectureSeule ? (
                    <>
                      <td className="px-space-md py-3 text-on-surface-variant">{t("Fixée par la plateforme")}</td>
                      <td className="px-space-md py-3 text-on-surface-variant">–</td>
                      <td className="px-space-md py-3 text-on-surface-variant">–</td>
                    </>
                  ) : (
                    <>
                      <td className="px-space-md py-3 text-on-surface tabular">
                        {duree(p) ?? "–"}
                        {ty.enAttente && <span className="text-on-surface-variant"> {t("(proposée)")}</span>}
                      </td>
                      <td className="px-space-md py-3 text-on-surface">{t(DEPARTS.find((d) => d.valeur === p?.depart)?.colonne ?? "–")}</td>
                      <td className={cn("px-space-md py-3", p?.avis ? "text-on-surface" : p?.duree ? "text-danger" : "text-on-surface-variant")}>
                        {p?.avis?.libelle ?? (p?.duree ? t("Aucun avis") : "–")}
                      </td>
                    </>
                  )}
                  <td className="px-space-md py-3">
                    <Badge tone={s.ton} icon={s.icone}>
                      {t(s.libelle)}
                    </Badge>
                  </td>
                  <td className="px-space-md py-3">
                    <div className="flex justify-end">
                      <ActionType type={ty} droits={droits} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-body-sm text-on-surface-variant">{t("Seuls les types en vigueur et confirmés par un avis entrent dans les listes de purge (identifiants et dates, jamais le contenu).")}</p>
    </>
  );
}

function ActionType({ type, droits }: { type: TypeRetention; droits: Droits }) {
  const t = useT();
  if (type.lectureSeule) return null;
  if (type.enAttente && droits.approuver) {
    return <ApprouverPolitique type={type} declencheur={(ouvrir) => <button type="button" onClick={ouvrir} className={cn(BOUTON_PRIMAIRE, "h-8")}>{t("Examiner")}</button>} />;
  }
  if (!droits.gerer) return null;
  const nouveau = type.statut === "non-configure";
  return (
    <ProposerPolitique
      type={type}
      declencheur={(ouvrir) => (
        <button type="button" onClick={ouvrir} className={nouveau ? BOUTON_CONTOUR : BOUTON_SECONDAIRE}>
          {nouveau ? t("Proposer") : t("Modifier")}
        </button>
      )}
    />
  );
}

function ProposerPolitique({ type, declencheur }: { type: TypeRetention; declencheur: (ouvrir: () => void) => ReactNode }) {
  const t = useT();
  const base = type.enAttente ?? type.enVigueur;
  const [avis, setAvis] = useState(base?.avis?.libelle ?? "");
  const id = `politique-${type.cle}`;
  return (
    <Operation
      titre={t("Proposer une politique — {type}", { type: t(type.libelle) })}
      description={t("Elle n’agit qu’après l’approbation d’une autre personne.")}
      action={proposerPolitique}
      caches={{ key: type.cle }}
      envoi={t("Proposer")}
      iconeEnvoi="send"
      iconeFenetre="auto_delete"
      toast={t("Rétention")}
      declencheur={declencheur}
    >
      <div className="flex flex-col gap-space-md">
        <fieldset className="flex flex-col gap-1">
          <legend className="mb-1 text-label-md font-semibold text-on-surface">{t("Durée de conservation")}</legend>
          <div className="flex gap-space-sm">
            <Field label={t("Valeur")} htmlFor={`${id}-valeur`} className="w-28">
              <Input id={`${id}-valeur`} name="value" type="number" min={1} max={18250} step={1} required defaultValue={base?.duree?.valeur ?? ""} className="tabular" />
            </Field>
            <Field label={t("Unité")} htmlFor={`${id}-unite`} className="flex-1">
              <Select id={`${id}-unite`} name="unit" defaultValue={base?.duree?.unite ?? "years"} options={UNITES} />
            </Field>
          </div>
          <span className="text-caption text-on-surface-variant">{t("De 1 jour à 50 ans.")}</span>
        </fieldset>
        <fieldset className="flex flex-col gap-1">
          <legend className="mb-1 text-label-md font-semibold text-on-surface">{t("À partir de")}</legend>
          <div className="grid grid-cols-1 gap-space-sm sm:grid-cols-2">
            {DEPARTS.map((d) => (
              <div key={d.valeur} className="rounded-lg border border-line px-space-md py-space-sm has-[:checked]:border-primary-container has-[:checked]:bg-forest-tint/50">
                <Radio id={`${id}-${d.valeur}`} name="startEvent" value={d.valeur} required defaultChecked={base?.depart === d.valeur} label={t(d.libelle)} />
              </div>
            ))}
          </div>
        </fieldset>
        <fieldset className="flex flex-col gap-space-sm">
          <legend className="mb-1 text-label-md font-semibold text-on-surface">{t("Avis qui fonde la durée")}</legend>
          <div className="flex flex-col gap-space-sm sm:flex-row">
            <Field label={t("Nature")} htmlFor={`${id}-nature`} className="sm:w-48">
              <Select
                id={`${id}-nature`}
                name="adviceKind"
                defaultValue={base?.avis?.nature ?? "counsel"}
                options={[
                  { value: "counsel", label: t("Avis d’un conseil") },
                  { value: "internal-decision", label: t("Décision interne") },
                ]}
              />
            </Field>
            <Field label={t("Date de l’avis")} htmlFor={`${id}-date`} className="sm:w-44">
              <Input id={`${id}-date`} name="adviceDate" type="date" required={avis.trim() !== ""} defaultValue={base?.avis?.date?.slice(0, 10) ?? ""} />
            </Field>
          </div>
          <Field label={t("Référence de l’avis")} htmlFor={`${id}-avis`}>
            <Input id={`${id}-avis`} name="adviceLabel" value={avis} onChange={(e) => setAvis(e.target.value)} placeholder={t("Ex. avis du cabinet sur la conservation des pièces")} />
          </Field>
        </fieldset>
        {avis.trim() === "" && (
          <p className="flex gap-space-sm rounded-lg bg-warning-tint p-space-sm text-body-sm text-warning">
            <span className="material-symbols-outlined text-icon-sm">warning</span>
            {t("Sans avis, la politique est « non confirmée par un conseil » : aucune purge ne sera possible pour ce type.")}
          </p>
        )}
      </div>
    </Operation>
  );
}

function ApprouverPolitique({ type, declencheur }: { type: TypeRetention; declencheur: (ouvrir: () => void) => ReactNode }) {
  const t = useT();
  const duree = useDuree();
  const { jour } = useDates();
  const p = type.enAttente;
  const minimum = dansJours(30);
  const [date, setDate] = useState(minimum);
  const [apercu, setApercu] = useState<{ date: string; nombre: number | null; erreur?: string } | null>(null);
  const [calcul, lancer] = useTransition();
  const id = `approbation-${type.cle}`;
  const actualiser = (d: string) => {
    setDate(d);
    if (!d) return;
    lancer(async () => setApercu({ date: d, ...(await apercuPolitique(type.cle, d)) }));
  };
  const eligibles = apercu?.date === date ? apercu.nombre : null;
  if (!p) return null;
  return (
    <Operation
      titre={t("Approuver la politique — {type}", { type: t(type.libelle) })}
      description={
        p.proposeePar
          ? t("Proposée par {nom} le {date}. Vous devez être une autre personne.", { nom: p.proposeePar, date: jour(p.proposeeLe) })
          : t("Vous devez être une autre personne que celle qui l’a proposée.")
      }
      action={approuverPolitique}
      caches={{ key: type.cle }}
      envoi={t("Approuver")}
      iconeEnvoi="verified"
      toast={t("Rétention")}
      declencheur={(ouvrir) =>
        declencheur(() => {
          ouvrir();
          actualiser(date);
        })
      }
    >
      <div className="flex flex-col gap-space-md">
        <dl className="grid grid-cols-1 gap-space-sm sm:grid-cols-3">
          {[
            { terme: "Durée", valeur: duree(p) ?? "–" },
            { terme: "À partir de", valeur: t(DEPARTS.find((d) => d.valeur === p.depart)?.libelle ?? "–") },
            { terme: "Avis", valeur: p.avis?.libelle ?? t("Aucun avis") },
          ].map((c) => (
            <div key={c.terme} className="rounded-lg bg-surface-container-low px-space-md py-space-sm">
              <dt className="text-caption text-on-surface-variant">{t(c.terme)}</dt>
              <dd className="text-label-md font-semibold text-on-surface tabular">{c.valeur}</dd>
            </div>
          ))}
        </dl>
        <Field label={t("Date d’effet")} required htmlFor={`${id}-date`} hint={t("Au plus tôt le {date} (30 jours après l’approbation).", { date: jour(minimum) })}>
          <Input id={`${id}-date`} name="effectiveDate" type="date" required min={minimum} value={date} onChange={(e) => actualiser(e.target.value)} className="sm:w-48" />
        </Field>
        <section aria-label={t("Aperçu d’impact")} aria-busy={calcul} className="flex flex-col gap-1 rounded-lg border border-line p-space-md">
          <div className="flex items-center justify-between gap-space-sm">
            <h3 className="text-label-md font-semibold text-on-surface">{t("Aperçu au {date}", { date: jour(date) })}</h3>
            <span className="text-caption text-on-surface-variant">{t("Aucune suppression")}</span>
          </div>
          {calcul ? (
            <span className="text-body-sm text-on-surface-variant">{t("Calcul en cours…")}</span>
          ) : eligibles !== null ? (
            <p className="flex items-baseline gap-space-sm">
              <span className={cn("text-headline-md font-bold tabular", eligibles > 0 ? "text-warning" : "text-on-surface")}>{eligibles}</span>
              <span className="text-body-sm text-on-surface-variant">{eligibles > 1 ? t("objets deviendraient éligibles à la purge") : t("objet deviendrait éligible à la purge")}</span>
            </p>
          ) : (
            <span className="text-body-sm text-on-surface-variant">{apercu?.erreur ? t(apercu.erreur) : t("Aperçu indisponible.")}</span>
          )}
        </section>
        <Motif
          id={`${id}-motif`}
          requis={(eligibles ?? 0) > 0}
          label={(eligibles ?? 0) > 0 ? t("Motif (requis : des objets deviennent éligibles)") : t("Motif (facultatif)")}
        />
        <p className="flex items-center gap-space-sm text-body-sm text-on-surface-variant">
          <span className="material-symbols-outlined text-icon-sm">lock</span>
          {t("Votre second facteur peut vous être demandé.")}
        </p>
      </div>
    </Operation>
  );
}

/* ------------------------------------------------ Listes de purge */

function Listes({ donnees, droits }: { donnees: Donnees; droits: Droits }) {
  const t = useT();
  const router = useRouter();
  const { jour } = useDates();
  const { listes, detail, erreurListes } = donnees;
  const libelles = Object.fromEntries(donnees.types.map((ty) => [ty.cle, t(ty.libelle)]));
  if (erreurListes) return <EmptyState icon="error" title={t("Listes de purge indisponibles")} description={t(erreurListes)} />;
  if (!listes?.length)
    return (
      <EmptyState
        icon="playlist_remove"
        title={t("Aucune liste de purge")}
        description={t("Les listes sont produites le 1er de chaque mois, pour les types en vigueur et confirmés par un avis.")}
      />
    );
  const choisir = (id: string) => router.replace(`?vue=listes&liste=${encodeURIComponent(id)}`, { scroll: false });
  return (
    <div className="flex flex-col gap-space-md">
      <div className="flex flex-col items-start gap-space-md xl:flex-row">
        <div className={cn(CARTE, "w-full min-w-0 flex-1 overflow-x-auto")}>
          <table className="w-full text-left text-body-sm">
            <thead className="bg-surface-container-low text-caption tracking-wider text-on-surface-variant uppercase">
              <tr>
                <th scope="col" className="px-space-md py-3">
                  {t("Liste")}
                </th>
                <th scope="col" className="px-space-md py-3">
                  {t("Objets")}
                </th>
                <th scope="col" className="px-space-md py-3">
                  {t("Statut")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {listes.map((l) => {
                const s = STATUTS_LISTE[l.statut];
                const actif = detail?.id === l.id;
                return (
                  <tr key={l.id} onClick={() => choisir(l.id)} className={cn("cursor-pointer transition-colors hover:bg-surface-container-low", actif && "bg-forest-tint/40")}>
                    <td className="px-space-md py-3">
                      <button type="button" onClick={() => choisir(l.id)} aria-current={actif || undefined} className="text-left font-semibold text-on-surface hover:underline">
                        {l.libelle || t("Liste du {date}", { date: jour(l.produiteLe) })}
                      </button>
                      <div className="text-caption text-on-surface-variant">{t("Produite le {date}", { date: jour(l.produiteLe) })}</div>
                    </td>
                    <td className="px-space-md py-3 text-on-surface tabular">{l.nombre}</td>
                    <td className="px-space-md py-3">
                      <Badge tone={s.ton}>{s.libelle ? t(s.libelle) : l.statutBrut}</Badge>
                      {(l.statut === "grace" || l.statut === "purgee") && l.purgeLe && <div className="mt-1 text-caption text-on-surface-variant tabular">{jour(l.purgeLe)}</div>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {detail ? (
          <DetailListe liste={detail} droits={droits} libelles={libelles} />
        ) : (
          <p className={cn(CARTE, "w-full p-space-lg text-body-sm text-on-surface-variant xl:w-lg")}>{t("Choisissez une liste pour voir ses objets, sa validation et son délai de grâce.")}</p>
        )}
      </div>
      <p className={cn(CARTE, "flex items-start gap-space-sm p-space-md text-body-sm text-on-surface")}>
        <span className="material-symbols-outlined text-icon-sm text-primary-container">info</span>
        {t("Une liste à valider l’est par une autre personne que celle qui l’a produite, avec son second facteur, dans les 14 jours. La purge a lieu 48 h après la validation.")}
      </p>
    </div>
  );
}

function DetailListe({ liste, droits, libelles }: { liste: ListePurge; droits: Droits; libelles: Record<string, string> }) {
  const t = useT();
  const { jour, heure } = useDates();
  const ouverte = liste.statut === "a-valider" || liste.statut === "grace";
  const titre = liste.libelle || t("Liste du {date}", { date: jour(liste.produiteLe) });
  return (
    <aside aria-label={titre} className={cn(CARTE, "flex w-full flex-col xl:w-lg xl:shrink-0")}>
      <header className="flex flex-col gap-space-sm border-b border-line p-space-md">
        <div className="flex items-start justify-between gap-space-sm">
          <div className="min-w-0">
            <h2 className="text-headline-sm text-on-surface">{titre}</h2>
            <p className="mt-0.5 text-caption text-on-surface-variant">
              {liste.valideePar
                ? t("Validée par {nom} le {date}", { nom: liste.valideePar, date: jour(liste.valideeLe) })
                : liste.produitePar
                  ? t("Produite par {nom} le {date}", { nom: liste.produitePar, date: jour(liste.produiteLe) })
                  : t("Produite le {date}", { date: jour(liste.produiteLe) })}
              {liste.empreinte && (
                <>
                  {" · "}
                  {t("empreinte")} <span className="font-mono tabular">{`${liste.empreinte.slice(0, 4)}…${liste.empreinte.slice(-4)}`}</span>
                </>
              )}
            </p>
          </div>
          {ouverte && droits.gerer && (
            <Operation
              titre={t("Annuler le lot ?")}
              description={t("Aucun objet de cette liste ne sera purgé.")}
              action={annulerListe}
              caches={{ id: liste.id }}
              envoi={t("Annuler le lot")}
              iconeEnvoi="block"
              toast={t("Listes de purge")}
              declencheur={(ouvrir) => (
                <button type="button" onClick={ouvrir} className="flex h-8 shrink-0 items-center rounded-lg border border-danger px-space-md text-label-sm font-semibold text-danger transition-colors hover:bg-danger-tint">
                  {t("Annuler le lot…")}
                </button>
              )}
            >
              <Motif id={`annuler-${liste.id}`} />
            </Operation>
          )}
        </div>
        {liste.statut === "grace" && liste.purgeLe && (
          <p className="flex items-start gap-space-sm rounded-lg bg-warning-tint p-space-sm text-body-sm text-warning">
            <span className="material-symbols-outlined text-icon-sm">schedule</span>
            <span>
              <strong className="font-semibold tabular">{t("Purge le {date}", { date: heure(liste.purgeLe) })}</strong>
              {" — "}
              {t("D’ici là, vous pouvez exclure un objet ou annuler le lot.")}
            </span>
          </p>
        )}
        {liste.statut === "a-valider" && droits.valider && (
          <Operation
            titre={t("Valider la liste ?")}
            description={t("La purge aura lieu 48 heures après la validation.")}
            action={validerListe}
            caches={{ id: liste.id }}
            envoi={t("Valider la liste")}
            iconeEnvoi="task_alt"
            toast={t("Listes de purge")}
            declencheur={(ouvrir) => (
              <button type="button" onClick={ouvrir} className={cn(BOUTON_PRIMAIRE, "self-start")}>
                <span className="material-symbols-outlined text-icon-sm">task_alt</span>
                {t("Valider la liste…")}
              </button>
            )}
          >
            <p className="text-body-sm text-on-surface-variant">
              {t("Vous devez être une autre personne que celle qui l’a produite. Votre second facteur peut vous être demandé. D’ici la purge, un objet peut encore être exclu ou le lot annulé.")}
            </p>
          </Operation>
        )}
        {liste.parType.length > 0 && (
          <div className="flex flex-wrap gap-space-xs">
            {liste.parType.map((c) => (
              <span key={c.type} className="rounded-full bg-surface-container px-space-sm py-0.5 text-caption text-on-surface">
                {libelles[c.type] ?? c.type} <strong className="font-semibold tabular">{c.nombre}</strong>
              </span>
            ))}
          </div>
        )}
      </header>
      {liste.objets.length > 0 ? (
        <ul className="flex max-h-112 flex-col divide-y divide-line overflow-y-auto">
          {liste.objets.map((o) => (
            <li key={o.id} className={cn("flex items-center gap-space-sm px-space-md py-space-sm text-body-sm", o.exclu && "text-on-surface-variant")}>
              <div className="min-w-0 flex-1">
                <div className={cn("font-semibold tabular", o.exclu ? "line-through" : "text-on-surface")}>{o.id}</div>
                <div className="text-caption">
                  {o.exclu
                    ? [o.exclusPar && t("Exclu par {nom}", { nom: o.exclusPar }), o.motifExclusion].filter(Boolean).join(" — ")
                    : [libelles[o.type] ?? o.type, o.eligibleDepuis && t("éligible depuis le {date}", { date: jour(o.eligibleDepuis) })].filter(Boolean).join(" · ")}
                </div>
              </div>
              {o.exclu ? (
                <Badge tone="muted">{t("Exclu")}</Badge>
              ) : (
                ouverte &&
                droits.gerer && (
                  <Operation
                    titre={t("Exclure {objet} ?", { objet: o.id })}
                    description={t("L’objet ne sera pas purgé avec cette liste.")}
                    action={exclureObjet}
                    caches={{ id: liste.id, objectId: o.id }}
                    envoi={t("Exclure")}
                    iconeEnvoi="remove_circle"
                    toast={t("Listes de purge")}
                    declencheur={(ouvrir) => (
                      <button type="button" onClick={ouvrir} className={BOUTON_SECONDAIRE}>
                        {t("Exclure…")}
                      </button>
                    )}
                  >
                    <Motif id={`exclure-${o.id}`} />
                  </Operation>
                )
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="p-space-md text-body-sm text-on-surface-variant">{t("{n} objet(s) dans cette liste.", { n: liste.nombre })}</p>
      )}
      <footer className="flex flex-wrap items-center justify-between gap-space-sm border-t border-line p-space-md">
        <p className="text-caption text-on-surface-variant">{t("Identifiants et dates seulement, jamais le contenu.")}</p>
        {liste.statut === "purgee" && (
          <a href={`/administration/retention/certificat/${encodeURIComponent(liste.id)}`} download className={BOUTON_SECONDAIRE}>
            <span className="material-symbols-outlined text-icon-sm">workspace_premium</span>
            {t("Certificat signé")}
          </a>
        )}
      </footer>
    </aside>
  );
}
