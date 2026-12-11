"use client";

import Link from "next/link";
import { useCallback, useMemo, useState, type ReactNode } from "react";
import { Drawer, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Decision, RegistreDecisions, StatutExecution, TypeDecision } from "@/types/gouvernance-decisions";
import { DetailDecision, PiedDetailDecision } from "./detail-decision";
import { BadgeStatutExecution, BadgeType, BarreAvancement, MentionEcheance, type LigneDecision } from "./elements";
import { ModaleExecution } from "./modale-execution";
import { dateCourte, ecartJours, normaliser, statutEffectif, STYLES_STATUT } from "./outils";
import { useT } from "@/i18n/client";

type CleTri = "reference" | "date" | "echeance" | "statut" | "avancement";
type Tri = { cle: CleTri; sens: 1 | -1 };

const ORDRE_STATUT: Record<StatutExecution, number> = { "en-retard": 0, "en-cours": 1, "a-lancer": 2, executee: 3 };

const SELECT = "h-input w-full cursor-pointer appearance-none rounded-lg bg-surface-container-low pr-8 pl-3 text-body-sm font-medium text-on-surface focus:bg-surface-container focus:outline-hidden";

function SelectFiltre({ value, onChange, label, children }: { value: string; onChange: (v: string) => void; label: string; children: ReactNode }) {
  return (
    <div className="relative min-w-40 flex-1 sm:flex-none">
      <select aria-label={label} className={SELECT} value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
      <span className="material-symbols-outlined pointer-events-none absolute top-2.5 right-2 text-icon-md text-on-surface-variant">expand_more</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Indicateurs                                                         */
/* ------------------------------------------------------------------ */

function CarteKpi({ libelle, icone, iconeClasse, children, pied }: { libelle: string; icone: string; iconeClasse: string; children: ReactNode; pied: ReactNode }) {
  return (
    <div className="flex flex-col justify-between rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="flex items-start justify-between gap-space-sm">
        <div className="flex min-w-0 flex-col">
          <span className="font-caption text-caption font-medium tracking-wider text-on-surface-variant uppercase">{libelle}</span>
          {children}
        </div>
        <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-container-low", iconeClasse)}>
          <span className="material-symbols-outlined text-icon-lg">{icone}</span>
        </div>
      </div>
      <div className="-mx-space-xl mt-space-md -mb-space-xl flex min-h-9 items-center justify-between gap-space-sm rounded-b-xl bg-surface-container-low/60 px-space-xl py-space-sm">{pied}</div>
    </div>
  );
}

const VALEUR = "tabular font-headline-md text-headline-md font-semibold";
const LIEN_PIED = "flex items-center gap-0.5 font-caption text-caption font-semibold text-primary transition-colors hover:text-secondary";

/* ------------------------------------------------------------------ */
/* Registre                                                            */
/* ------------------------------------------------------------------ */

function EnTeteTri({ tri, onTrier, cle, children, className }: { tri: Tri; onTrier: (c: CleTri) => void; cle: CleTri; children: ReactNode; className?: string }) {
  const actif = tri.cle === cle;
  return (
    <th className={cn("px-space-md py-3 font-semibold", className)} aria-sort={actif ? (tri.sens === 1 ? "ascending" : "descending") : "none"}>
      <button type="button" onClick={() => onTrier(cle)} className={cn("inline-flex items-center gap-0.5 uppercase transition-colors hover:text-primary", actif && "text-primary")}>
        {children}
        <span className="material-symbols-outlined text-icon-xs">{actif ? (tri.sens === 1 ? "arrow_upward" : "arrow_downward") : "unfold_more"}</span>
      </button>
    </th>
  );
}

function horodatageCourant(dateReference: string) {
  const maintenant = new Date();
  const hh = String(maintenant.getHours()).padStart(2, "0");
  const mm = String(maintenant.getMinutes()).padStart(2, "0");
  return `${dateCourte(dateReference)} ${hh}:${mm}`;
}

/** Registre filtrable des décisions et mandats, indicateurs d'exécution et tiroir de détail. */
export function RegistreDecisionsClient({ registre }: { registre: RegistreDecisions }) {
  const trad = useT();
  const toast = useToast();
  const [modifs, setModifs] = useState<Record<string, Decision>>({});
  const [recherche, setRecherche] = useState("");
  const [instance, setInstance] = useState("");
  const [type, setType] = useState("");
  const [statut, setStatut] = useState("");
  const [porteur, setPorteur] = useState("");
  const [horizon, setHorizon] = useState(false);
  const [tri, setTri] = useState<Tri>({ cle: "date", sens: -1 });
  const [reference, setReference] = useState<string | null>(null);
  const [ouvert, setOuvert] = useState(false);
  const [aExecuter, setAExecuter] = useState<string | null>(null);

  const ref = registre.dateReference;
  const libelleType = (id: TypeDecision) => registre.types.find((t) => t.id === id)?.libelle ?? id;
  const libelleStatut = (id: StatutExecution) => registre.statuts.find((s) => s.id === id)?.libelle ?? id;

  const lignes = useMemo<LigneDecision[]>(
    () =>
      registre.decisions.map((base) => {
        const d = modifs[base.reference] ?? base;
        const seance = registre.seances.find((s) => s.reference === d.seance);
        const inst = registre.instances.find((i) => i.id === seance?.instance);
        return {
          ...d,
          statutEffectif: statutEffectif(d, ref),
          instance: inst?.libelle ?? "",
          instanceCourte: inst?.court ?? "",
          dateSeance: seance?.date ?? "",
          titreSeance: seance?.titre ?? "",
          joursRestants: ecartJours(ref, d.echeance),
        };
      }),
    [registre, modifs, ref],
  );

  const porteurs = useMemo(() => [...new Set(registre.decisions.map((d) => d.porteur))].sort((a, b) => a.localeCompare(b, "fr")), [registre.decisions]);

  const filtrees = useMemo(() => {
    const q = normaliser(recherche.trim());
    const resultat = lignes.filter((d) => {
      const seance = registre.seances.find((s) => s.reference === d.seance);
      return (
        (!q || normaliser(`${d.reference} ${d.intitule} ${d.porteur} ${d.mandataire.nom} ${d.seance} ${d.texte}`).includes(q)) &&
        (!instance || seance?.instance === instance) &&
        (!type || d.type === type) &&
        (!statut || d.statutEffectif === statut) &&
        (!porteur || d.porteur === porteur) &&
        (!horizon || (d.statutEffectif !== "executee" && d.joursRestants >= 0 && d.joursRestants <= registre.horizonJours))
      );
    });
    const valeur = (d: LigneDecision): string | number => {
      switch (tri.cle) {
        case "reference":
          return d.reference;
        case "date":
          return d.dateSeance;
        case "echeance":
          return d.echeance;
        case "statut":
          return ORDRE_STATUT[d.statutEffectif];
        case "avancement":
          return d.avancement;
      }
    };
    return [...resultat].sort((a, b) => {
      const va = valeur(a);
      const vb = valeur(b);
      const c = typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb), "fr", { numeric: true });
      return c !== 0 ? c * tri.sens : a.reference.localeCompare(b.reference, "fr", { numeric: true });
    });
  }, [lignes, recherche, instance, type, statut, porteur, horizon, tri, registre.seances, registre.horizonJours]);

  /* Indicateurs */
  const total = lignes.length;
  const executees = lignes.filter((d) => d.statutEffectif === "executee").length;
  const enRetard = lignes.filter((d) => d.statutEffectif === "en-retard").sort((a, b) => a.joursRestants - b.joursRestants);
  const aTrenteJours = lignes.filter((d) => d.statutEffectif !== "executee" && d.joursRestants >= 0 && d.joursRestants <= registre.horizonJours).sort((a, b) => a.joursRestants - b.joursRestants);
  const taux = total ? Math.round((executees / total) * 100) : 0;
  const mandats = lignes.filter((d) => d.type === "mandat").length;

  const selection = lignes.find((d) => d.reference === reference) ?? null;
  const decisionAExecuter = lignes.find((d) => d.reference === aExecuter) ?? null;

  const filtresActifs = Boolean(recherche || instance || type || statut || porteur || horizon);
  const reinitialiser = () => {
    setRecherche("");
    setInstance("");
    setType("");
    setStatut("");
    setPorteur("");
    setHorizon(false);
  };

  const ouvrir = (r: string) => {
    setReference(r);
    setOuvert(true);
  };
  const fermer = useCallback(() => setOuvert(false), []);

  const modifier = (r: string, f: (d: Decision) => Decision) =>
    setModifs((m) => {
      const actuelle = m[r] ?? registre.decisions.find((d) => d.reference === r);
      return actuelle ? { ...m, [r]: f(actuelle) } : m;
    });

  const relancer = (d: LigneDecision) => {
    modifier(d.reference, (x) => ({
      ...x,
      historique: [...x.historique, { horodatage: horodatageCourant(ref), auteur: "Adesuwa Okonkwo", libelle: trad("Relance adressée au porteur ({nom})", { nom: x.mandataire.nom }), icone: "send" }],
    }));
    toast({
      title: trad("Relance envoyée"),
      description: trad("{nom} ({porteur}) relancé·e pour {reference}, échéance du {v4}.", { nom: d.mandataire.nom, porteur: d.porteur, reference: d.reference, v4: dateCourte(d.echeance) }),
      tone: "info",
    });
  };

  const executer = (r: string, commentaire: string) => {
    modifier(r, (x) => ({
      ...x,
      statut: "executee",
      avancement: 100,
      livrables: x.livrables.map((l) => ({ ...l, fait: true })),
      jalons: x.jalons.map((j) => ({ ...j, fait: true })),
      historique: [
        ...x.historique,
        {
          horodatage: horodatageCourant(ref),
          auteur: "Adesuwa Okonkwo",
          libelle: commentaire ? `Exécution constatée : ${commentaire}` : "Exécution constatée et inscrite au registre",
          icone: "task_alt",
        },
      ],
    }));
    setAExecuter(null);
    toast({ title: trad("Décision marquée exécutée"), description: trad("{r} est inscrite comme exécutée au registre des délibérations.", { r }) });
  };

  const trier = (cle: CleTri) => setTri((t) => (t.cle === cle ? { cle, sens: t.sens === 1 ? -1 : 1 } : { cle, sens: cle === "date" || cle === "avancement" ? -1 : 1 }));

  return (
    <>
      <div className="grid grid-cols-1 gap-space-xl sm:grid-cols-2 xl:grid-cols-4">
        <CarteKpi
          libelle={trad("Décisions au registre")}
          icone="gavel"
          iconeClasse="text-primary-container"
          pied={
            <>
              <span className="font-caption text-caption text-on-surface-variant">
                {trad("{length} séances • {length_} instances", { length: registre.seances.length, length_: registre.instances.length })}
              </span>
              <span className="font-caption text-caption font-medium text-on-surface">{mandats} mandats</span>
            </>
          }
        >
          <span className={cn(VALEUR, "mt-1 text-on-surface")}>{total}</span>
        </CarteKpi>
        <CarteKpi
          libelle={trad("Taux d'exécution")}
          icone="task_alt"
          iconeClasse="text-secondary"
          pied={
            <>
              <span className="font-caption text-caption text-on-surface-variant">
                <strong className="tabular text-on-surface">{executees}</strong> {trad("exécutées sur")} <span className="tabular">{total}</span>
              </span>
              <span className="tabular font-caption text-caption font-medium text-on-surface">{total - executees} ouvertes</span>
            </>
          }
        >
          <div className="mt-1 flex items-center gap-space-md">
            <span className={cn(VALEUR, "text-on-surface")}>{taux} %</span>
            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-surface-container">
              <div className="h-full rounded-full bg-secondary" style={{ width: `${taux}%` }} />
            </div>
          </div>
        </CarteKpi>
        <CarteKpi
          libelle={trad("En retard")}
          icone="notification_important"
          iconeClasse="text-error"
          pied={
            <>
              <span className="min-w-0 truncate font-caption text-caption text-on-surface-variant">
                {enRetard[0] ? (
                  <>
                    {trad("Retard max :")} <span className="tabular font-medium text-on-surface">{-enRetard[0].joursRestants} j</span>
                  </>
                ) : (
                  trad("Aucun retard d'exécution")
                )}
              </span>
              {enRetard.length > 0 && (
                <button
                  type="button"
                  className={LIEN_PIED}
                  onClick={() => {
                    reinitialiser();
                    setStatut("en-retard");
                  }}
                >
                  {trad("Filtrer")}
                  <span className="material-symbols-outlined text-icon-sm">arrow_forward</span>
                </button>
              )}
            </>
          }
        >
          <div className="mt-1 flex items-baseline gap-space-xs">
            <span className={cn(VALEUR, enRetard.length ? "text-error" : "text-on-surface")}>{enRetard.length}</span>
            <span className="font-caption text-caption text-on-surface-variant">{trad("décisions")}</span>
          </div>
        </CarteKpi>
        <CarteKpi
          libelle={trad("Échéances à {horizonJours} jours", { horizonJours: registre.horizonJours })}
          icone="event_upcoming"
          iconeClasse="text-risk-eleve-fg"
          pied={
            <>
              <span className="min-w-0 truncate font-caption text-caption text-on-surface-variant">
                {aTrenteJours[0] ? (
                  <>
                    {trad("Prochaine :")} <span className="tabular font-medium text-on-surface">{dateCourte(aTrenteJours[0].echeance)}</span>
                  </>
                ) : (
                  trad("Aucune échéance proche")
                )}
              </span>
              {aTrenteJours.length > 0 && (
                <button
                  type="button"
                  className={LIEN_PIED}
                  onClick={() => {
                    reinitialiser();
                    setHorizon(true);
                  }}
                >
                  {trad("Filtrer")}
                  <span className="material-symbols-outlined text-icon-sm">arrow_forward</span>
                </button>
              )}
            </>
          }
        >
          <div className="mt-1 flex items-baseline gap-space-xs">
            <span className={cn(VALEUR, "text-on-surface")}>{aTrenteJours.length}</span>
            <span className="font-caption text-caption text-on-surface-variant">{trad("à échoir")}</span>
          </div>
        </CarteKpi>
      </div>

      <section aria-label={trad("Registre des décisions et mandats")} className="overflow-hidden rounded-xl bg-surface-container-lowest shadow-xs">
        <div className="flex flex-col gap-space-md p-space-xl">
          <div className="flex flex-wrap items-center justify-between gap-space-sm">
            <div>
              <h2 className="font-headline-sm text-headline-sm text-on-surface">{trad("Registre des décisions & mandats")}</h2>
              <p className="font-caption text-caption text-on-surface-variant">
                {trad("Suivi d'exécution au")} <span className="tabular">{dateCourte(ref)}</span> • {registre.registre.identifiant}
              </p>
            </div>
            <span className="tabular font-caption text-caption text-on-surface-variant">
              <strong className="text-on-surface">{filtrees.length}</strong> / {total} décisions affichées
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-space-sm">
            <div className="relative w-full lg:w-64">
              <span className="material-symbols-outlined absolute top-2.5 left-3 text-icon-md text-on-surface-variant">search</span>
              <input
                className="h-input w-full rounded-lg bg-surface-container-low pr-space-md pl-9 text-body-sm text-on-surface transition-all placeholder:text-on-surface-variant focus:bg-surface-container-lowest focus:outline-hidden"
                placeholder={trad("Référence, intitulé, porteur…")}
                type="search"
                aria-label={trad("Rechercher une décision")}
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
              />
            </div>
            <SelectFiltre label={trad("Instance")} value={instance} onChange={setInstance}>
              <option value="">{trad("Toutes instances")}</option>
              {registre.instances.map((i) => (
                <option key={i.id} value={i.id}>
                  {trad(i.libelle)}
                </option>
              ))}
            </SelectFiltre>
            <SelectFiltre label={trad("Type")} value={type} onChange={setType}>
              <option value="">{trad("Tous types")}</option>
              {registre.types.map((t) => (
                <option key={t.id} value={t.id}>
                  {trad(t.libelle)}
                </option>
              ))}
            </SelectFiltre>
            <SelectFiltre label={trad("Statut d'exécution")} value={statut} onChange={setStatut}>
              <option value="">{trad("Tous statuts")}</option>
              {registre.statuts.map((s) => (
                <option key={s.id} value={s.id}>
                  {trad(s.libelle)}
                </option>
              ))}
            </SelectFiltre>
            <SelectFiltre label={trad("Porteur")} value={porteur} onChange={setPorteur}>
              <option value="">{trad("Tous porteurs")}</option>
              {porteurs.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </SelectFiltre>
            <button
              type="button"
              aria-pressed={horizon}
              onClick={() => setHorizon((h) => !h)}
              className={cn(
                "flex h-input shrink-0 items-center gap-space-xs rounded-lg px-space-md text-body-sm font-medium transition-colors",
                horizon ? "bg-primary-container text-on-primary" : "bg-surface-container-low text-on-surface hover:bg-surface-container",
              )}
            >
              <span className="material-symbols-outlined text-icon-md">event_upcoming</span>
              {trad("Échéance ≤ {horizonJours} j", { horizonJours: registre.horizonJours })}
            </button>
            <button
              type="button"
              title={trad("Réinitialiser les filtres")}
              aria-label={trad("Réinitialiser les filtres")}
              disabled={!filtresActifs}
              onClick={reinitialiser}
              className="flex h-input w-input shrink-0 items-center justify-center rounded-lg bg-surface-container-low text-on-surface-variant transition-colors hover:bg-surface-container disabled:opacity-40"
            >
              <span className="material-symbols-outlined text-icon-md">filter_alt_off</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-surface-container-low/70 font-caption text-caption tracking-wider text-on-surface-variant uppercase">
                <EnTeteTri tri={tri} onTrier={trier} cle="reference" className="pl-space-xl">
                  {trad("Référence & intitulé")}
                </EnTeteTri>
                <EnTeteTri tri={tri} onTrier={trier} cle="date">
                  {trad("Instance & séance")}
                </EnTeteTri>
                <th className="px-space-md py-3 font-semibold">{trad("Porteur")}</th>
                <EnTeteTri tri={tri} onTrier={trier} cle="echeance">
                  {trad("Échéance")}
                </EnTeteTri>
                <EnTeteTri tri={tri} onTrier={trier} cle="statut">
                  {trad("Statut")}
                </EnTeteTri>
                <EnTeteTri tri={tri} onTrier={trier} cle="avancement">
                  {trad("Avancement")}
                </EnTeteTri>
                <th className="w-10 py-3 pr-space-xl pl-space-xs">
                  <span className="sr-only">{trad("Détail")}</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container font-body-sm text-body-sm">
              {filtrees.map((d) => {
                const active = ouvert && d.reference === reference;
                return (
                  <tr
                    key={d.reference}
                    tabIndex={0}
                    aria-selected={active}
                    onClick={() => ouvrir(d.reference)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        ouvrir(d.reference);
                      }
                    }}
                    className={cn("group cursor-pointer align-top transition-colors", active ? "bg-surface-container-low" : "hover:bg-surface-container-low/50")}
                  >
                    <td className="relative py-3 pr-space-md pl-space-xl">
                      {active && <div className="absolute top-0 bottom-0 left-0 w-1 bg-primary-container" />}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="tabular font-mono text-caption font-semibold text-primary-container">{d.reference}</span>
                        <BadgeType type={d.type} libelle={libelleType(d.type)} />
                      </div>
                      <span className="mt-0.5 line-clamp-2 font-label-md text-label-sm font-semibold text-on-surface transition-colors group-hover:text-primary">{trad(d.intitule)}</span>
                    </td>
                    <td className="px-space-md py-3">
                      <span className="block text-caption font-medium whitespace-nowrap text-on-surface">{d.instanceCourte}</span>
                      <Link
                        href="/gouvernance/reunions"
                        onClick={(e) => e.stopPropagation()}
                        title={d.titreSeance}
                        className="tabular inline-flex items-center gap-0.5 font-mono text-caption whitespace-nowrap text-secondary hover:text-primary hover:underline"
                      >
                        {d.seance}
                      </Link>
                      <span className="tabular block font-mono text-caption whitespace-nowrap text-on-surface-variant">{dateCourte(d.dateSeance)}</span>
                    </td>
                    <td className="px-space-md py-3">
                      <span className="block text-caption font-medium text-on-surface">{d.porteur}</span>
                      <span className="block text-caption text-on-surface-variant">{d.mandataire.nom}</span>
                    </td>
                    <td className="px-space-md py-3 whitespace-nowrap">
                      <span className="tabular block font-mono text-caption text-on-surface">{dateCourte(d.echeance)}</span>
                      <span className="tabular block text-caption">
                        <MentionEcheance ligne={d} horizon={registre.horizonJours} />
                      </span>
                    </td>
                    <td className="px-space-md py-3">
                      <BadgeStatutExecution statut={d.statutEffectif} libelle={libelleStatut(d.statutEffectif)} />
                    </td>
                    <td className="px-space-md py-3">
                      <div className="flex items-center gap-2 pt-1">
                        <BarreAvancement valeur={d.avancement} statut={d.statutEffectif} className="w-14" />
                        <span className="tabular w-9 text-right font-mono text-caption font-semibold text-on-surface">{d.avancement} %</span>
                      </div>
                    </td>
                    <td className={cn("py-3 pr-space-xl pl-space-xs text-center", active ? "text-primary-container" : "text-on-surface-variant")}>
                      <span className="material-symbols-outlined text-icon-md">{active ? "arrow_right_alt" : "chevron_right"}</span>
                    </td>
                  </tr>
                );
              })}
              {filtrees.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-space-xl py-space-3xl text-center text-on-surface-variant">
                    <span className="material-symbols-outlined mb-1 block text-icon-2xl text-outline">search_off</span>
                    {trad("Aucune décision ne correspond aux filtres.")}
                    <button type="button" onClick={reinitialiser} className="ml-1 font-semibold text-primary hover:underline">
                      {trad("Réinitialiser")}
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-space-xl lg:grid-cols-2">
        <SyntheseInstances registre={registre} lignes={lignes} libelleStatut={libelleStatut} />
        <Echeancier enRetard={enRetard} aVenir={aTrenteJours} horizon={registre.horizonJours} onOuvrir={ouvrir} />
      </div>

      <Drawer
        open={ouvert && selection !== null}
        onClose={fermer}
        width="max-w-2xl"
        title={selection ? selection.intitule : ""}
        description={
          selection
            ? trad("{reference} • {instance} • séance {seance} du {v4}", {
                reference: selection.reference,
                instance: selection.instance,
                seance: selection.seance,
                v4: dateCourte(selection.dateSeance),
              })
            : undefined
        }
        footer={selection ? <PiedDetailDecision ligne={selection} onRelancer={() => relancer(selection)} onExecuter={() => setAExecuter(selection.reference)} /> : undefined}
      >
        {selection && <DetailDecision ligne={selection} libelleType={libelleType(selection.type)} libelleStatut={libelleStatut(selection.statutEffectif)} dateReference={ref} />}
      </Drawer>

      <ModaleExecution decision={decisionAExecuter} onAnnuler={() => setAExecuter(null)} onConfirmer={executer} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Synthèse par instance                                               */
/* ------------------------------------------------------------------ */

const ORDRE_LEGENDE: StatutExecution[] = ["executee", "en-cours", "en-retard", "a-lancer"];

function SyntheseInstances({ registre, lignes, libelleStatut }: { registre: RegistreDecisions; lignes: LigneDecision[]; libelleStatut: (s: StatutExecution) => string }) {
  const trad = useT();
  return (
    <section className="flex flex-col gap-space-lg rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="flex items-start justify-between gap-space-md">
        <div>
          <h2 className="font-headline-sm text-headline-sm text-on-surface">{trad("Exécution par instance")}</h2>
          <p className="font-caption text-caption text-on-surface-variant">{trad("Répartition des décisions selon leur statut d'exécution")}</p>
        </div>
        <Link href="/gouvernance/instances" className="flex shrink-0 items-center gap-0.5 font-caption text-caption font-semibold text-primary hover:text-secondary">
          {trad("Instances")}
          <span className="material-symbols-outlined text-icon-sm">arrow_forward</span>
        </Link>
      </div>
      <div className="flex flex-col gap-space-lg">
        {registre.instances.map((inst) => {
          const seances = registre.seances.filter((s) => s.instance === inst.id).map((s) => s.reference);
          const lignesInst = lignes.filter((d) => seances.includes(d.seance));
          const n = lignesInst.length;
          const parStatut = ORDRE_LEGENDE.map((s) => ({ statut: s, nombre: lignesInst.filter((d) => d.statutEffectif === s).length }));
          const exec = parStatut[0].nombre;
          return (
            <div key={inst.id}>
              <div className="mb-1.5 flex items-baseline justify-between gap-space-sm">
                <span className="font-label-md text-label-sm font-semibold text-on-surface">{trad(inst.libelle)}</span>
                <span className="tabular font-caption text-caption text-on-surface-variant">
                  <strong className="text-on-surface">{exec}</strong> / {n} exécutées • {seances.length} séances
                </span>
              </div>
              <div className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded bg-surface-container">
                {parStatut
                  .filter((p) => p.nombre > 0)
                  .map((p) => (
                    <div
                      key={p.statut}
                      className={cn("h-full", STYLES_STATUT[p.statut].barre)}
                      style={{ width: `${(p.nombre / Math.max(1, n)) * 100}%` }}
                      title={`${libelleStatut(p.statut)} : ${p.nombre}`}
                    />
                  ))}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-x-space-lg gap-y-space-xs border-t border-surface-container pt-space-md">
        {ORDRE_LEGENDE.map((s) => (
          <span key={s} className="flex items-center gap-1.5 font-caption text-caption text-on-surface-variant">
            <span className={cn("h-2 w-2 rounded-sm", STYLES_STATUT[s].barre)} />
            {libelleStatut(s)}
            <span className="tabular font-semibold text-on-surface">{lignes.filter((d) => d.statutEffectif === s).length}</span>
          </span>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Échéancier                                                          */
/* ------------------------------------------------------------------ */

function LigneEcheancier({ ligne, onOuvrir }: { ligne: LigneDecision; onOuvrir: (r: string) => void }) {
  const trad = useT();
  const retard = ligne.statutEffectif === "en-retard";
  return (
    <li>
      <button
        type="button"
        onClick={() => onOuvrir(ligne.reference)}
        className="flex w-full items-center gap-space-md rounded-lg bg-surface-container-low px-space-md py-space-sm text-left transition-colors hover:bg-surface-container"
      >
        <div className={cn("flex w-12 shrink-0 flex-col items-center rounded py-1", retard ? "bg-error-container text-on-error-container" : "bg-risk-modere text-risk-modere-fg")}>
          <span className="tabular text-label-sm font-bold">{retard ? `+${-ligne.joursRestants}` : ligne.joursRestants}</span>
          <span className="text-micro font-semibold uppercase">jours</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-space-xs">
            <span className="tabular font-mono text-caption font-semibold text-primary-container">{ligne.reference}</span>
            <span className="tabular font-mono text-caption text-on-surface-variant">• {dateCourte(ligne.echeance)}</span>
          </div>
          <span className="block truncate text-label-sm font-medium text-on-surface">{trad(ligne.intitule)}</span>
          <span className="block truncate text-caption text-on-surface-variant">{ligne.porteur}</span>
        </div>
        <span className="material-symbols-outlined shrink-0 text-icon-md text-on-surface-variant">chevron_right</span>
      </button>
    </li>
  );
}

function Echeancier({ enRetard, aVenir, horizon, onOuvrir }: { enRetard: LigneDecision[]; aVenir: LigneDecision[]; horizon: number; onOuvrir: (r: string) => void }) {
  const trad = useT();
  return (
    <section className="flex flex-col gap-space-lg rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="flex items-start justify-between gap-space-md">
        <div>
          <h2 className="font-headline-sm text-headline-sm text-on-surface">{trad("Échéancier d'exécution")}</h2>
          <p className="font-caption text-caption text-on-surface-variant">{trad("Retards et échéances des {horizon} prochains jours", { horizon })}</p>
        </div>
        <Link href="/actions" className="flex shrink-0 items-center gap-0.5 font-caption text-caption font-semibold text-primary hover:text-secondary">
          {trad("Plan d'actions")}
          <span className="material-symbols-outlined text-icon-sm">arrow_forward</span>
        </Link>
      </div>
      <div className="flex flex-col gap-space-md">
        <div>
          <span className="mb-space-xs block font-caption text-caption font-semibold tracking-wider text-error uppercase">{trad("En retard ({length})", { length: enRetard.length })}</span>
          {enRetard.length ? (
            <ul className="flex flex-col gap-space-xs">
              {enRetard.map((d) => (
                <LigneEcheancier key={d.reference} ligne={d} onOuvrir={onOuvrir} />
              ))}
            </ul>
          ) : (
            <p className="font-caption text-caption text-on-surface-variant">{trad("Aucune décision en retard.")}</p>
          )}
        </div>
        <div>
          <span className="mb-space-xs block font-caption text-caption font-semibold tracking-wider text-on-surface-variant uppercase">
            {trad("À échoir sous {horizon} jours ({length})", { horizon, length: aVenir.length })}
          </span>
          {aVenir.length ? (
            <ul className="flex flex-col gap-space-xs">
              {aVenir.map((d) => (
                <LigneEcheancier key={d.reference} ligne={d} onOuvrir={onOuvrir} />
              ))}
            </ul>
          ) : (
            <p className="font-caption text-caption text-on-surface-variant">{trad("Aucune échéance dans les {horizon} prochains jours.", { horizon })}</p>
          )}
        </div>
      </div>
    </section>
  );
}
