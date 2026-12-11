"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { EmptyState, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { BibliothequePreuves, DossierPreuves, EtiquettePiece, PiecePreuve, StatutIntegrite, ValiditePiece } from "@/types/preuves";
import { ModaleVersement } from "./modale-versement";
import { useT } from "@/i18n/client";

const ETIQUETTES: Record<EtiquettePiece["type"], { classes: string; icone?: string }> = {
  gel: { classes: "bg-primary-fixed text-on-primary-fixed font-semibold", icone: "ac_unit" },
  expiration: { classes: "bg-tertiary-fixed text-on-tertiary-fixed font-semibold", icone: "schedule" },
  sequestre: { classes: "bg-tertiary-fixed text-on-tertiary-fixed font-semibold" },
  confidentiel: { classes: "bg-surface-container-high text-on-surface-variant font-medium" },
  neutre: { classes: "bg-surface-container text-on-surface-variant font-medium" },
  officiel: { classes: "bg-secondary-fixed text-on-secondary-fixed font-semibold" },
};

const VALIDITES: Record<ValiditePiece["ton"], { date: string; note: string }> = {
  normal: { date: "text-on-surface font-medium", note: "text-on-surface-variant" },
  neutre: { date: "text-on-surface font-medium", note: "text-on-surface-variant" },
  conforme: { date: "text-on-surface font-medium", note: "text-secondary" },
  imminente: { date: "text-tertiary font-bold", note: "text-tertiary" },
};

const SELECT = "w-full h-9 px-2 rounded-lg bg-surface text-on-surface font-body-sm text-body-sm focus:outline-hidden cursor-pointer";
const CHECKBOX = "h-4 w-4 rounded accent-primary-container cursor-pointer align-middle";
const PAR_PAGE = 5;

/** Tous les dossiers (racines et sous-dossiers) à plat. */
function aplatir(dossiers: DossierPreuves[]): DossierPreuves[] {
  return dossiers.flatMap((d) => [d, ...aplatir(d.sousDossiers ?? [])]);
}

/** En-tête, plan de classement, tableau des pièces, bandeau de conformité et modale de versement. */
export function EspacePreuves({ donnees, kpis }: { donnees: BibliothequePreuves; kpis: ReactNode }) {
  const trad = useT();
  const toast = useToast();
  const [pieces, setPieces] = useState<PiecePreuve[]>(donnees.pieces);
  const [dossierId, setDossierId] = useState(donnees.dossierActif);
  const [ouverts, setOuverts] = useState<string[]>(donnees.dossiers.filter((d) => d.sousDossiers?.some((s) => s.id === donnees.dossierActif)).map((d) => d.id));
  const [gelees, setGelees] = useState(false);
  const [recherche, setRecherche] = useState("");
  const [type, setType] = useState("");
  const [statut, setStatut] = useState<StatutIntegrite | "">("");
  const [cochees, setCochees] = useState<string[]>([]);
  const [modale, setModale] = useState(false);
  const [liensOuverts, setLiensOuverts] = useState<string | null>(null);

  const tous = useMemo(() => aplatir(donnees.dossiers), [donnees.dossiers]);
  const dossier = tous.find((d) => d.id === dossierId) ?? tous[0];
  const perimetre = useMemo(() => new Set(aplatir([dossier]).map((d) => d.id)), [dossier]);
  const ajoutes = pieces.length - donnees.pieces.length;

  const visibles = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return pieces.filter(
      (p) =>
        perimetre.has(p.dossierId) &&
        (!gelees || p.gelee) &&
        (!type || p.type === type) &&
        (!statut || p.statuts.includes(statut)) &&
        (!q || [p.nom, p.id, p.sha256, p.type, ...p.etiquettes.map((e) => e.libelle)].some((t) => t.toLowerCase().includes(q))),
    );
  }, [pieces, perimetre, gelees, type, statut, recherche]);
  const page = visibles.slice(0, PAR_PAGE);
  const filtresActifs = gelees || !!type || !!statut || recherche.trim() !== "";
  const nombreDossier = dossier.nombre + pieces.filter((p, i) => i < ajoutes && perimetre.has(p.dossierId)).length;
  const pages = Math.max(1, Math.ceil(nombreDossier / PAR_PAGE));
  const toutesCochees = page.length > 0 && page.every((p) => cochees.includes(p.id));

  const choisirDossier = (d: DossierPreuves) => {
    setDossierId(d.id);
    setCochees([]);
    if (d.sousDossiers) setOuverts((l) => (l.includes(d.id) && d.id === dossierId ? l.filter((x) => x !== d.id) : [...new Set([...l, d.id])]));
  };

  const verser = (piece: PiecePreuve) => {
    setPieces((l) => [piece, ...l]);
    const parent = donnees.dossiers.find((d) => d.sousDossiers?.some((s) => s.id === piece.dossierId));
    if (parent) setOuverts((l) => [...new Set([...l, parent.id])]);
    setDossierId(piece.dossierId);
  };

  const prochainId = `DOC-${8834 + ajoutes + 1}`;

  return (
    <>
      <div className="flex flex-col gap-space-sm">
        <nav aria-label={trad("Fil d'Ariane")} className="flex items-center gap-2 text-on-surface-variant font-caption text-caption">
          <Link href="/actions" className="hover:text-primary transition-colors">
            {trad("Suivi")}
          </Link>
          <span className="text-outline-variant font-bold">›</span>
          <button type="button" onClick={() => choisirDossier(tous[0])} className="hover:text-primary transition-colors cursor-pointer">
            {trad("Référentiel Probatoire")}
          </button>
          <span className="text-outline-variant font-bold">›</span>
          <span className="text-primary font-semibold" aria-current="page">
            {trad("Bibliothèque des Preuves & Documents")}
          </span>
        </nav>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-lg">
          <div className="space-y-1">
            <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">{trad("Bibliothèque des Preuves & Documents Probatoires")}</h1>
            <p className="font-body-sm text-body-sm text-on-surface-variant max-w-4xl">
              {trad("Coffre-fort numérique opposable, gestion du cycle de vie documentaire et traçabilité cryptographique conforme eIDAS & Circulaire BCEAO n°04-2021.")}
            </p>
          </div>
          <div className="flex items-center gap-space-md shrink-0">
            <button
              className="h-9 px-space-md rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-md text-label-md font-medium transition-colors flex items-center gap-2 cursor-pointer"
              type="button"
              onClick={() => toast({ title: "Demande de preuve envoyée", description: `Le propriétaire du dossier « ${dossier.titre} » est notifié.`, tone: "info" })}
            >
              <span className="material-symbols-outlined text-icon-md text-secondary">shield</span>
              <span>{trad("Demander une preuve")}</span>
            </button>
            <button
              className="h-9 px-space-md rounded-lg bg-primary-container hover:bg-primary text-on-primary font-label-md text-label-md font-medium transition-colors flex items-center gap-2 cursor-pointer shadow-xs"
              type="button"
              onClick={() => setModale(true)}
            >
              <span className="material-symbols-outlined text-icon-md">cloud_upload</span>
              <span>{trad("+ Verser une nouvelle preuve")}</span>
            </button>
          </div>
        </div>
      </div>
      {kpis}
      <div className="grid grid-cols-1 2xl:grid-cols-12 gap-space-xl items-start">
        <div className="2xl:col-span-3 bg-surface-container-lowest rounded-xl shadow-xs flex flex-col overflow-hidden">
          <div className="p-space-md bg-surface-container-low flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-icon-lg">account_tree</span>
              <div>
                <h2 className="font-label-md text-label-md font-semibold text-primary">{trad("Dossiers Réglementaires")}</h2>
                <span className="font-caption text-caption text-on-surface-variant">{trad("{nombreDossiersRacines} dossiers racines", { nombreDossiersRacines: donnees.nombreDossiersRacines })}</span>
              </div>
            </div>
            <button
              className="w-7 h-7 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high transition-colors"
              title={trad("Nouveau dossier")}
              aria-label={trad("Nouveau dossier")}
              type="button"
              onClick={() => toast({ title: "Nouveau dossier", description: "La création de dossiers est réservée aux administrateurs du plan de classement.", tone: "info" })}
            >
              <span className="material-symbols-outlined text-icon-md">create_new_folder</span>
            </button>
          </div>
          <div className="p-space-sm space-y-1 overflow-y-auto max-h-140">
            {donnees.dossiers.map((d) =>
              d.sousDossiers && ouverts.includes(d.id) ? (
                <div key={d.id} className="space-y-0.5">
                  <LigneDossier dossier={d} variante="ouvert" actif={d.id === dossierId} onClick={() => choisirDossier(d)} />
                  <div className="pl-6 space-y-1">
                    {d.sousDossiers.map((s) => (
                      <LigneDossier key={s.id} dossier={s} variante={s.id === dossierId ? "actif" : "enfant"} onClick={() => choisirDossier(s)} />
                    ))}
                  </div>
                </div>
              ) : (
                <LigneDossier key={d.id} dossier={d} variante={d.id === dossierId ? "actif" : "racine"} onClick={() => choisirDossier(d)} />
              ),
            )}
          </div>
          <div className="p-space-md bg-surface-container-low m-space-sm rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-secondary text-icon-sm">lock</span>
                <span className="font-caption text-caption font-semibold text-primary uppercase">{trad("Stockage WORM Sécurisé")}</span>
              </div>
              <span className="font-caption text-caption font-bold text-primary tabular">{donnees.stockage.pourcentage}%</span>
            </div>
            <div className="w-full h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
              <div className="bg-secondary h-full rounded-full" style={{ width: `${donnees.stockage.pourcentage}%` }} />
            </div>
            <div className="flex items-center justify-between text-on-surface-variant font-caption text-caption">
              <span className="tabular">{trad(donnees.stockage.libelle)}</span>
              <span className="flex items-center gap-1 text-secondary font-medium">
                <span className="material-symbols-outlined text-icon-xs">history_toggle_off</span>
                <span>{donnees.stockage.horodatage}</span>
              </span>
            </div>
          </div>
        </div>
        <div className="min-w-0 2xl:col-span-9 bg-surface-container-lowest rounded-xl shadow-xs overflow-hidden flex flex-col">
          <div className="p-space-md bg-surface-bright flex flex-col gap-space-md">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-space-md">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-icon-xl">folder_open</span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-headline-sm text-headline-sm text-primary">{trad(dossier.titre)}</span>
                    <span className="px-2 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed font-caption text-caption font-bold tabular">{nombreDossier} preuves</span>
                  </div>
                  <span className="font-caption text-caption text-on-surface-variant">{trad(dossier.sousTitre)}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 self-start sm:self-center px-space-md py-1.5 rounded-lg bg-surface-container-low">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input className="sr-only peer" id="filter-frozen" type="checkbox" checked={gelees} onChange={(e) => setGelees(e.target.checked)} />
                  <div className="w-8 h-4 bg-surface-container-highest rounded-full peer peer-focus-visible:outline-2 peer-focus-visible:outline-primary-container peer-checked:after:translate-x-full peer-checked:bg-secondary after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-surface-container-lowest after:rounded-full after:h-3 after:w-3 after:transition-all" />
                  <span className="ml-2 font-label-sm text-label-sm font-medium text-on-surface">{trad("Pièces gelées uniquement")}</span>
                </label>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-space-sm items-center">
              <div className="md:col-span-5 relative">
                <span className="material-symbols-outlined absolute left-3 top-2.5 text-outline text-icon-md">search</span>
                <input
                  value={recherche}
                  onChange={(e) => setRecherche(e.target.value)}
                  aria-label={trad("Rechercher une pièce")}
                  className="w-full h-9 pl-9 pr-3 rounded-lg bg-surface text-on-surface font-body-sm text-body-sm placeholder:text-outline focus:outline-hidden focus:bg-surface-container-lowest"
                  placeholder={trad("Rechercher par titre, hash SHA-256, tag, identifiant...")}
                  type="text"
                />
              </div>
              <div className="md:col-span-2">
                <select aria-label={trad("Type de document")} className={SELECT} value={type} onChange={(e) => setType(e.target.value)}>
                  <option value="">{trad("Type de document")}</option>
                  {donnees.typesDocument.map((t) => (
                    <option key={t.valeur} value={t.valeur}>
                      {trad(t.libelle)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-3">
                <select aria-label={trad("Statut d'intégrité")} className={SELECT} value={statut} onChange={(e) => setStatut(e.target.value as StatutIntegrite | "")}>
                  <option value="">{trad("Statut d'intégrité")}</option>
                  {donnees.statutsIntegrite.map((s) => (
                    <option key={s.valeur} value={s.valeur}>
                      {trad(s.libelle)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2 flex items-center justify-end gap-1">
                <button
                  className="h-9 px-3 rounded-lg bg-surface hover:bg-surface-container text-on-surface-variant font-label-sm text-label-sm flex items-center gap-1.5 transition-colors cursor-pointer w-full justify-center"
                  type="button"
                  onClick={() => {
                    setRecherche("");
                    setType("");
                    setStatut("");
                    setGelees(false);
                    toast({ title: "Filtres réinitialisés", tone: "info" });
                  }}
                  title={trad("Réinitialiser les filtres")}
                >
                  <span className="material-symbols-outlined text-icon-sm">filter_list</span>
                  <span>{trad("Filtres")}</span>
                </button>
                <button
                  className="h-9 w-9 rounded-lg bg-surface hover:bg-surface-container text-on-surface-variant flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  title="Exporter le bordereau probatoire"
                  aria-label="Exporter le bordereau probatoire"
                  type="button"
                  onClick={() =>
                    toast({
                      title: "Bordereau probatoire exporté",
                      description: cochees.length ? `${cochees.length} pièce(s) sélectionnée(s) avec empreintes SHA-256.` : `Dossier « ${dossier.titre} » avec empreintes SHA-256.`,
                    })
                  }
                >
                  <span className="material-symbols-outlined text-icon-md">receipt_long</span>
                </button>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left font-body-sm text-body-sm">
              <thead>
                <tr className="bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
                  <th className="py-2.5 px-space-md w-10" scope="col">
                    <input
                      className={CHECKBOX}
                      type="checkbox"
                      aria-label={trad("Sélectionner toutes les pièces affichées")}
                      checked={toutesCochees}
                      onChange={(e) => setCochees(e.target.checked ? page.map((p) => p.id) : [])}
                    />
                  </th>
                  <th className="py-2.5 px-space-sm font-semibold" scope="col">
                    {trad("Nom de la pièce & Métadonnées")}
                  </th>
                  <th className="py-2.5 px-space-sm font-semibold" scope="col">
                    {trad("Type")}
                  </th>
                  <th className="py-2.5 px-space-sm font-semibold" scope="col">
                    {trad("Version")}
                  </th>
                  <th className="py-2.5 px-space-sm font-semibold" scope="col">
                    {trad("Lié à")}
                  </th>
                  <th className="py-2.5 px-space-sm font-semibold" scope="col">
                    {trad("Validité / Échéance")}
                  </th>
                  <th className="py-2.5 px-space-sm font-semibold" scope="col">
                    {trad("Propriétaire")}
                  </th>
                  <th className="py-2.5 px-space-sm font-semibold" scope="col">
                    {trad("Empreinte SHA-256")}
                  </th>
                  <th className="py-2.5 px-space-md text-right font-semibold" scope="col">
                    {trad("Actions")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container">
                {page.map((p) => (
                  <LignePiece
                    key={p.id}
                    piece={p}
                    cochee={cochees.includes(p.id)}
                    onCocher={(v) => setCochees((l) => (v ? [...l, p.id] : l.filter((x) => x !== p.id)))}
                    liensOuverts={liensOuverts === p.id}
                    onLiens={() => setLiensOuverts((o) => (o === p.id ? null : p.id))}
                  />
                ))}
              </tbody>
            </table>
            {page.length === 0 && (
              <EmptyState
                icon={gelees ? "ac_unit" : "folder_off"}
                title={filtresActifs ? trad("Aucune pièce ne correspond aux filtres") : trad("Aucune pièce sur cette page de démonstration")}
                description={filtresActifs ? trad("Modifiez la recherche ou désactivez le filtre des pièces gelées.") : trad("Versez une nouvelle preuve pour alimenter ce dossier.")}
              />
            )}
          </div>
          <div className="p-space-md bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-space-md">
            <div className="flex items-center gap-2 text-on-surface-variant font-caption text-caption">
              <span className="tabular">
                {filtresActifs
                  ? trad("{length} pièce{v2} correspondant aux filtres dans le dossier", { length: visibles.length, v2: visibles.length > 1 ? "s" : "" })
                  : trad("Affichage de {v1} à {length} sur {nombreDossier} pièces dans le dossier", { v1: page.length ? 1 : 0, length: page.length, nombreDossier })}
              </span>
              <span className="text-outline">•</span>
              <span>
                {trad("Dernier scellement automatique :")} {ajoutes > 0 ? trad("à l'instant") : donnees.dernierScellement}
              </span>
            </div>
            <Pagination pages={filtresActifs ? 1 : pages} />
          </div>
        </div>
      </div>
      <div className="px-space-xl py-space-md bg-surface-container-lowest rounded-xl shadow-xs flex flex-col sm:flex-row items-center justify-between gap-space-md text-on-surface-variant font-caption text-caption">
        <div className="flex items-center gap-space-md flex-wrap">
          <div className="flex items-center gap-1.5 text-primary font-semibold">
            <span className="material-symbols-outlined text-secondary text-icon-sm">verified</span>
            <span>{trad("Conforme NF Z42-013 & ISO 14641-1")}</span>
          </div>
          <span className="text-outline-variant">|</span>
          <span>{trad("Système d'Archivage Électronique à Valeur Probante (SAEV)")}</span>
          <span className="text-outline-variant">|</span>
          <span className="flex items-center gap-1 text-on-surface">
            <span className="material-symbols-outlined text-icon-sm text-secondary">timer</span>
            <span>{trad("Horodatage qualifié RFC 3161 / eIDAS")}</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-secondary" />
          <span className="text-primary font-medium">{trad("Audit cryptographique en continu : 0 anomalie")}</span>
        </div>
      </div>
      <ModaleVersement ouverte={modale} onFermer={() => setModale(false)} formulaire={donnees.formulaire} prochainId={prochainId} onVerser={verser} />
    </>
  );
}

type Variante = "racine" | "ouvert" | "actif" | "enfant";

/** Entrée du plan de classement. */
function LigneDossier({ dossier: d, variante, actif, onClick }: { dossier: DossierPreuves; variante: Variante; actif?: boolean; onClick: () => void }) {
  const trad = useT();
  const styles: Record<Variante, { ligne: string; icone: string; nomIcone: string; texte: string; compteur: string; gap: string }> = {
    racine: {
      ligne: "hover:bg-surface-container-high text-on-surface group",
      icone: "text-outline",
      nomIcone: "folder",
      texte: trad("text-on-surface group-hover:text-primary"),
      compteur: "bg-surface-container text-on-surface-variant",
      gap: "gap-2",
    },
    ouvert: {
      ligne: cn("hover:bg-surface-container-high text-primary font-medium", actif && "bg-secondary-container/40"),
      icone: "text-primary",
      nomIcone: "folder_open",
      texte: "text-primary font-semibold",
      compteur: "bg-secondary-fixed text-on-secondary-fixed font-semibold",
      gap: "gap-1.5",
    },
    actif: {
      ligne: "bg-secondary-container/40 text-primary font-semibold",
      icone: "text-secondary",
      nomIcone: "folder",
      texte: "text-primary",
      compteur: "bg-primary text-on-primary font-bold",
      gap: "gap-2",
    },
    enfant: {
      ligne: "hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface",
      icone: "text-outline",
      nomIcone: "folder",
      texte: "",
      compteur: "bg-surface-container text-on-surface-variant",
      gap: "gap-2",
    },
  };
  const s = styles[variante];
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={variante === "actif" || actif ? "true" : undefined}
      className={cn("w-full flex items-center justify-between px-space-sm py-1.5 rounded-lg cursor-pointer transition-colors text-left", s.ligne)}
    >
      <span className={cn("flex items-center min-w-0", s.gap)}>
        <span className={cn("material-symbols-outlined text-icon-md", s.icone)}>{s.nomIcone}</span>
        <span className={cn("font-body-sm text-body-sm truncate", s.texte)}>{trad(d.libelle)}</span>
      </span>
      <span className={cn("font-caption text-caption px-1.5 py-0.5 rounded tabular", s.compteur)}>{d.nombre}</span>
    </button>
  );
}

/** Ligne du tableau des pièces probatoires. */
function LignePiece({ piece: p, cochee, onCocher, liensOuverts, onLiens }: { piece: PiecePreuve; cochee: boolean; onCocher: (v: boolean) => void; liensOuverts: boolean; onLiens: () => void }) {
  const trad = useT();
  const toast = useToast();
  const v = VALIDITES[p.validite.ton];
  const objets = p.objetsLies.map((o) => o.libelle).join(", ");
  return (
    <tr className="hover:bg-surface-bright transition-colors group">
      <td className="py-3 px-space-md">
        <input className={CHECKBOX} type="checkbox" aria-label={trad("Sélectionner {nom}", { nom: p.nom })} checked={cochee} onChange={(e) => onCocher(e.target.checked)} />
      </td>
      <td className="py-3 px-space-sm">
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className={cn("material-symbols-outlined text-icon-md", p.iconeTon === "tertiary" ? "text-tertiary" : "text-secondary")}>{p.icone}</span>
            <button
              type="button"
              onClick={() => toast({ title: "Ouverture en lecture seule", description: `${p.nom} · copie certifiée conforme.`, tone: "info" })}
              className="font-label-md text-label-md font-semibold text-primary hover:underline cursor-pointer text-left wrap-anywhere"
            >
              {p.nom}
            </button>
          </div>
          <div className="flex items-center gap-2 mt-1">
            {p.etiquettes.map((e) => {
              const t = ETIQUETTES[e.type];
              return (
                <span key={e.libelle} className={cn("px-1.5 py-0.5 rounded font-caption text-caption", t.icone && "inline-flex items-center gap-1", t.classes)}>
                  {t.icone && <span className="material-symbols-outlined text-icon-2xs">{t.icone}</span>}
                  <span>{trad(e.libelle)}</span>
                </span>
              );
            })}
            <span className="font-caption text-caption text-outline tabular">#{p.id}</span>
          </div>
        </div>
      </td>
      <td className="py-3 px-space-sm whitespace-nowrap text-on-surface">{p.type}</td>
      <td className="py-3 px-space-sm whitespace-nowrap">
        <span className="font-caption text-caption px-1.5 py-0.5 rounded bg-surface-container text-on-surface font-semibold">{p.version}</span>
      </td>
      <td className="py-3 px-space-sm whitespace-nowrap">
        <div className="relative inline-block">
          <button
            type="button"
            onClick={onLiens}
            aria-expanded={liensOuverts}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed font-caption text-caption font-semibold cursor-pointer"
            title={objets}
          >
            <span className="material-symbols-outlined text-icon-xs">link</span>
            <span>
              {p.objetsLies.length} objet{p.objetsLies.length > 1 ? "s" : ""}
            </span>
          </button>
          {liensOuverts && (
            <ul className="absolute left-0 z-20 mt-1 min-w-48 rounded-lg bg-surface-container-lowest p-1 shadow-popover">
              {p.objetsLies.map((o) => (
                <li key={o.libelle}>
                  <Link href={o.href} className="flex items-center gap-1.5 rounded px-2 py-1.5 font-body-sm text-body-sm text-primary hover:bg-surface-container-low">
                    <span className="material-symbols-outlined text-icon-xs text-secondary">arrow_outward</span>
                    {trad(o.libelle)}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </td>
      <td className="py-3 px-space-sm whitespace-nowrap">
        <div className="flex flex-col">
          <span className={cn("font-label-sm text-label-sm tabular", v.date)}>{p.validite.date}</span>
          <span className={cn("font-caption text-caption", v.note)}>{trad(p.validite.note)}</span>
        </div>
      </td>
      <td className="py-3 px-space-sm whitespace-nowrap">
        <div className="flex flex-col">
          <span className="text-on-surface font-medium">{p.proprietaire.nom}</span>
          <span className="font-caption text-caption text-on-surface-variant">{p.proprietaire.role}</span>
        </div>
      </td>
      <td className="py-3 px-space-sm whitespace-nowrap">
        <div className="flex items-center gap-1 text-secondary" title={trad("SHA-256: {sha256}", { sha256: p.sha256 })}>
          <span className="material-symbols-outlined text-icon-sm">verified</span>
          <span className="font-caption text-caption font-mono">{p.sha256.slice(0, 8)}...</span>
        </div>
      </td>
      <td className="py-3 px-space-md text-right whitespace-nowrap">
        <div className="flex items-center justify-end gap-1">
          {[
            { icone: "download", titre: trad("Télécharger l'archive certifiée"), toast: trad("Archive certifiée téléchargée"), ton: "success" as const },
            { icone: "verified_user", titre: trad("Consulter le journal de traçabilité eIDAS"), toast: trad("Journal de traçabilité eIDAS"), ton: "info" as const },
            { icone: "more_vert", titre: trad("Options supplémentaires"), toast: trad("Options de la pièce"), ton: "info" as const },
          ].map((b) => (
            <button
              key={b.icone}
              className="p-1 rounded hover:bg-surface-container text-on-surface-variant transition-colors"
              title={trad(b.titre)}
              aria-label={trad(b.titre)}
              type="button"
              onClick={() => toast({ title: b.toast, description: `#${p.id} · ${p.nom}`, tone: b.ton })}
            >
              <span className="material-symbols-outlined text-icon-md">{b.icone}</span>
            </button>
          ))}
        </div>
      </td>
    </tr>
  );
}

/** Pagination du dossier (seule la première page est fournie par les données de démonstration). */
function Pagination({ pages }: { pages: number }) {
  const trad = useT();
  const toast = useToast();
  const autre = () => toast({ title: trad("Pagination"), description: trad("Données de démonstration : seule la première page est disponible."), tone: "info" });
  const numeros = pages <= 4 ? Array.from({ length: pages }, (_, i) => i + 1) : [1, 2, 3, pages];
  const BOUTON = "w-7 h-7 rounded font-caption text-caption flex items-center justify-center";
  return (
    <div className="flex items-center gap-1">
      <button className="px-2 py-1 rounded bg-surface text-outline cursor-not-allowed font-caption text-caption" disabled type="button">
        {trad("Précédent")}
      </button>
      {numeros.map((n, i) => (
        <span key={n} className="flex items-center gap-1">
          {pages > 4 && i === 3 && <span className="text-outline px-1 font-caption text-caption">...</span>}
          <button
            type="button"
            aria-current={n === 1 ? "page" : undefined}
            onClick={n === 1 ? undefined : autre}
            className={cn(BOUTON, n === 1 ? "bg-primary text-on-primary font-bold" : "bg-surface hover:bg-surface-container-high text-on-surface")}
          >
            {n}
          </button>
        </span>
      ))}
      <button
        className="px-2 py-1 rounded bg-surface hover:bg-surface-container text-on-surface font-caption text-caption cursor-pointer disabled:cursor-not-allowed disabled:text-outline"
        type="button"
        disabled={pages <= 1}
        onClick={autre}
      >
        {trad("Suivant")}
      </button>
    </div>
  );
}
