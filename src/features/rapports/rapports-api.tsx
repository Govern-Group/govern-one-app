"use client";

import { useState, useTransition } from "react";
import { Badge, type BadgeTone, Button, EmptyState, Field, Icon, Input, MenuActions, Pagination, Select, Textarea, type ElementMenu } from "@/components/ui";
import type { PlanificationReelle, RapportReel, RapportsReels, SectionContenu } from "@/lib/api/rapports-reels";
import { cn } from "@/lib/cn";
import { SECTIONS_RAPPORT, TYPES_RAPPORT } from "./libelles";
import {
  enregistrerModele,
  erratumRapport,
  etapeRapport,
  genererRapport,
  lireDetailPlanification,
  piloterPlanification,
  planifierRapport,
  revoirRapport,
  traduireRapport,
  type DetailPlanification,
  type EtatRapport,
} from "./actions-rapport";
import { Recap } from "@/features/commun/confirmation";
import { ModaleOperation } from "@/features/commun/modale-operation";
import { useT } from "@/i18n/client";

type Operation = (e: EtatRapport, f: FormData) => Promise<EtatRapport>;

/** Ouvre une fenêtre dont le déclencheur caché est actionné par le menu « ⋯ ». */
const ouvrirCachee = (id: string) => document.getElementById(id)?.click();

const CARTE = "rounded-2xl border border-line bg-surface-container-lowest p-space-lg";

export const STATUTS_RAPPORT: Record<string, { libelle: string; ton: BadgeTone }> = {
  draft: { libelle: "Brouillon", ton: "muted" },
  generated: { libelle: "Brouillon", ton: "muted" },
  submitted: { libelle: "En validation", ton: "warning" },
  "in-review": { libelle: "En validation", ton: "warning" },
  returned: { libelle: "Renvoyé", ton: "danger-soft" },
  rejected: { libelle: "Renvoyé", ton: "danger-soft" },
  approved: { libelle: "Validé", ton: "info" },
  frozen: { libelle: "Figé et signé", ton: "success" },
};

const PERIODICITES: Record<string, string> = {
  daily: "Quotidienne",
  weekly: "Hebdomadaire",
  monthly: "Mensuelle",
  quarterly: "Trimestrielle",
};
const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

/** Fenêtre partagée autour d’une action serveur de ce module. */
function Modale(props: Omit<Parameters<typeof ModaleOperation<EtatRapport>>[0], "operation"> & { operation: Operation }) {
  return <ModaleOperation {...props} />;
}

/** Étape du circuit (rafraîchir, soumettre, figer) : confirmée dans la fenêtre partagée. */
function BoutonEtape({
  rapport,
  etape,
  libelle,
  icone,
  variante = "secondary",
  cache,
}: {
  rapport: string;
  etape: string;
  libelle: string;
  icone: string;
  variante?: "primary" | "secondary";
  /** Identifiant du déclencheur caché, actionné depuis un menu. */
  cache?: string;
}) {
  const t = useT();
  const textes: Record<string, string> = {
    refresh: "Les données du rapport sont recalculées ; le brouillon actuel est remplacé.",
    submit: "Le rapport part en validation ; il n’est plus modifiable pendant la revue.",
    freeze: "Le rapport est figé et signé : il ne pourra plus être modifié, seulement corrigé par erratum.",
  };
  return (
    <Modale
      titre={libelle}
      description={t(textes[etape] ?? "Confirmez l’opération ; elle est tracée dans l’historique du rapport.")}
      icone={icone}
      operation={etapeRapport}
      toast={libelle}
      envoyer={libelle}
      declencheur={(ouvrir) =>
        cache ? (
          <button type="button" id={cache} hidden onClick={ouvrir} />
        ) : (
          <Button type="button" size="sm" variant={variante} icon={icone} onClick={ouvrir}>
            {libelle}
          </Button>
        )
      }
    >
      <input type="hidden" name="id" value={rapport} />
      <input type="hidden" name="etape" value={etape} />
      <Recap lignes={[["Rapport", rapport]]} />
    </Modale>
  );
}

/* ------------------------------------------------------------------ En-tête */

export function ActionsEnTeteRapports({ donnees }: { donnees: RapportsReels }) {
  return (
    <div className="flex flex-wrap gap-space-sm">
      <NouveauModele indicateurs={donnees.options.indicateurs} modules={donnees.options.modules} />
      <Generer donnees={donnees} />
      <Planifier donnees={donnees} />
    </div>
  );
}

function NouveauModele({ indicateurs, modules }: { indicateurs: { cle: string; libelle: string }[]; modules: string[] }) {
  const t = useT();
  // Sections de conformité et d’audit : seulement si l’Édition comporte ces modules.
  const sections = Object.entries(SECTIONS_RAPPORT).filter(([cle]) => (cle === "compliance" ? modules.includes("compliance") : cle === "audit-synthesis" ? modules.includes("audit") : true));
  const [choisies, setChoisies] = useState(["text", "risks-top", "actions-overdue", ...(indicateurs.length ? ["kpis"] : [])]);
  return (
    <Modale
      id="nouveau-modele"
      titre={t("Modèle de rapport")}
      description={t("Une clé existante crée une nouvelle version du modèle ; les rapports déjà générés gardent la leur.")}
      operation={enregistrerModele}
      toast={t("Modèle enregistré")}
      envoyer={t("Enregistrer")}
      declencheur={(ouvrir) => (
        <Button variant="secondary" icon="post_add" onClick={ouvrir}>
          Modèle
        </Button>
      )}
    >
      <Field label={t("Intitulé")} required htmlFor="modele-titre">
        <Input id="modele-titre" name="title" required placeholder={t("Rapport trimestriel à la Direction")} />
      </Field>
      <Field label={t("Clé")} required htmlFor="modele-cle" hint={t("Identifiant stable : minuscules et tirets.")}>
        <Input id="modele-cle" name="key" required placeholder="rapport-direction" />
      </Field>
      <Field label={t("Destinataire")} required htmlFor="modele-type">
        <Select
          id="modele-type"
          name="kind"
          options={Object.entries(TYPES_RAPPORT).map(([value, label]) => ({
            value,
            label,
          }))}
        />
      </Field>
      <fieldset className="flex flex-col gap-space-sm">
        <legend className="mb-1 text-label-sm font-semibold text-on-surface">{t("Sections (dans l’ordre)")}</legend>
        {sections.map(([cle, libelle]) => (
          <div key={cle} className="flex flex-col gap-space-xs">
            <label className="flex items-center gap-space-sm text-body-sm text-on-surface">
              <input
                type="checkbox"
                name="sections"
                value={cle}
                checked={choisies.includes(cle)}
                disabled={cle === "kpis" && !indicateurs.length}
                onChange={(e) => setChoisies((c) => (e.target.checked ? [...c, cle] : c.filter((x) => x !== cle)))}
              />{" "}
              {libelle}
              {cle === "kpis" && !indicateurs.length && <span className="text-caption text-on-surface-variant">{t("(définissez d’abord un indicateur sur le tableau de bord)")}</span>}
            </label>
            {cle === "text" && choisies.includes(cle) && (
              <Textarea aria-label={t("Texte de la section")} name="texte" rows={2} required placeholder={t("Message d’introduction du rapport")} className="ml-6" />
            )}
            {cle === "kpis" && choisies.includes(cle) && (
              <div className="ml-6 flex flex-col gap-1">
                {indicateurs.map((i) => (
                  <label key={i.cle} className="flex items-center gap-space-sm text-caption text-on-surface">
                    <input type="checkbox" name="kpiKeys" value={i.cle} defaultChecked /> {t(i.libelle)}
                  </label>
                ))}
              </div>
            )}
            {cle === "risks-top" && choisies.includes(cle) && (
              <label className="ml-6 flex items-center gap-space-sm text-caption text-on-surface-variant">
                {t("Nombre de risques")} <Input name="limit" type="number" min={1} max={50} defaultValue={5} className="w-20" aria-label={t("Nombre de risques")} />
              </label>
            )}
          </div>
        ))}
      </fieldset>
    </Modale>
  );
}

function ChampsModeleEntite({ donnees, prefixe }: { donnees: RapportsReels; prefixe: string }) {
  const t = useT();
  return (
    <>
      <Field label={t("Modèle")} required htmlFor={`${prefixe}-modele`}>
        <Select
          id={`${prefixe}-modele`}
          name="templateKey"
          options={donnees.modeles.map((m) => ({
            value: m.cle,
            label: `${m.titre}${m.version ? ` (v${m.version})` : ""}`,
          }))}
        />
      </Field>
      <Field label={t("Entité")} required htmlFor={`${prefixe}-entite`}>
        <Select
          id={`${prefixe}-entite`}
          name="entityId"
          options={donnees.options.entites.map((e) => ({
            value: e.id,
            label: e.libelle,
          }))}
        />
      </Field>
    </>
  );
}

function Generer({ donnees }: { donnees: RapportsReels }) {
  const t = useT();
  if (!donnees.modeles.length) return null;
  return (
    <Modale
      id="generer-rapport"
      ancre="generer-un-rapport"
      titre={t("Générer un rapport")}
      description={t("Le rapport fige un instantané des données de la période ; il reste rafraîchissable jusqu’à sa soumission.")}
      operation={genererRapport}
      toast={t("Rapport généré")}
      envoyer={t("Générer")}
      declencheur={(ouvrir) => (
        <Button icon="summarize" onClick={ouvrir}>
          Générer
        </Button>
      )}
    >
      <ChampsModeleEntite donnees={donnees} prefixe="gen" />
      <div className="grid grid-cols-2 gap-space-md">
        <Field label={t("Du")} required htmlFor="gen-du">
          <Input id="gen-du" name="from" type="date" required defaultValue={donnees.debutMois} />
        </Field>
        <Field label={t("Au")} required htmlFor="gen-au">
          <Input id="gen-au" name="to" type="date" required defaultValue={donnees.aujourdHui} />
        </Field>
      </div>
      <Field label={t("Titre")} htmlFor="gen-titre" hint={t("Par défaut : celui du modèle.")}>
        <Input id="gen-titre" name="title" />
      </Field>
      <Field label={t("Langue")} htmlFor="gen-langue">
        <Select
          id="gen-langue"
          name="language"
          options={[
            { value: "fr", label: t("Français") },
            { value: "en", label: t("Anglais") },
          ]}
        />
      </Field>
    </Modale>
  );
}

function Planifier({ donnees }: { donnees: RapportsReels }) {
  const t = useT();
  const [periodicite, setPeriodicite] = useState("monthly");
  if (!donnees.modeles.length) return null;
  return (
    <Modale
      id="planifier-rapport"
      titre={t("Planifier une émission")}
      description={t("Le rapport est généré automatiquement et adressé aux destinataires choisis.")}
      operation={planifierRapport}
      toast={t("Émission planifiée")}
      envoyer={t("Planifier")}
      declencheur={(ouvrir) => (
        <Button variant="secondary" icon="schedule_send" onClick={ouvrir}>
          Planifier
        </Button>
      )}
    >
      <ChampsModeleEntite donnees={donnees} prefixe="plan" />
      <div className="grid grid-cols-2 gap-space-md">
        <Field label={t("Périodicité")} required htmlFor="plan-periodicite">
          <Select
            id="plan-periodicite"
            name="periodicity"
            value={periodicite}
            onChange={(e) => setPeriodicite(e.target.value)}
            options={Object.entries(PERIODICITES).map(([value, label]) => ({
              value,
              label,
            }))}
          />
        </Field>
        <Field label={t("Heure")} required htmlFor="plan-heure">
          <Input id="plan-heure" name="time" type="time" required defaultValue="08:00" />
        </Field>
      </div>
      {periodicite === "weekly" && (
        <Field label={t("Jour")} required htmlFor="plan-jour">
          <Select id="plan-jour" name="dayOfWeek" options={JOURS.map((label, k) => ({ value: String(k + 1), label }))} />
        </Field>
      )}
      {(periodicite === "monthly" || periodicite === "quarterly") && (
        <Field label={t("Jour du mois")} required htmlFor="plan-jour-mois" hint={t("31 = dernier jour du mois.")}>
          <Input id="plan-jour-mois" name="dayOfMonth" type="number" min={1} max={31} defaultValue={1} />
        </Field>
      )}
      <fieldset className="flex flex-col gap-space-xs">
        <legend className="mb-1 text-label-sm font-semibold text-on-surface">{t("Destinataires")}</legend>
        {donnees.options.destinataires.map((d) => (
          <label key={d.email} className="flex items-center gap-space-sm text-body-sm text-on-surface">
            <input type="checkbox" name="recipients" value={d.email} /> {d.nom} <span className="text-caption text-on-surface-variant">{d.email}</span>
          </label>
        ))}
      </fieldset>
    </Modale>
  );
}

/* ---------------------------------------------------- Modèles et planifications */

export function ModelesApi({ donnees }: { donnees: RapportsReels }) {
  const t = useT();
  return (
    <>
      <section aria-labelledby="titre-modeles" className={CARTE}>
        <h2 id="titre-modeles" className="mb-space-md text-label-md font-semibold text-on-surface">
          {t("Modèles")}
        </h2>
        {donnees.modeles.length === 0 ? (
          <p className="text-body-sm text-on-surface-variant">{t("Aucun modèle : créez-en un pour générer votre premier rapport.")}</p>
        ) : (
          <ul className="flex flex-col gap-space-sm">
            {donnees.modeles.map((m) => (
              <li key={m.cle} className="rounded bg-surface-container-low p-space-sm">
                <div className="flex items-start justify-between gap-space-sm">
                  <p className="text-body-sm font-semibold text-on-surface">{t(m.titre)}</p>
                  {m.version && (
                    <Badge tone="outline" mono>
                      v{m.version}
                    </Badge>
                  )}
                </div>
                <p className="text-caption text-on-surface-variant">
                  {TYPES_RAPPORT[m.type] ?? m.type} · {m.sections.map((s) => SECTIONS_RAPPORT[s] ?? s).join(", ")}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export function PlanificationsApi({ donnees }: { donnees: RapportsReels }) {
  const t = useT();
  return (
    <>
      <section aria-labelledby="titre-planifs" className={CARTE}>
        <h2 id="titre-planifs" className="mb-space-md text-label-md font-semibold text-on-surface">
          {t("Émissions planifiées")}
        </h2>
        {donnees.planifications.length === 0 ? (
          <p className="text-body-sm text-on-surface-variant">{t("Aucune émission planifiée.")}</p>
        ) : (
          <ul className="flex flex-col gap-space-sm">
            {donnees.planifications.map((p) => (
              <LignePlanification key={p.id} p={p} />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function HistoriquePlanification({ id }: { id: string }) {
  const t = useT();
  const [detail, setDetail] = useState<DetailPlanification | null>(null);
  const [enCours, lancer] = useTransition();
  if (!detail)
    return (
      <Button size="xs" variant="ghost" icon="history" disabled={enCours} className="self-start" onClick={() => lancer(async () => setDetail(await lireDetailPlanification(id)))}>
        {enCours ? t("Chargement…") : t("Occurrences et historique")}
      </Button>
    );
  if (detail.erreur) return <p className="text-caption text-error">{detail.erreur}</p>;
  return (
    <div className="flex flex-col gap-1 rounded bg-surface-container-lowest p-space-xs text-caption text-on-surface-variant">
      {detail.occurrences.length === 0 && detail.historique.length === 0 && <p>{t("Aucune occurrence ni événement.")}</p>}
      {detail.occurrences.map((o, i) => (
        <p key={`o${i}`}>
          <span className="tabular">{o.date}</span> · {o.statut || t("prévue")}
          {o.rapport && ` · ${o.rapport}`}
          {o.detail && ` · ${o.detail}`}
        </p>
      ))}
      {detail.historique.map((h, i) => (
        <p key={`h${i}`}>
          <span className="tabular">{h.date}</span> · {h.action}
          {h.motif && ` · « ${h.motif} »`}
        </p>
      ))}
    </div>
  );
}

function LignePlanification({ p }: { p: PlanificationReelle }) {
  const t = useT();
  const suspendue = p.statut === "paused" || p.statut === "suspended";
  return (
    <li className="flex flex-col gap-space-xs rounded bg-surface-container-low p-space-sm">
      <div className="flex items-start justify-between gap-space-sm">
        <p className="text-body-sm font-semibold text-on-surface">{p.modele}</p>
        <Badge tone={suspendue ? "warning" : "success"}>{suspendue ? t("Suspendue") : t("Active")}</Badge>
      </div>
      <p className="text-caption text-on-surface-variant">
        {PERIODICITES[p.periodicite] ?? p.periodicite}
        {p.jour && `, ${p.jour.startsWith("jour ") ? JOURS[Number(p.jour.slice(5)) - 1]?.toLowerCase() : p.jour}`} à {p.heure}
        {p.prochaine && t(" · prochaine : {prochaine}", { prochaine: p.prochaine })}
      </p>
      <p className="text-caption text-on-surface-variant">
        <Icon name="mail" size="xs" className="mr-1 align-middle" />
        {p.destinataires} destinataire{p.destinataires > 1 ? "s" : ""} · {p.entite}
        {p.reference && ` · ${p.reference}`}
      </p>
      {p.motif && <p className="text-caption italic text-on-surface-variant">{t("Suspendue : « {motif} »", { motif: p.motif })}</p>}
      {p.echecs > 0 && (
        <p className="text-caption text-error">
          {t("{echecs} émission(s) en échec consécutives", {
            echecs: p.echecs,
          })}
        </p>
      )}
      <HistoriquePlanification id={p.id} />
      <Modale
        id={`planif-${p.id}`}
        titre={t("Piloter la planification")}
        description={t("Toute suspension, reprise ou suppression est motivée et tracée.")}
        operation={piloterPlanification}
        toast={t("Planification mise à jour")}
        envoyer={t("Confirmer")}
        declencheur={(ouvrir) => (
          <Button size="xs" variant="ghost" icon="tune" onClick={ouvrir} className="self-start">
            Gérer
          </Button>
        )}
      >
        <input type="hidden" name="id" value={p.id} />
        <Field label={t("Action")} required htmlFor={`planif-action-${p.id}`}>
          <Select
            id={`planif-action-${p.id}`}
            name="action"
            options={[suspendue ? { value: "resume", label: t("Reprendre") } : { value: "pause", label: t("Suspendre") }, { value: "delete", label: t("Supprimer") }]}
          />
        </Field>
        <Field label={t("Motif")} required htmlFor={`planif-motif-${p.id}`} hint={t("20 caractères au moins.")}>
          <Textarea id={`planif-motif-${p.id}`} name="reason" rows={2} required minLength={20} />
        </Field>
      </Modale>
    </li>
  );
}

/* ------------------------------------------------------------------ Rapports */

const A_TRAITER = new Set(["draft", "generated", "returned", "rejected", "approved"]);
const EN_VALIDATION = new Set(["submitted", "in-review"]);
const RENVOYE = new Set(["returned", "rejected"]);
const PAR_PAGE = 8;

type Filtre = "tous" | "a-traiter" | "validation" | "a-figer" | "figes";
const FILTRES: { id: Filtre; libelle: string; garde: (r: RapportReel) => boolean }[] = [
  { id: "tous", libelle: "Tous", garde: () => true },
  { id: "a-traiter", libelle: "À traiter", garde: (r) => A_TRAITER.has(r.statut) },
  { id: "validation", libelle: "En validation", garde: (r) => EN_VALIDATION.has(r.statut) },
  { id: "a-figer", libelle: "À figer et signer", garde: (r) => r.statut === "approved" },
  { id: "figes", libelle: "Figés", garde: (r) => r.statut === "frozen" },
];

/** Avancement dans le circuit : 1 généré, 2 soumis, 3 validé, 4 figé et signé. */
function avancement(statut: string) {
  if (statut === "frozen") return 4;
  if (statut === "approved") return 3;
  if (EN_VALIDATION.has(statut)) return 2;
  return 1;
}

const statutDe = (r: RapportReel) => STATUTS_RAPPORT[r.statut] ?? { libelle: r.statut, ton: "neutral" as BadgeTone };
const jour = (horodatage: string) => horodatage.split(" à ")[0];

/** Liste et détail des rapports. `titre` et `filtres` adaptent la liste à l’onglet qui l’affiche. */
export function RapportsApi({ donnees, titre = "Rapports générés", filtres: proposes = ["tous", "a-traiter", "validation", "figes"] }: { donnees: RapportsReels; titre?: string; filtres?: Filtre[] }) {
  const t = useT();
  const [choix, setChoix] = useState(donnees.rapports[0]?.id ?? "");
  const [filtre, setFiltre] = useState<Filtre>("tous");
  const [recherche, setRecherche] = useState("");
  const [page, setPage] = useState(1);

  if (!donnees.rapports.length)
    return (
      <div className={CARTE}>
        <EmptyState
          icon="summarize"
          title={t("Aucun rapport")}
          description={donnees.modeles.length ? t("Générez un rapport à partir d’un modèle.") : t("Créez d’abord un modèle de rapport, puis générez-le pour une entité et une période.")}
        />
      </div>
    );

  const q = recherche.trim().toLowerCase();
  const filtresVisibles = FILTRES.filter((f) => proposes.includes(f.id));
  const garde = FILTRES.find((f) => f.id === filtre)!.garde;
  const filtres = donnees.rapports.filter((r) => garde(r) && (!q || [r.titre, r.reference, r.entite, r.modele].some((x) => x.toLowerCase().includes(q))));
  // Les rapports en cours d’abord, puis les rapports figés.
  const tries = [...filtres.filter((r) => r.statut !== "frozen"), ...filtres.filter((r) => r.statut === "frozen")];
  const pages = Math.max(1, Math.ceil(tries.length / PAR_PAGE));
  const pageCourante = Math.min(page, pages);
  const tranche = tries.slice((pageCourante - 1) * PAR_PAGE, pageCourante * PAR_PAGE);
  const courant = donnees.rapports.find((r) => r.id === choix) ?? donnees.rapports[0];
  const changer =
    <T,>(f: (v: T) => void) =>
    (v: T) => {
      f(v);
      setPage(1);
    };

  return (
    <div className="grid grid-cols-1 items-start gap-space-md xl:grid-cols-[22rem_minmax(0,1fr)]">
      <aside aria-labelledby="titre-rapports" className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface-container-lowest xl:sticky xl:top-24">
        <div className="flex flex-col gap-space-sm p-space-md pb-space-sm">
          <h2 id="titre-rapports" className="text-label-md font-semibold text-on-surface">
            {t(titre)} <span className="font-medium text-outline tabular">{donnees.rapports.length}</span>
          </h2>
          <Input type="search" value={recherche} onChange={(e) => changer(setRecherche)(e.target.value)} placeholder={t("Titre, référence, entité…")} aria-label={t("Rechercher un rapport")} />
          <div className="flex flex-wrap gap-1" role="group" aria-label={t("Filtrer les rapports")}>
            {filtresVisibles.map((f) => {
              const n = donnees.rapports.filter(f.garde).length;
              const actif = f.id === filtre;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={actif}
                  onClick={() => changer(setFiltre)(f.id)}
                  className={cn(
                    "rounded-full px-2.5 py-1 text-caption font-semibold whitespace-nowrap transition-colors",
                    actif ? "bg-primary-container text-on-primary" : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high",
                  )}
                >
                  {t(f.libelle)} <span className="opacity-70 tabular">{n}</span>
                </button>
              );
            })}
          </div>
        </div>
        {tranche.length === 0 ? (
          <p className="px-space-md pb-space-md text-caption text-on-surface-variant">{t("Aucun rapport ne correspond à ce filtre.")}</p>
        ) : (
          <ul className="flex flex-col gap-0.5 px-1.5 pb-1.5">
            {tranche.map((r, k) => {
              const groupe = r.statut === "frozen" ? t("Clôturés") : t("En cours");
              const precedent = tranche[k - 1];
              const nouveauGroupe = !precedent || (precedent.statut === "frozen") !== (r.statut === "frozen");
              return (
                <li key={r.id}>
                  {nouveauGroupe && <span className="block px-space-sm pt-space-sm pb-1 text-mini font-semibold tracking-wider text-on-surface-variant uppercase">{groupe}</span>}
                  <LigneRapport r={r} actif={r.id === courant.id} onChoisir={() => setChoix(r.id)} />
                </li>
              );
            })}
          </ul>
        )}
        {pages > 1 && (
          <div className="flex items-center justify-between gap-2 border-t border-outline-variant/40 px-space-md py-space-sm text-caption text-on-surface-variant">
            <span className="tabular">{t("{debut} à {fin} sur {total}", { debut: (pageCourante - 1) * PAR_PAGE + 1, fin: (pageCourante - 1) * PAR_PAGE + tranche.length, total: tries.length })}</span>
            <Pagination key={`${filtre}|${q}`} total={pages} defaultPage={pageCourante} onChange={setPage} />
          </div>
        )}
      </aside>
      <DetailRapport key={courant.id} r={courant} />
    </div>
  );
}

function LigneRapport({ r, actif, onChoisir }: { r: RapportReel; actif: boolean; onChoisir: () => void }) {
  const t = useT();
  const s = statutDe(r);
  const etape = avancement(r.statut);
  const renvoye = RENVOYE.has(r.statut);
  return (
    <button
      type="button"
      onClick={onChoisir}
      aria-current={actif}
      className={cn("flex w-full gap-space-sm rounded-xl px-space-sm py-2.5 text-left transition-colors", actif ? "bg-forest-tint" : "hover:bg-surface-container-low")}
    >
      <span className="flex h-10 w-8 flex-none items-center justify-center rounded-md border border-line bg-surface-container-lowest">
        <Icon name={r.statut === "frozen" ? "verified" : "description"} size="sm" className={r.statut === "frozen" ? "text-forest-secondary" : "text-on-surface-variant"} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="min-w-0 flex-1 truncate text-body-sm font-semibold text-on-surface">{t(r.titre)}</span>
          {r.creeLe && <span className="flex-none text-mini text-outline tabular">{jour(r.creeLe)}</span>}
        </span>
        <span className="mt-0.5 block truncate text-mini text-on-surface-variant tabular">
          {r.reference && <span className="font-mono">{r.reference} · </span>}
          {r.periode} · {r.entite}
        </span>
        <span className="mt-1.5 flex items-center gap-2">
          <Badge tone={s.ton}>{t(s.libelle)}</Badge>
          {r.langue && <span className="rounded border border-outline-variant px-1 text-mini font-semibold text-on-surface-variant">{r.langue}</span>}
          <span className="flex-1" />
          <span className="flex gap-0.5" aria-label={t("Étape {n} sur 4", { n: etape })}>
            {[1, 2, 3, 4].map((k) => (
              <span
                key={k}
                className={cn("h-1 w-3.5 rounded-full", k > etape ? "bg-surface-container-high" : renvoye ? "bg-danger" : r.statut === "frozen" ? "bg-forest-secondary" : "bg-primary-container")}
              />
            ))}
          </span>
        </span>
      </span>
    </button>
  );
}

/** Étapes du circuit, datées à partir de l’historique du rapport. */
function Etapes({ r }: { r: RapportReel }) {
  const t = useT();
  const etape = avancement(r.statut);
  const renvoye = RENVOYE.has(r.statut);
  const date = (...libelles: string[]) => [...r.circuit].reverse().find((e) => libelles.includes(e.libelle))?.date ?? "";
  const etapes = [
    { libelle: t("Généré"), detail: date("Généré") || jour(r.creeLe) },
    { libelle: t("Soumis"), detail: date("Soumis à validation") },
    { libelle: t("Validation"), detail: date("Validé") },
    { libelle: t("Figé et signé"), detail: date("Figé et signé") },
  ];
  // Texte de l’étape attendue, selon sa position.
  const attente: Record<number, string> = {
    1: t("Renvoyé à l’auteur : à corriger"),
    2: t("À soumettre à validation"),
    3: t("En attente d’un valideur"),
    4: t("À figer et signer"),
  };
  return (
    <ol className="grid grid-cols-4" aria-label={t("Étapes du rapport")}>
      {etapes.map((e, k) => {
        const n = k + 1;
        // Un renvoi ramène à la première étape ; sinon l’étape attendue suit la dernière franchie.
        const etat = renvoye ? (n === 1 ? "cours" : "afaire") : n <= etape ? "fait" : n === etape + 1 ? "cours" : "afaire";
        return (
          <li key={k} className="flex min-w-0 flex-col gap-1.5">
            <span className="flex items-center">
              <span
                className={cn(
                  "flex h-6 w-6 flex-none items-center justify-center rounded-full text-caption font-bold",
                  etat === "fait" && "bg-primary-container text-on-primary",
                  etat === "cours" && (renvoye ? "border-2 border-danger text-danger" : "border-2 border-warning text-warning"),
                  etat === "afaire" && "bg-surface-container text-outline",
                )}
              >
                {etat === "fait" ? <Icon name="check" size="xs" /> : n}
              </span>
              {k < 3 && <span className={cn("mx-2 h-0.5 flex-1 rounded-full", !renvoye && n < etape ? "bg-primary-container" : "bg-surface-container-high")} />}
            </span>
            <span className={cn("text-label-sm font-semibold", etat === "afaire" ? "text-outline" : "text-on-surface")}>{e.libelle}</span>
            <span className={cn("truncate text-mini tabular", etat === "cours" ? (renvoye ? "text-danger" : "text-warning") : "text-outline")}>{etat === "cours" ? attente[n] : e.detail}</span>
          </li>
        );
      })}
    </ol>
  );
}

function DetailRapport({ r }: { r: RapportReel }) {
  const t = useT();
  const [copie, setCopie] = useState(false);
  const s = statutDe(r);
  const brouillon = ["draft", "generated", "returned", "rejected"].includes(r.statut);
  const enValidation = EN_VALIDATION.has(r.statut);
  const fige = r.statut === "frozen";
  const nom = r.reference || r.titre;
  const ids = { rafraichir: `ouvrir-rafraichir-${r.id}`, erratum: `ouvrir-erratum-${r.id}`, traduire: `ouvrir-traduire-${r.id}` };
  const menu: ElementMenu[] = [];
  if (brouillon) menu.push({ libelle: t("Rafraîchir l’instantané"), icone: "refresh", onSelect: () => ouvrirCachee(ids.rafraichir) });
  if (fige) {
    menu.push({ libelle: t("Manifeste de signature"), icone: "draw", href: `/rapports/${r.id}/signature?nom=${encodeURIComponent(`${nom}.signature.json`)}` });
    menu.push({ libelle: t("Vérifier la signature"), icone: "verified", href: "/rapports/verification", nouvelOnglet: true });
    menu.push("separateur");
    menu.push({ libelle: t("Préparer un erratum"), icone: "edit_note", onSelect: () => ouvrirCachee(ids.erratum) });
    if (!r.lien) menu.push({ libelle: t("Préparer une traduction"), icone: "translate", onSelect: () => ouvrirCachee(ids.traduire) });
  }
  const copier = async () => {
    await navigator.clipboard?.writeText(r.empreinte);
    setCopie(true);
    setTimeout(() => setCopie(false), 1500);
  };
  const raccourcis = r.contenu.map((c, k) => ({ id: `section-${r.id}-${k}`, titre: t(c.titre) }));

  return (
    <article aria-labelledby="titre-detail-rapport" className="flex min-w-0 flex-col gap-space-md">
      <header className="flex flex-col gap-space-md rounded-2xl border border-line bg-surface-container-lowest p-space-lg">
        <div className="flex flex-col gap-space-md lg:flex-row lg:items-start">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge tone={s.ton}>{t(s.libelle)}</Badge>
              {r.langue && <span className="rounded border border-outline-variant px-1.5 text-mini font-semibold text-on-surface-variant">{r.langue}</span>}
              {r.lien && <Badge tone="info">{r.lien === "erratum" ? t("Erratum") : t("Traduction")}</Badge>}
              {r.remplace && <Badge tone="warning">{t("Corrigé par erratum")}</Badge>}
              {r.reference && <span className="ml-1 font-mono text-caption text-outline tabular">{r.reference}</span>}
            </div>
            <h2 id="titre-detail-rapport" className="mt-2 text-headline-sm font-bold text-primary">
              {t(r.titre)}
            </h2>
            <p className="mt-2 flex flex-wrap gap-x-space-md gap-y-1 text-caption text-on-surface-variant">
              {(
                [
                  ["dashboard_customize", `${r.modele}${r.modeleVersion ? ` v${r.modeleVersion}` : ""}`],
                  ["apartment", r.entite],
                  ["date_range", r.periode],
                  ["photo_camera", r.instantaneLe ? t("Instantané du {instantaneLe}", { instantaneLe: r.instantaneLe }) : ""],
                ] as const
              )
                .filter(([, v]) => v)
                .map(([i, v]) => (
                  <span key={i} className="flex items-center gap-1 tabular">
                    <Icon name={i} size="xs" className="text-outline" />
                    {v}
                  </span>
                ))}
            </p>
          </div>
          <div className="flex flex-none flex-wrap items-center gap-space-sm">
            {brouillon && <BoutonEtape rapport={r.id} etape="submit" libelle={t("Soumettre")} icone="send" variante="primary" />}
            {enValidation && <Revoir r={r} />}
            {r.statut === "approved" && <BoutonEtape rapport={r.id} etape="freeze" libelle={t("Figer et signer")} icone="verified" variante="primary" />}
            {fige && (
              <a
                href={`/rapports/${r.id}/export?nom=${encodeURIComponent(`${nom}.pdf`)}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary-container px-space-md text-label-sm font-semibold text-on-primary hover:bg-primary"
              >
                <Icon name="picture_as_pdf" size="xs" /> {t("PDF signé")}
              </a>
            )}
            {menu.length > 0 && <MenuActions label={t("Plus d’opérations")} elements={menu} className="border border-outline-variant bg-surface-container-lowest" />}
          </div>
        </div>
        <div className="border-t border-outline-variant/30 pt-space-md">
          <Etapes r={r} />
        </div>
        {/* Fenêtres ouvertes depuis le menu « ⋯ ». */}
        {brouillon && <BoutonEtape rapport={r.id} etape="refresh" libelle={t("Rafraîchir")} icone="refresh" cache={ids.rafraichir} />}
        {fige && <Erratum r={r} cache={ids.erratum} />}
        {fige && !r.lien && <Traduire r={r} cache={ids.traduire} />}
      </header>

      <div className="grid grid-cols-1 items-start gap-space-md 2xl:grid-cols-[minmax(0,1fr)_18rem]">
        <section aria-label={t("Contenu de l’instantané")} className="overflow-hidden rounded-2xl border border-line bg-surface-container-lowest">
          <div className="flex flex-wrap items-center gap-2 border-b border-outline-variant/30 bg-surface-container-low px-space-md py-2 text-caption text-on-surface-variant">
            <Icon name="article" size="xs" />
            {t("Contenu de l’instantané · {n} section(s)", { n: r.contenu.length })}
            <span className="flex-1" />
            {raccourcis.length > 1 &&
              raccourcis.map((x) => (
                <a key={x.id} href={`#${x.id}`} className="rounded-full px-2 py-0.5 font-semibold hover:bg-surface-container-lowest hover:text-on-surface">
                  {x.titre}
                </a>
              ))}
          </div>
          <div className="flex max-w-3xl flex-col gap-space-xl px-space-xl py-space-lg">
            {r.contenu.length === 0 ? (
              <p className="text-body-sm text-on-surface-variant">{t("Le contenu sera visible une fois l’instantané pris.")}</p>
            ) : (
              r.contenu.map((c, k) => <SectionRapport key={c.cle} id={raccourcis[k].id} numero={k + 1} c={c} />)
            )}
          </div>
        </section>

        <aside className="grid grid-cols-1 items-start gap-space-md md:grid-cols-2 2xl:grid-cols-1">
          {r.circuit.length > 0 && (
            <section aria-label={t("Circuit de validation")} className="rounded-2xl border border-line bg-surface-container-lowest p-space-md">
              <h3 className="text-mini font-semibold tracking-wider text-on-surface-variant uppercase">{t("Circuit de validation")}</h3>
              <ol className="mt-space-sm flex flex-col">
                {r.circuit.map((e, k) => (
                  <li key={k} className="relative flex gap-2.5 pb-space-sm last:pb-0">
                    {k < r.circuit.length - 1 && <span className="absolute top-6 bottom-0 left-3 w-0.5 bg-surface-container-high" aria-hidden />}
                    <span className={cn("flex h-6 w-6 flex-none items-center justify-center rounded-full", e.libelle === "Renvoyé" ? "bg-danger-tint text-danger" : "bg-forest-tint text-primary")}>
                      <Icon name={ICONES_CIRCUIT[e.libelle] ?? "radio_button_checked"} size="xs" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-label-sm font-semibold text-on-surface">{t(e.libelle)}</span>
                      <span className="block text-mini text-on-surface-variant tabular">
                        {e.auteur}
                        {e.date && ` · ${e.date}`}
                      </span>
                      {e.commentaire && <span className="mt-0.5 block text-mini text-on-surface-variant italic">« {e.commentaire} »</span>}
                    </span>
                  </li>
                ))}
                {enValidation && (
                  <li className="flex gap-2.5 pt-space-sm">
                    <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-warning-tint text-warning">
                      <Icon name="hourglass_top" size="xs" />
                    </span>
                    <span>
                      <span className="block text-label-sm font-semibold text-on-surface">{t("En attente de validation")}</span>
                      <span className="block text-mini text-on-surface-variant">{t("Un autre membre habilité")}</span>
                    </span>
                  </li>
                )}
              </ol>
              {!fige && (
                <p className="mt-space-sm rounded-lg bg-surface-container-low p-2 text-mini text-on-surface-variant">
                  {t("Quatre yeux : le rapport doit être validé par une autre personne que son auteur.")}
                </p>
              )}
            </section>
          )}
          <section aria-label={t("Intégrité")} className="rounded-2xl border border-line bg-surface-container-lowest p-space-md">
            <h3 className="text-mini font-semibold tracking-wider text-on-surface-variant uppercase">{t("Intégrité")}</h3>
            <div className="mt-space-sm flex flex-col gap-space-sm text-caption">
              <div className="flex items-start gap-2">
                <Icon name="fingerprint" size="sm" className={r.empreinte ? "text-forest-secondary" : "text-outline"} />
                <div className="min-w-0 flex-1">
                  <span className="block text-on-surface-variant">{t("Empreinte de l’instantané")}</span>
                  {r.empreinte ? (
                    <button
                      type="button"
                      onClick={copier}
                      title={t("Copier l’empreinte SHA-256")}
                      className="mt-0.5 flex max-w-full items-center gap-1 font-mono text-mini text-on-surface hover:text-primary"
                    >
                      <span className="truncate">{r.empreinte}</span>
                      <Icon name={copie ? "check" : "content_copy"} size="xs" className="flex-none text-outline" />
                    </button>
                  ) : (
                    <span className="block text-mini text-outline">{t("Calculée à la prise de l’instantané")}</span>
                  )}
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Icon name="draw" size="sm" className={fige ? "text-forest-secondary" : "text-outline"} />
                <div>
                  <span className={cn("block", fige ? "text-on-surface" : "text-on-surface-variant")}>{fige ? t("Signé électroniquement") : t("Signature électronique")}</span>
                  <span className="block text-mini text-outline">{fige ? t("PDF scellé : il ne change plus") : t("Posée au moment du gel, après validation")}</span>
                </div>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </article>
  );
}

const ICONES_CIRCUIT: Record<string, string> = {
  Généré: "add_circle",
  "Instantané rafraîchi": "refresh",
  "Soumis à validation": "send",
  Validé: "fact_check",
  Renvoyé: "undo",
  "Figé et signé": "verified",
  "Erratum préparé": "edit_note",
  "Traduction préparée": "translate",
};

/** Section numérotée de l’instantané ; les indicateurs s’affichent en tuiles. */
function SectionRapport({ id, numero, c }: { id: string; numero: number; c: SectionContenu }) {
  const t = useT();
  const tuiles = c.cle.startsWith("kpis") && c.lignes.length > 0 && c.lignes.length <= 6;
  return (
    <section id={id} aria-label={t(c.titre)} className="flex scroll-mt-28 flex-col gap-space-sm">
      <h3 className="text-mini font-semibold tracking-wider text-forest-secondary uppercase">
        {numero} · {t(c.titre)}
      </h3>
      {c.texte && <p className="text-body-md leading-relaxed whitespace-pre-line text-on-surface-variant">{t(c.texte)}</p>}
      {tuiles ? (
        <div className="grid grid-cols-1 gap-space-sm sm:grid-cols-3">
          {c.lignes.map((l, k) => (
            <div key={k} className="rounded-xl border border-outline-variant/40 p-space-sm">
              <span className="block text-caption text-on-surface-variant">{t(l.libelle)}</span>
              <span className="mt-1 block text-headline-sm font-bold text-on-surface tabular">{l.valeur}</span>
              {l.detail && <span className="block text-mini text-outline">{l.detail}</span>}
            </div>
          ))}
        </div>
      ) : (
        c.lignes.length > 0 && (
          <ul className="divide-y divide-outline-variant/30 border-y border-outline-variant/30">
            {c.lignes.map((l, k) => (
              <li key={k} className="flex items-center justify-between gap-space-md py-2 text-body-sm">
                <span className="min-w-0 text-on-surface">
                  {t(l.libelle)}
                  {l.detail && <span className="ml-2 text-caption text-on-surface-variant">{l.detail}</span>}
                </span>
                <span className="font-semibold text-on-surface tabular">{l.valeur}</span>
              </li>
            ))}
          </ul>
        )
      )}
      {!c.texte && c.lignes.length === 0 && (
        <p className="flex items-center gap-2 rounded-lg bg-success-tint px-space-sm py-2 text-body-sm text-success">
          <Icon name="check_circle" size="sm" />
          {t("Rien à signaler sur la période.")}
        </p>
      )}
    </section>
  );
}

function Revoir({ r }: { r: RapportReel }) {
  const t = useT();
  return (
    <Modale
      id={`revue-${r.id}`}
      titre={t("Valider le rapport")}
      description={t("La validation revient à une autre personne que l’auteur ; un renvoi est motivé.")}
      operation={revoirRapport}
      toast={t("Revue enregistrée")}
      envoyer={t("Enregistrer")}
      declencheur={(ouvrir) => (
        <Button size="sm" icon="fact_check" onClick={ouvrir}>
          Revoir
        </Button>
      )}
    >
      <input type="hidden" name="id" value={r.id} />
      <Field label={t("Décision")} required htmlFor={`revue-decision-${r.id}`}>
        <Select
          id={`revue-decision-${r.id}`}
          name="decision"
          options={[
            { value: "valider", label: t("Valider") },
            { value: "renvoyer", label: t("Renvoyer à l’auteur") },
          ]}
        />
      </Field>
      <Field label={t("Commentaire")} htmlFor={`revue-com-${r.id}`} hint={t("Obligatoire pour un renvoi.")}>
        <Textarea id={`revue-com-${r.id}`} name="comment" rows={3} />
      </Field>
    </Modale>
  );
}

function Erratum({ r, cache }: { r: RapportReel; cache?: string }) {
  const t = useT();
  return (
    <Modale
      id={`erratum-${r.id}`}
      titre={t("Préparer un erratum")}
      description={t("Le rapport figé reste intact ; l’erratum le corrige et suit à son tour le circuit de validation.")}
      operation={erratumRapport}
      toast={t("Erratum préparé")}
      envoyer={t("Préparer")}
      declencheur={(ouvrir) =>
        cache ? (
          <button type="button" id={cache} hidden onClick={ouvrir} />
        ) : (
          <Button size="sm" variant="secondary" icon="edit_note" onClick={ouvrir}>
            Erratum
          </Button>
        )
      }
    >
      <input type="hidden" name="id" value={r.id} />
      <Field label={t("Motif")} required htmlFor={`erratum-motif-${r.id}`} hint={t("20 caractères au moins.")}>
        <Textarea id={`erratum-motif-${r.id}`} name="reason" rows={2} required minLength={20} />
      </Field>
      <Field label={t("Correction")} required htmlFor={`erratum-corr-${r.id}`}>
        <Textarea id={`erratum-corr-${r.id}`} name="correction" rows={3} required />
      </Field>
    </Modale>
  );
}

function Traduire({ r, cache }: { r: RapportReel; cache?: string }) {
  const t = useT();
  const cible = r.langue === "EN" ? "fr" : "en";
  return (
    <Modale
      id={`traduction-${r.id}`}
      titre={t("Préparer une traduction")}
      description={t("Une version du rapport figé dans l’autre langue est préparée à partir du même instantané ; elle suit son propre circuit de validation.")}
      operation={traduireRapport}
      toast={t("Traduction préparée")}
      envoyer={t("Préparer")}
      declencheur={(ouvrir) =>
        cache ? (
          <button type="button" id={cache} hidden onClick={ouvrir} />
        ) : (
          <Button size="sm" variant="ghost" icon="translate" onClick={ouvrir}>
            Traduire
          </Button>
        )
      }
    >
      <input type="hidden" name="id" value={r.id} />
      <Field label={t("Langue")} required htmlFor={`traduction-langue-${r.id}`}>
        <Select
          id={`traduction-langue-${r.id}`}
          name="language"
          defaultValue={cible}
          options={[
            { value: "fr", label: t("Français") },
            { value: "en", label: t("Anglais") },
          ]}
        />
      </Field>
    </Modale>
  );
}
