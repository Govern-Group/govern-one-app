"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { Badge, Field, Input, Select, Textarea, useToast, WizardModal } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatMillionsFcfa, formatNombre } from "@/lib/format";
import type { EntiteFiltre } from "@/types/risques";
import type { CategorieBale, GraviteIncident, IncidentDetaille, RegistreIncidents as Registre, StatutIncident } from "@/types/risques-incidents";
import { BoutonReinitialiser, ChampRecherche, ENTETE_TABLEAU, ListeDeroulante } from "../filtres-vue";
import { BOUTON_PRINCIPAL } from "../vue-commune";
import { GRAVITE, STATUT_INCIDENT } from "./commun";
import { useT } from "@/i18n/client";

type Props = {
  incidents: IncidentDetaille[];
  categories: CategorieBale[];
  entites: EntiteFiltre[];
  synthese: Registre["synthese"];
  /** Graphiques de pertes, affichés à partir de {@link SEUIL_GRAPHIQUES} incidents. */
  graphiques?: ReactNode;
};

/** Nombre d’incidents à partir duquel les graphiques et les filtres s’affichent. */
export const SEUIL_GRAPHIQUES = 3;

/** Étapes du traitement d’un incident, dans l’ordre. */
const ETAPES: StatutIncident[] = ["declare", "analyse", "remediation", "clos"];

/** Barre d’avancement en quatre étapes. */
function Avancement({ statut }: { statut: StatutIncident }) {
  const trad = useT();
  const rang = ETAPES.indexOf(statut);
  return (
    <div>
      <div className="flex gap-0.5" aria-hidden>
        {ETAPES.map((e, k) => (
          <span key={e} className={cn("h-1.5 flex-1 rounded-full", k < rang || statut === "clos" ? "bg-primary-container" : k === rang ? "bg-secondary" : "bg-surface-container-high")} />
        ))}
      </div>
      <div className="mt-1 text-caption text-on-surface">{trad(STATUT_INCIDENT[statut].libelle)}</div>
    </div>
  );
}

/** Lien vers la fiche du risque lié (référence affichée), ou mention sans risque lié. */
function LienRisque({ incident, texte, className }: { incident: IncidentDetaille; texte?: string; className: string }) {
  const trad = useT();
  if (!incident.risqueId) return <span className="text-outline">{trad("Aucun risque lié")}</span>;
  return (
    <Link href={`/risques/${incident.risqueId}`} onClick={(e) => e.stopPropagation()} className={className}>
      {texte ?? incident.risqueReference ?? incident.risqueId}
    </Link>
  );
}

const GRAVITES = Object.keys(GRAVITE) as GraviteIncident[];
const STATUTS = Object.keys(STATUT_INCIDENT) as StatutIncident[];

/** Adresse de la page d’un incident. */
export const lienIncident = (i: IncidentDetaille) => `/risques/incidents/${encodeURIComponent(i.id)}`;

/** Filtres et tableau des incidents ; chaque ligne ouvre la page de l’incident. */
export function RegistreIncidents({ incidents, categories, entites, synthese, graphiques }: Props) {
  const trad = useT();
  const router = useRouter();
  const [recherche, setRecherche] = useState("");
  const [categorie, setCategorie] = useState("");
  const [entite, setEntite] = useState("");
  const [gravite, setGravite] = useState("");
  const [statut, setStatut] = useState("");

  const filtres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return incidents.filter(
      (i) =>
        (!q || [i.id, i.titre, i.description, i.risqueReference ?? i.risqueId, i.ligneMetier, i.declarant.nom].some((t) => t.toLowerCase().includes(q))) &&
        (!categorie || i.categorie === categorie) &&
        (!entite || i.entite === entite) &&
        (!gravite || i.gravite === gravite) &&
        (!statut || i.statut === statut),
    );
  }, [incidents, recherche, categorie, entite, gravite, statut]);

  const reinitialiser = () => {
    setRecherche("");
    setCategorie("");
    setEntite("");
    setGravite("");
    setStatut("");
  };

  const nb = incidents.length;
  const complet = nb >= SEUIL_GRAPHIQUES;
  const aQualifier = incidents.filter((i) => i.statut === "declare");
  const majeurs = incidents.filter((i) => i.gravite === "majeur" && i.statut !== "clos");
  const clotures = incidents.filter((i) => i.api?.cloture && !i.api.cloture.valideePar);
  const enRemediation = incidents.filter((i) => i.statut === "remediation");
  const aFaire = [
    aQualifier.length > 0 && {
      cle: "qualifier",
      icone: "fact_check",
      ton: "warning" as const,
      titre: trad("{n} incident(s) à qualifier", { n: aQualifier.length }),
      liste: aQualifier,
      action: trad("Qualifier"),
    },
    majeurs.length > 0 && {
      cle: "majeurs",
      icone: "crisis_alert",
      ton: "danger" as const,
      titre: trad("{n} incident(s) majeur(s) ouvert(s)", { n: majeurs.length }),
      liste: majeurs,
      action: trad("Voir"),
    },
    clotures.length > 0 && { cle: "clotures", icone: "task_alt", ton: "warning" as const, titre: trad("{n} clôture(s) à valider", { n: clotures.length }), liste: clotures, action: trad("Valider") },
    enRemediation.length > 0 && {
      cle: "remediation",
      icone: "build",
      ton: "neutre" as const,
      titre: trad("{n} en remédiation", { n: enRemediation.length }),
      liste: enRemediation,
      action: trad("Suivre"),
    },
  ].filter((x) => !!x);
  const brute = Math.round(synthese.perteBrute * 10) / 10;
  const recuperee = Math.round(synthese.recuperation * 10) / 10;
  const nette = Math.round(synthese.perteNette * 10) / 10;
  const consommation = synthese.appetenceAnnuelle > 0 ? Math.min(Math.round((nette / synthese.appetenceAnnuelle) * 100), 100) : 0;
  const parStatut = (st: StatutIncident) => incidents.filter((i) => i.statut === st).length;

  return (
    <>
      <div className="grid grid-cols-1 gap-space-lg xl:grid-cols-[minmax(0,1fr)_28rem]">
        <section className="rounded-2xl border border-line bg-surface-container-lowest p-space-lg">
          <div className="flex items-baseline justify-between gap-space-sm">
            <h2 className="text-body-lg font-semibold text-ink">{trad("À faire")}</h2>
            <span className="text-caption text-on-surface-variant">{aFaire.length ? trad("{n} élément(s)", { n: aFaire.length }) : trad("Rien en attente")}</span>
          </div>
          {aFaire.length ? (
            <ul className="mt-space-sm flex flex-wrap gap-space-sm">
              {aFaire.map((x) => (
                <li key={x.cle} className="min-w-52 flex-1">
                  <button
                    type="button"
                    onClick={() => router.push(lienIncident(x.liste[0]))}
                    className={cn(
                      "flex w-full items-center gap-space-sm rounded-xl border px-space-md py-space-sm text-left transition-colors",
                      x.ton === "danger"
                        ? "border-error/30 bg-error-container/30 hover:bg-error-container/50"
                        : x.ton === "warning"
                          ? "border-warning-line bg-warning-tint hover:bg-warning-tint/70"
                          : "border-line bg-forest-tint hover:bg-forest-tint/70",
                    )}
                  >
                    <span aria-hidden className={cn("material-symbols-outlined text-icon-lg", x.ton === "danger" ? "text-error" : x.ton === "warning" ? "text-warning" : "text-primary-container")}>
                      {x.icone}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-body-sm font-semibold text-ink">{x.titre}</span>
                      <span className="block truncate font-mono text-caption text-on-surface-variant">{x.liste.map((i) => i.id).join(", ")}</span>
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-caption font-semibold text-primary-container">
                      {x.action}
                      <span aria-hidden className="material-symbols-outlined text-icon-sm">
                        arrow_forward
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-space-sm text-body-sm text-on-surface-variant">{trad("Aucun incident n’attend de qualification ni de clôture.")}</p>
          )}
        </section>
        <section className="rounded-2xl border border-line bg-surface-container-lowest p-space-lg">
          <div className="flex items-baseline justify-between gap-space-sm">
            <h2 className="text-body-lg font-semibold text-ink">{trad("Pertes")}</h2>
            <span className="text-caption text-on-surface-variant tabular">{trad("{n} incident(s)", { n: nb })}</span>
          </div>
          {brute > 0 ? (
            <>
              <dl className="mt-space-sm grid grid-cols-3 gap-space-sm">
                {(
                  [
                    [trad("Brutes"), brute, "text-ink"],
                    [trad("Récupérées"), recuperee, "text-secondary"],
                    [trad("Nettes"), nette, "text-ink"],
                  ] as const
                ).map(([libelle, montant, couleur]) => (
                  <div key={libelle}>
                    <dt className="text-caption text-on-surface-variant">{libelle}</dt>
                    <dd className={cn("text-body-lg font-bold tabular", couleur)}>{formatMillionsFcfa(montant)}</dd>
                  </div>
                ))}
              </dl>
              {synthese.appetenceAnnuelle > 0 ? (
                <div className="mt-space-sm">
                  <div className="flex justify-between text-caption text-on-surface-variant">
                    <span>{trad("Enveloppe de pertes nettes")}</span>
                    <span className="tabular">{trad("{n} sur {e}", { n: formatMillionsFcfa(nette), e: formatMillionsFcfa(synthese.appetenceAnnuelle) })}</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-container">
                    <span
                      className={cn("block h-2 rounded-full", consommation >= 100 ? "bg-error" : consommation >= 80 ? "bg-warning" : "bg-primary-container")}
                      style={{ width: `${consommation}%` }}
                    />
                  </div>
                </div>
              ) : (
                <p className="mt-space-sm text-caption text-on-surface-variant">{trad("Aucune enveloppe de pertes fixée.")}</p>
              )}
            </>
          ) : (
            <p className="mt-space-sm rounded-xl bg-surface-container-low p-space-md text-body-sm text-on-surface">
              {nb ? trad("Aucune perte chiffrée pour l’instant. Les montants s’afficheront dès qu’un incident en déclare une.") : trad("Aucun incident déclaré.")}
            </p>
          )}
        </section>
      </div>

      {complet && graphiques}

      <div className="overflow-hidden rounded-2xl border border-line bg-surface-container-lowest">
        {complet && (
          <div className="flex flex-wrap items-center gap-space-sm border-b border-surface-container px-space-md py-space-sm">
            <div className="w-full max-w-xs">
              <ChampRecherche label={trad("Rechercher un incident")} placeholder={trad("Rechercher un incident ou un risque")} value={recherche} onChange={setRecherche} />
            </div>
            {(["", ...STATUTS] as (StatutIncident | "")[]).map((st) => (
              <button
                key={st || "tous"}
                type="button"
                aria-pressed={statut === st}
                onClick={() => setStatut(st)}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-full border px-space-sm text-body-sm font-semibold transition-colors",
                  statut === st ? "border-primary-container bg-primary-container text-on-primary" : "border-line bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low",
                )}
              >
                {st ? trad(STATUT_INCIDENT[st].libelle) : trad("Tous")}
                <span className="opacity-75 tabular">{st ? parStatut(st) : nb}</span>
              </button>
            ))}
            <div className="ml-auto flex flex-wrap items-center gap-space-sm">
              <ListeDeroulante label={trad("Catégorie")} value={categorie} onChange={setCategorie}>
                <option value="">{trad("Toutes catégories")}</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {trad(c.libelle)}
                  </option>
                ))}
              </ListeDeroulante>
              <ListeDeroulante label={trad("Entité")} value={entite} onChange={setEntite}>
                <option value="">{trad("Toutes entités")}</option>
                {entites
                  .filter((e) => e.id !== "groupe")
                  .map((e) => (
                    <option key={e.id} value={e.id}>
                      {trad(e.libelle)}
                    </option>
                  ))}
              </ListeDeroulante>
              <ListeDeroulante label={trad("Gravité")} value={gravite} onChange={setGravite}>
                <option value="">{trad("Toutes gravités")}</option>
                {GRAVITES.map((g) => (
                  <option key={g} value={g}>
                    {trad(GRAVITE[g].libelle)}
                  </option>
                ))}
              </ListeDeroulante>
              {(recherche || statut || categorie || entite || gravite) && <BoutonReinitialiser onClick={reinitialiser} />}
            </div>
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className={ENTETE_TABLEAU}>
                <th className="min-w-80 px-space-md" scope="col">
                  {trad("Incident")}
                </th>
                <th className="min-w-36 px-space-md" scope="col">
                  {trad("Survenance")}
                </th>
                <th className="min-w-28 px-space-md text-right" scope="col">
                  {trad("Perte nette")}
                </th>
                <th className="w-44 px-space-md" scope="col">
                  {trad("Avancement")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container text-body-sm text-on-surface">
              {filtres.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-space-md py-space-xl text-center text-caption text-outline">
                    {nb ? trad("Aucun incident ne correspond aux filtres sélectionnés.") : trad("Aucun incident déclaré.")}
                  </td>
                </tr>
              )}
              {filtres.map((i) => (
                <tr key={i.id} onClick={() => router.push(lienIncident(i))} className="cursor-pointer transition-colors hover:bg-surface-container-low/60">
                  <td className="px-space-md py-space-sm">
                    <div className="flex flex-wrap items-center gap-space-xs">
                      <span className="font-mono text-caption text-outline">{i.id}</span>
                      <Badge tone={GRAVITE[i.gravite].ton} size="sm">
                        {i.api ? i.api.graviteLibelle : trad(GRAVITE[i.gravite].libelle)}
                      </Badge>
                      {i.declarationRegulateur && (
                        <Badge tone="danger" size="sm" icon="account_balance">
                          {trad("Déclaré au superviseur")}
                        </Badge>
                      )}
                    </div>
                    <Link href={lienIncident(i)} onClick={(e) => e.stopPropagation()} className="mt-0.5 block font-semibold text-ink hover:underline">
                      {trad(i.titre)}
                    </Link>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-1 text-caption text-on-surface-variant">
                      <span>{trad(i.categorieLibelle)}</span>
                      <span>·</span>
                      <LienRisque incident={i} className="font-semibold text-primary-container hover:underline" />
                    </div>
                  </td>
                  <td className="px-space-md py-space-sm">
                    <div className="tabular">{i.survenance}</div>
                    <div className="text-caption text-on-surface-variant">{i.entiteLibelle}</div>
                  </td>
                  <td className={cn("px-space-md py-space-sm text-right font-semibold tabular", i.perteNette > 0 ? "text-ink" : "text-outline")}>
                    {i.perteNette > 0 ? `${formatNombre(i.perteNette)} M` : "—"}
                  </td>
                  <td className="px-space-md py-space-sm">
                    <Avancement statut={i.statut} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!complet && nb > 0 && (
          <p className="flex items-center gap-space-xs border-t border-surface-container px-space-md py-space-sm text-caption text-on-surface-variant">
            <span aria-hidden className="material-symbols-outlined text-icon-sm text-outline">
              lightbulb
            </span>
            {trad("Les graphiques et les filtres apparaîtront à partir de {n} incidents.", { n: SEUIL_GRAPHIQUES })}
          </p>
        )}
      </div>
    </>
  );
}

/** Bouton d'en-tête ouvrant le formulaire de déclaration d'un incident. */
export function DeclarerIncident({ categories, entites }: { categories: CategorieBale[]; entites: EntiteFiltre[] }) {
  const trad = useT();
  const toast = useToast();
  const [ouvert, setOuvert] = useState(false);
  const [titre, setTitre] = useState("");
  const [erreur, setErreur] = useState("");

  const fermer = () => {
    setOuvert(false);
    setTitre("");
    setErreur("");
  };
  const soumettre = () => {
    if (!titre.trim()) {
      setErreur("Indiquez un intitulé pour l'incident.");
      return;
    }
    toast({ title: trad("Incident déclaré"), description: trad("« {v1} » est enregistré sous la référence INC-2025-015 et transmis à la Direction des Risques.", { v1: titre.trim() }) });
    fermer();
  };

  return (
    <>
      <button type="button" className={BOUTON_PRINCIPAL} onClick={() => setOuvert(true)}>
        <span className="material-symbols-outlined text-icon-md">add_alert</span>
        <span>{trad("Déclarer un incident")}</span>
      </button>
      <WizardModal
        open={ouvert}
        onClose={fermer}
        title="Déclarer un incident"
        description="Événement de risque opérationnel, perte avérée ou quasi-incident."
        icon="add_alert"
        onSubmit={soumettre}
        steps={[
          {
            id: "incident",
            label: "Déclarer un incident",
            nextLabel: "Déclarer",
            nextIcon: "send",
            content: (
              <>
                <Field label={trad("Intitulé")} htmlFor="incident-titre" required error={erreur || undefined}>
                  <Input id="incident-titre" value={titre} invalid={!!erreur} onChange={(e) => setTitre(e.target.value)} placeholder={trad("Ex. : Retrait frauduleux sur un GAB de Thiès")} />
                </Field>
                <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
                  <Field label={trad("Catégorie Bâle")} htmlFor="incident-categorie">
                    <Select id="incident-categorie" className="w-full" options={categories.map((c) => ({ value: c.id, label: c.libelle }))} />
                  </Field>
                  <Field label={trad("Entité")} htmlFor="incident-entite">
                    <Select id="incident-entite" className="w-full" options={entites.filter((x) => x.id !== "groupe").map((x) => ({ value: x.id, label: x.libelle }))} />
                  </Field>
                  <Field label={trad("Date de survenance")} htmlFor="incident-date">
                    <Input id="incident-date" type="date" defaultValue="2025-03-17" />
                  </Field>
                  <Field label={trad("Perte brute estimée (M FCFA)")} htmlFor="incident-perte">
                    <Input id="incident-perte" inputMode="decimal" placeholder="0" />
                  </Field>
                </div>
                <Field label={trad("Description")} htmlFor="incident-description">
                  <Textarea id="incident-description" rows={3} placeholder={trad("Circonstances, impacts constatés, premières mesures conservatoires...")} />
                </Field>
              </>
            ),
          },
        ]}
      />
    </>
  );
}
