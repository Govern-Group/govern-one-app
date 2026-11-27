"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { Badge, Button, Drawer, Field, Input, Modal, Select, Textarea, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatMillionsFcfa, formatNombre } from "@/lib/format";
import type { EntiteFiltre } from "@/types/risques";
import type { CategorieBale, GraviteIncident, IncidentDetaille, RegistreIncidents as Registre, StatutIncident } from "@/types/risques-incidents";
import { BoutonReinitialiser, ChampRecherche, ENTETE_TABLEAU, Initiales, ListeDeroulante } from "../filtres-vue";
import { BOUTON_PRINCIPAL } from "../vue-commune";
import { GRAVITE, STATUT_INCIDENT } from "./commun";
import { SuiviIncidentApi } from "./incident-api";

type Props = { incidents: IncidentDetaille[]; categories: CategorieBale[]; entites: EntiteFiltre[]; suivi?: Registre["suivi"] };

/** Lien vers la fiche du risque lié (référence affichée), ou mention sans risque lié. */
function LienRisque({ incident, texte, className }: { incident: IncidentDetaille; texte?: string; className: string }) {
  if (!incident.risqueId) return <span className="text-outline">Aucun risque lié</span>;
  return (
    <Link href={`/risques/${incident.risqueId}`} onClick={(e) => e.stopPropagation()} className={className}>
      {texte ?? incident.risqueReference ?? incident.risqueId}
    </Link>
  );
}

const GRAVITES = Object.keys(GRAVITE) as GraviteIncident[];
const STATUTS = Object.keys(STATUT_INCIDENT) as StatutIncident[];

/** Filtres, tableau des incidents et tiroir de détail. */
export function RegistreIncidents({ incidents, categories, entites, suivi }: Props) {
  const toast = useToast();
  const [recherche, setRecherche] = useState("");
  const [categorie, setCategorie] = useState("");
  const [entite, setEntite] = useState("");
  const [gravite, setGravite] = useState("");
  const [statut, setStatut] = useState("");
  const [ouvert, setOuvert] = useState<string | null>(null);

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
  const selection = incidents.find((i) => i.id === ouvert) ?? null;
  const total = (f: (i: IncidentDetaille) => number) => filtres.reduce((t, i) => t + f(i), 0);

  const reinitialiser = () => {
    setRecherche("");
    setCategorie("");
    setEntite("");
    setGravite("");
    setStatut("");
  };

  return (
    <>
      <div className="space-y-space-md rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-space-xl shadow-xs">
        <div className="grid grid-cols-1 items-center gap-space-sm md:grid-cols-12">
          <div className="md:col-span-4">
            <ChampRecherche label="Rechercher un incident" placeholder="Rechercher par référence, intitulé, risque lié, ligne métier..." value={recherche} onChange={setRecherche} />
          </div>
          <div className="md:col-span-2">
            <ListeDeroulante label="Catégorie Bâle" value={categorie} onChange={setCategorie}>
              <option value="">Toutes catégories Bâle</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.libelle}
                </option>
              ))}
            </ListeDeroulante>
          </div>
          <div className="md:col-span-2">
            <ListeDeroulante label="Entité" value={entite} onChange={setEntite}>
              <option value="">Toutes entités</option>
              {entites
                .filter((e) => e.id !== "groupe")
                .map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.libelle}
                  </option>
                ))}
            </ListeDeroulante>
          </div>
          <div className="md:col-span-2">
            <ListeDeroulante label="Gravité" value={gravite} onChange={setGravite}>
              <option value="">Toutes gravités</option>
              {GRAVITES.map((g) => (
                <option key={g} value={g}>
                  {GRAVITE[g].libelle}
                </option>
              ))}
            </ListeDeroulante>
          </div>
          <div className="md:col-span-2">
            <ListeDeroulante label="Statut" value={statut} onChange={setStatut}>
              <option value="">Tous statuts</option>
              {STATUTS.map((s) => (
                <option key={s} value={s}>
                  {STATUT_INCIDENT[s].libelle}
                </option>
              ))}
            </ListeDeroulante>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-space-sm border-t border-outline-variant/20 pt-space-xs font-caption text-caption text-outline">
          <div className="flex flex-wrap items-center gap-space-md">
            <span className="font-semibold text-primary tabular">{filtres.length} incidents</span>
            <span>•</span>
            <span className="tabular">Pertes brutes {formatMillionsFcfa(Math.round(total((i) => i.perteBrute) * 10) / 10)}</span>
            <span>•</span>
            <span className="tabular">Pertes nettes {formatMillionsFcfa(Math.round(total((i) => i.perteNette) * 10) / 10)}</span>
          </div>
          <BoutonReinitialiser onClick={reinitialiser} />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-outline-variant/40 bg-surface-container-lowest shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className={ENTETE_TABLEAU}>
                <th className="w-36 px-4" scope="col">
                  Réf. &amp; gravité
                </th>
                <th className="min-w-72 px-3" scope="col">
                  Incident &amp; catégorie Bâle
                </th>
                <th className="min-w-40 px-3" scope="col">
                  Entité
                </th>
                <th className="min-w-28 px-3" scope="col">
                  Survenance
                </th>
                <th className="min-w-32 px-3 text-right" scope="col">
                  Perte nette
                </th>
                <th className="min-w-36 px-3" scope="col">
                  Statut
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30 font-body-sm text-body-sm text-on-surface">
              {filtres.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-space-xl text-center font-caption text-caption text-outline">
                    Aucun incident ne correspond aux filtres sélectionnés.
                  </td>
                </tr>
              )}
              {filtres.map((i) => {
                const majeur = i.gravite === "majeur";
                const st = STATUT_INCIDENT[i.statut];
                return (
                  <tr
                    key={i.id}
                    onClick={() => setOuvert(i.id)}
                    className={cn(
                      "group cursor-pointer transition-colors",
                      majeur ? "border-l-4 border-l-error bg-error-container/10 hover:bg-error-container/20" : "hover:bg-surface-container-low/40",
                    )}
                  >
                    <td className="px-4">
                      <button
                        type="button"
                        className={cn("font-mono font-semibold whitespace-nowrap hover:underline", majeur ? "text-error" : "text-primary")}
                        onClick={(e) => {
                          e.stopPropagation();
                          setOuvert(i.id);
                        }}
                      >
                        {i.id}
                      </button>
                      <span className="mt-0.5 flex items-center gap-1.5 font-caption text-caption">
                        <span className={cn("h-2 w-2 shrink-0 rounded-full", GRAVITE[i.gravite].point)} />
                        <span className={cn(majeur ? "font-semibold text-error" : "text-on-surface-variant")}>{i.api ? i.api.graviteLibelle : GRAVITE[i.gravite].libelle}</span>
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-label-md text-label-md font-semibold text-on-surface group-hover:text-primary">{i.titre}</div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-space-xs font-caption text-caption text-outline">
                        <span>{i.categorieLibelle}</span>
                        <span>•</span>
                        <LienRisque incident={i} className="font-semibold text-secondary hover:underline" />
                      </div>
                    </td>
                    <td className="px-3">
                      <div className="font-label-sm text-label-sm">{i.entiteLibelle}</div>
                      <div className="font-caption text-caption text-outline">{i.ligneMetier}</div>
                    </td>
                    <td className="px-3 tabular">
                      <div className="font-label-sm text-label-sm">{i.survenance}</div>
                      <div className="font-caption text-caption text-outline">Détecté le {i.detection.slice(0, 5)}</div>
                    </td>
                    <td className="px-3 text-right tabular">
                      <div className="font-label-md text-label-md font-bold text-primary">{formatNombre(i.perteNette)} M</div>
                      <div className="font-caption text-caption text-outline">Brute {formatNombre(i.perteBrute)} M</div>
                    </td>
                    <td className="px-3">
                      <Badge tone={st.ton} icon={st.icone} size="sm" className="whitespace-nowrap">
                        {st.libelle}
                      </Badge>
                      {i.declarationRegulateur && <div className="mt-1 font-caption text-caption text-error">Déclaré au superviseur</div>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Drawer
        open={!!selection}
        onClose={() => setOuvert(null)}
        width="max-w-2xl"
        title={selection ? `${selection.id} • ${selection.titre}` : ""}
        description={selection ? `${selection.categorieLibelle} • ${selection.entiteLibelle}` : undefined}
        footer={
          selection && (
            <>
              {selection.risqueId && (
                <Button variant="secondary" size="sm" icon="open_in_new" href={`/risques/${selection.risqueId}`}>
                  Fiche du risque {selection.risqueReference ?? selection.risqueId}
                </Button>
              )}
              <Button variant="secondary" size="sm" icon="task_alt" href="/actions">
                Plan d&apos;actions
              </Button>
              {selection.statut !== "clos" && !selection.api && (
                <Button
                  size="sm"
                  icon="lock"
                  onClick={() => toast({ title: `Clôture de ${selection.id} soumise`, description: "La demande de clôture est transmise à la Direction des Risques pour validation (2nde ligne)." })}
                >
                  Demander la clôture
                </Button>
              )}
            </>
          )
        }
      >
        {selection && (
          <div className="space-y-space-lg">
            <div className="flex flex-wrap items-center gap-space-sm">
              <Badge tone={GRAVITE[selection.gravite].ton} size="md">
                Gravité : {selection.api ? selection.api.graviteLibelle : GRAVITE[selection.gravite].libelle}
              </Badge>
              <Badge tone={STATUT_INCIDENT[selection.statut].ton} icon={STATUT_INCIDENT[selection.statut].icone} size="md">
                {STATUT_INCIDENT[selection.statut].libelle}
              </Badge>
            </div>
            <p className="font-body-md text-body-md text-on-surface">{selection.description}</p>
            {selection.api && suivi && <SuiviIncidentApi incident={selection.api} gravites={suivi.gravites[selection.entite] ?? []} risques={suivi.risques} actions={suivi.actions} />}

            <div className="grid grid-cols-3 divide-x divide-outline-variant/40 rounded-lg border border-outline-variant/40 bg-surface-container-low/50">
              {(
                [
                  ["Perte brute", selection.perteBrute, "text-error"],
                  ["Récupérations", selection.recuperation, "text-secondary"],
                  ["Perte nette", selection.perteNette, "text-primary"],
                ] as const
              ).map(([libelle, montant, couleur]) => (
                <div key={libelle} className="p-space-md">
                  <div className="font-label-sm text-label-sm font-semibold tracking-wider text-outline uppercase">{libelle}</div>
                  <div className={cn("mt-0.5 font-headline-sm text-headline-sm font-bold tabular", couleur)}>{formatNombre(montant)}</div>
                  <div className="font-caption text-caption text-outline">M FCFA</div>
                </div>
              ))}
            </div>

            {selection.declarationRegulateur && (
              <div className="flex items-center gap-space-sm rounded-lg border border-error/30 bg-error-container/20 p-space-md font-body-sm text-body-sm text-on-error-container">
                <span className="material-symbols-outlined text-icon-md text-error">account_balance</span>
                {selection.declarationRegulateur}
              </div>
            )}

            <dl className="grid grid-cols-1 gap-x-space-lg gap-y-space-md sm:grid-cols-2">
              {(
                [
                  ["Date de survenance", selection.survenance],
                  ["Date de détection", selection.detection],
                  ["Ligne métier", selection.ligneMetier],
                  [
                    "Risque du registre",
                    <LienRisque
                      key="r"
                      incident={selection}
                      texte={selection.risqueId ? `${selection.risqueReference ?? selection.risqueId} — ${selection.risqueLibelle}` : undefined}
                      className="font-semibold text-secondary hover:underline"
                    />,
                  ],
                ] as const
              ).map(([terme, valeur]) => (
                <div key={terme}>
                  <dt className="font-label-sm text-label-sm font-semibold tracking-wider text-outline uppercase">{terme}</dt>
                  <dd className="mt-0.5 font-body-sm text-body-sm text-on-surface tabular">{valeur}</dd>
                </div>
              ))}
            </dl>

            <div>
              <h3 className="font-label-md text-label-md font-semibold text-primary">Analyse des causes</h3>
              <p className="mt-space-xs font-body-sm text-body-sm text-on-surface-variant">{selection.causes || "Non qualifié : causes à documenter."}</p>
            </div>

            <div>
              <h3 className="font-label-md text-label-md font-semibold text-primary">Mesures correctives</h3>
              <ul className="mt-space-xs space-y-space-xs">
                {selection.mesures.map((m) => (
                  <li key={m} className="flex items-start gap-space-sm font-body-sm text-body-sm text-on-surface">
                    <span className="material-symbols-outlined text-icon-sm text-secondary">check_small</span>
                    {m}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center gap-space-sm border-t border-outline-variant/30 pt-space-md">
              <Initiales initiales={selection.declarant.initiales} />
              <div className="font-caption text-caption text-on-surface-variant">
                Déclaré par <span className="font-semibold text-on-surface">{selection.declarant.nom}</span> • {selection.declarant.fonction}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </>
  );
}

/** Bouton d'en-tête ouvrant le formulaire de déclaration d'un incident. */
export function DeclarerIncident({ categories, entites }: { categories: CategorieBale[]; entites: EntiteFiltre[] }) {
  const toast = useToast();
  const [ouvert, setOuvert] = useState(false);
  const [titre, setTitre] = useState("");
  const [erreur, setErreur] = useState("");

  const fermer = () => {
    setOuvert(false);
    setTitre("");
    setErreur("");
  };
  const soumettre = (e: FormEvent) => {
    e.preventDefault();
    if (!titre.trim()) {
      setErreur("Indiquez un intitulé pour l'incident.");
      return;
    }
    toast({ title: "Incident déclaré", description: `« ${titre.trim()} » est enregistré sous la référence INC-2025-015 et transmis à la Direction des Risques.` });
    fermer();
  };

  return (
    <>
      <button type="button" className={BOUTON_PRINCIPAL} onClick={() => setOuvert(true)}>
        <span className="material-symbols-outlined text-icon-md">add_alert</span>
        <span>Déclarer un incident</span>
      </button>
      <Modal
        open={ouvert}
        onClose={fermer}
        title="Déclarer un incident"
        description="Événement de risque opérationnel, perte avérée ou quasi-incident."
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={fermer}>
              Annuler
            </Button>
            <Button size="sm" icon="send" type="submit" form="form-incident">
              Déclarer
            </Button>
          </>
        }
      >
        <form id="form-incident" onSubmit={soumettre} className="space-y-space-md">
          <Field label="Intitulé" htmlFor="incident-titre" required error={erreur || undefined}>
            <Input id="incident-titre" value={titre} invalid={!!erreur} onChange={(e) => setTitre(e.target.value)} placeholder="Ex. : Retrait frauduleux sur un GAB de Thiès" />
          </Field>
          <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
            <Field label="Catégorie Bâle" htmlFor="incident-categorie">
              <Select id="incident-categorie" className="w-full" options={categories.map((c) => ({ value: c.id, label: c.libelle }))} />
            </Field>
            <Field label="Entité" htmlFor="incident-entite">
              <Select id="incident-entite" className="w-full" options={entites.filter((x) => x.id !== "groupe").map((x) => ({ value: x.id, label: x.libelle }))} />
            </Field>
            <Field label="Date de survenance" htmlFor="incident-date">
              <Input id="incident-date" type="date" defaultValue="2025-03-17" />
            </Field>
            <Field label="Perte brute estimée (M FCFA)" htmlFor="incident-perte">
              <Input id="incident-perte" inputMode="decimal" placeholder="0" />
            </Field>
          </div>
          <Field label="Description" htmlFor="incident-description">
            <Textarea id="incident-description" rows={3} placeholder="Circonstances, impacts constatés, premières mesures conservatoires..." />
          </Field>
        </form>
      </Modal>
    </>
  );
}
