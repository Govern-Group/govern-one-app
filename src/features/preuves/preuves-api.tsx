"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, type BadgeTone, Button, ChampFichier, EmptyState, Field, Input, MenuActions, Pagination, Select, Textarea, type ElementMenu } from "@/components/ui";
import type { CoffrePreuves, EtatValidite, GelReel, PreuveReelle, TypeLien } from "@/lib/api/preuves-reelles";
import { cn } from "@/lib/cn";
import { fixerValidite, leverGel, lierPreuve, poserGel, qualifierPreuve, verserPreuves, type EtatPreuve } from "./actions-preuve";
import { Recap } from "@/features/commun/confirmation";
import { ModaleOperation } from "@/features/commun/modale-operation";
import { useT } from "@/i18n/client";

type Operation = (e: EtatPreuve, f: FormData) => Promise<EtatPreuve>;

const CARTE = "rounded-2xl border border-line bg-surface-container-lowest";
const BOUTON_LIGNE = "flex h-8 items-center gap-1 rounded px-2 font-label-sm text-label-sm font-semibold text-primary-container transition-colors hover:bg-secondary-container/50 disabled:opacity-50";

const LIBELLES_LIEN: Record<TypeLien, string> = {
  action: "Actions",
  risk: "Risques",
  control: "Contrôles",
  obligation: "Obligations",
  requirement: "Exigences",
  decision: "Décisions",
  policy: "Politiques",
};

const VALIDITE: Record<EtatValidite, { libelle: (fin: string) => string; ton: BadgeTone }> = {
  "sans-echeance": { libelle: () => "Sans échéance", ton: "muted" },
  valide: { libelle: (fin) => `Valide jusqu’au ${fin}`, ton: "success" },
  "a-renouveler": { libelle: (fin) => `À renouveler (${fin})`, ton: "warning" },
  expiree: { libelle: (fin) => `Expirée le ${fin}`, ton: "danger-soft" },
  "non-fixee": { libelle: () => "Validité non fixée", ton: "outline" },
};

const ORIGINES_GEL = [
  { value: "manual", label: "Décision interne" },
  { value: "litigation", label: "Contentieux" },
  { value: "investigation", label: "Enquête" },
  { value: "incident", label: "Incident" },
  { value: "person-request", label: "Demande d’une personne" },
];

type Tri = "recentes" | "anciennes" | "nom" | "validite";
const PAS = [9, 18, 36];

/** Teinte de la tuile de format, par famille de fichier. */
const TUILE = { pdf: "bg-danger-tint text-danger", tableur: "bg-success-tint text-success", image: "bg-info-tint text-info", texte: "bg-surface-container text-on-surface-variant" } as const;
const famille = (p: PreuveReelle): keyof typeof TUILE =>
  p.typeFichier === "PDF" ? "pdf" : ["XLSX", "CSV", "XLS"].includes(p.typeFichier) ? "tableur" : ["PNG", "JPG", "JPEG", "HEIC"].includes(p.typeFichier) ? "image" : "texte";
const lienContenu = (p: PreuveReelle) => `/preuves/${p.id}/contenu?nom=${encodeURIComponent(p.nom)}`;
const ouvrirCachee = (id: string) => document.getElementById(id)?.click();

const ACCEPTES = ".pdf,.png,.jpg,.jpeg,.heic,.docx,.xlsx,.csv,.txt";

function icone(p: PreuveReelle) {
  if (p.typeFichier === "PDF") return "picture_as_pdf";
  if (["XLSX", "CSV"].includes(p.typeFichier)) return "table_chart";
  if (["PNG", "JPG", "JPEG", "HEIC"].includes(p.typeFichier)) return "image";
  return "description";
}

/** Fenêtre partagée autour d’une action serveur de ce module. */
function Modale(props: Omit<Parameters<typeof ModaleOperation<EtatPreuve>>[0], "operation"> & { operation: Operation }) {
  return <ModaleOperation {...props} />;
}

/** Bouton « Verser des pièces » et sa modale (`POST /evidence`, puis lien facultatif). */
export function VerserPreuvesApi({ donnees, className }: { donnees: CoffrePreuves; className: string }) {
  const tr = useT();
  return (
    <Modale
      id="form-versement-api"
      ancre="verser-une-preuve"
      declencheur={(ouvrir) => (
        <button type="button" className={className} onClick={ouvrir}>
          <span className="material-symbols-outlined text-icon-md">upload_file</span>
          <span>Verser des pièces</span>
        </button>
      )}
      titre={tr("Verser des pièces")}
      description={tr("Chaque fichier reçoit une empreinte SHA-256 et passe l’antivirus. Une pièce déposée ne se modifie ni ne se supprime.")}
      operation={verserPreuves}
      toast={tr("Versement")}
      envoyer={tr("Verser")}
    >
      <Field label={tr("Fichiers")} required htmlFor="vers-fichiers" hint={tr("Archives, vidéos et macros refusées.")}>
        <ChampFichier id="vers-fichiers" name="fichiers" multiple required accept={ACCEPTES} aide={tr("25 Mo au plus par fichier")} />
      </Field>
      <Field label={tr("Entité de rattachement")} required htmlFor="vers-entite">
        <Select
          id="vers-entite"
          name="entityId"
          defaultValue={donnees.options.entites[0]?.id}
          options={donnees.options.entites.map((e) => ({
            value: e.id,
            label: e.libelle,
          }))}
        />
      </Field>
      <Field label={tr("Lier à")} htmlFor="vers-cible" hint={tr("Facultatif : la pièce peut être liée plus tard.")}>
        <SelectCible id="vers-cible" donnees={donnees} />
      </Field>
    </Modale>
  );
}

function SelectCible({ id, donnees, requis }: { id: string; donnees: CoffrePreuves; requis?: boolean }) {
  const tr = useT();
  return (
    <select
      id={id}
      name="cible"
      required={requis}
      defaultValue=""
      className="h-10 w-full rounded-lg bg-surface px-space-md text-body-sm text-on-surface focus:outline-hidden focus:ring-1 focus:ring-primary-container"
    >
      <option value="">{requis ? tr("Choisir…") : tr("Aucun objet")}</option>
      {(["action", "risk"] as const).map((t) => (
        <optgroup key={t} label={tr(LIBELLES_LIEN[t])}>
          {donnees.options.cibles
            .filter((c) => c.type === t)
            .map((c) => (
              <option key={`${c.type}:${c.id}`} value={`${c.type}:${c.id}`}>
                {tr(c.libelle)}
              </option>
            ))}
        </optgroup>
      ))}
    </select>
  );
}

type Dossier = {
  /** Classement par type d’objet lié (regroupé sous « Liées à »). */
  lien?: boolean;
  id: string;
  libelle: string;
  icone: string;
  filtre: (p: PreuveReelle) => boolean;
};

/** Coffre des preuves : classement par objet lié, recherche, opérations par pièce et gels de conservation. */
export function CoffrePreuvesApi({ donnees }: { donnees: CoffrePreuves }) {
  const tr = useT();
  const [dossierId, setDossierId] = useState("toutes");
  const [recherche, setRecherche] = useState("");
  const [tri, setTri] = useState<Tri>("recentes");
  const [vue, setVue] = useState<"grille" | "liste">("grille");
  const [parPage, setParPage] = useState<number>(PAS[0]);
  const [page, setPage] = useState(1);

  const dossiers = useMemo<Dossier[]>(() => {
    const types = [...new Set(donnees.preuves.flatMap((p) => p.liens.map((l) => l.type)))];
    return [
      {
        id: "toutes",
        libelle: tr("Toutes les preuves"),
        icone: "inventory_2",
        filtre: () => true,
      },
      {
        id: "a-qualifier",
        libelle: tr("À qualifier"),
        icone: "edit_note",
        filtre: (p) => p.aQualifier,
      },
      {
        id: "a-renouveler",
        libelle: tr("À renouveler"),
        icone: "event_busy",
        filtre: (p) => p.validite.etat === "a-renouveler" || p.validite.etat === "expiree",
      },
      ...types.map((t) => ({
        id: t,
        libelle: LIBELLES_LIEN[t] ?? t,
        icone: t === "risk" ? "shield" : "task_alt",
        filtre: (p: PreuveReelle) => p.liens.some((l) => l.type === t),
        lien: true,
      })),
      {
        id: "sans-lien",
        libelle: tr("Sans objet lié"),
        icone: "link_off",
        filtre: (p) => !p.liens.length,
      },
      {
        id: "gelees",
        libelle: tr("Sous gel"),
        icone: "lock_clock",
        filtre: (p) => p.gelee,
      },
    ];
  }, [donnees.preuves, tr]);

  const dossier = dossiers.find((d) => d.id === dossierId) ?? dossiers[0];
  const q = recherche.trim().toLowerCase();
  const filtrees = donnees.preuves.filter(
    (p) => dossier.filtre(p) && (!q || [p.nom, p.reference, p.qualification.type, p.qualification.source, ...p.liens.map((l) => l.libelle)].some((t) => t.toLowerCase().includes(q))),
  );
  const visibles = trier(filtrees, tri);
  const pages = Math.max(1, Math.ceil(visibles.length / parPage));
  const pageCourante = Math.min(page, pages);
  const tranche = visibles.slice((pageCourante - 1) * parPage, pageCourante * parPage);
  // Toute modification du classement, de la recherche, du tri ou du pas revient à la première page.
  const cleFiltres = `${dossier.id}|${q}|${tri}|${parPage}`;
  const changer =
    <T,>(f: (v: T) => void) =>
    (v: T) => {
      f(v);
      setPage(1);
    };
  const premierLien = dossiers.findIndex((d) => d.lien);

  return (
    <div className="grid grid-cols-1 gap-space-xl lg:grid-cols-12">
      <aside className={cn(CARTE, "flex flex-col gap-0.5 self-start p-space-md lg:col-span-3")}>
        <span className="px-2 pb-2 font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">{tr("Classement")}</span>
        {dossiers.map((d, k) => {
          const n = donnees.preuves.filter(d.filtre).length;
          const actif = d.id === dossier.id;
          return (
            <div key={d.id}>
              {k === premierLien && <span className="block px-2 pt-space-md pb-1 font-label-sm text-label-sm uppercase tracking-wider text-outline">{tr("Liées à")}</span>}
              <button
                type="button"
                onClick={() => changer(setDossierId)(d.id)}
                aria-pressed={actif}
                className={cn(
                  "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left font-label-md text-label-md transition-colors",
                  actif ? "bg-primary-container font-semibold text-on-primary" : "text-on-surface hover:bg-surface-container",
                )}
              >
                <span className={cn("material-symbols-outlined text-icon-md", !actif && "text-on-surface-variant")}>{d.icone}</span>
                <span className="flex-1">{tr(d.libelle)}</span>
                <span className={cn("tabular font-caption text-caption", !actif && "text-outline")}>{n}</span>
              </button>
            </div>
          );
        })}
        <div className="mt-space-md border-t border-outline-variant/40 px-2 pt-space-md font-caption text-caption text-on-surface-variant">
          <div className="flex items-center justify-between gap-2">
            <span>{tr("Stockage")}</span>
            <span className="tabular">{tr("{libelle} stockés", { libelle: donnees.stockage.libelle })}</span>
          </div>
          <div
            className="mt-1.5 h-1 overflow-hidden rounded-full bg-surface-container"
            role="progressbar"
            aria-valuenow={donnees.stockage.pourcentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={tr("Stockage utilisé")}
          >
            <div className="h-full rounded-full bg-forest-secondary" style={{ width: `${Math.min(100, Math.max(1, donnees.stockage.pourcentage))}%` }} />
          </div>
        </div>
      </aside>

      <section className="flex min-w-0 flex-col gap-space-md lg:col-span-9">
        <div className="flex flex-col gap-space-sm md:flex-row md:items-center">
          <div className="min-w-0 flex-1">
            <h2 className="font-headline-sm text-headline-sm font-semibold text-primary">
              {tr(dossier.libelle)} <span className="tabular text-body-md font-medium text-outline">{visibles.length}</span>
            </h2>
            <p className="text-caption text-on-surface-variant">{tr("Empreinte SHA-256 et horodatage au dépôt · contenu immuable")}</p>
          </div>
          <div className="flex flex-wrap items-center gap-space-sm md:flex-nowrap">
            <Input
              type="search"
              value={recherche}
              onChange={(e) => changer(setRecherche)(e.target.value)}
              placeholder={tr("Rechercher une pièce, un objet…")}
              aria-label={tr("Rechercher une pièce")}
              className="w-full sm:w-56"
            />
            <Select
              aria-label={tr("Trier")}
              value={tri}
              onChange={(e) => changer(setTri)(e.target.value as Tri)}
              options={[
                { value: "recentes", label: tr("Plus récentes") },
                { value: "anciennes", label: tr("Plus anciennes") },
                { value: "nom", label: tr("Nom (A → Z)") },
                { value: "validite", label: tr("Échéance de validité") },
              ]}
              className="w-auto"
            />
            <div className="flex rounded-lg border border-outline-variant bg-surface-container-lowest p-0.5" role="group" aria-label={tr("Affichage")}>
              {(
                [
                  ["grille", "grid_view", tr("Grille")],
                  ["liste", "view_list", tr("Liste")],
                ] as const
              ).map(([v, i, l]) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVue(v)}
                  aria-pressed={vue === v}
                  title={l}
                  aria-label={l}
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-md transition-colors",
                    vue === v ? "bg-primary-container text-on-primary" : "text-on-surface-variant hover:bg-surface-container",
                  )}
                >
                  <span className="material-symbols-outlined text-icon-md">{i}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {tranche.length === 0 ? (
          <div className={cn(CARTE, "p-space-xl")}>
            <EmptyState
              icon="folder_off"
              title={tr("Aucune pièce")}
              description={donnees.preuves.length ? tr("Aucune pièce ne correspond à ce classement ou à la recherche.") : tr("Versez une première pièce pour alimenter le coffre.")}
            />
          </div>
        ) : vue === "grille" ? (
          <ul className="grid grid-cols-1 gap-space-md md:grid-cols-2 xl:grid-cols-3">
            {tranche.map((p) => (
              <CartePreuve key={p.id} p={p} donnees={donnees} />
            ))}
          </ul>
        ) : (
          <ul className={cn(CARTE, "divide-y divide-outline-variant/30")}>
            {tranche.map((p) => (
              <LignePreuve key={p.id} p={p} donnees={donnees} />
            ))}
          </ul>
        )}

        {visibles.length > 0 && (
          <div className="flex flex-col items-center gap-space-sm px-1 text-caption text-on-surface-variant sm:flex-row sm:justify-between">
            <span className="tabular">
              {tr("{debut} à {fin} sur {total} pièces", {
                debut: (pageCourante - 1) * parPage + 1,
                fin: (pageCourante - 1) * parPage + tranche.length,
                total: visibles.length,
              })}
            </span>
            {pages > 1 && <Pagination key={cleFiltres} total={pages} defaultPage={pageCourante} onChange={setPage} />}
            <label className="flex items-center gap-2">
              {tr("Par page")}
              <Select
                value={String(parPage)}
                onChange={(e) => changer(setParPage)(Number(e.target.value))}
                options={PAS.map((n) => ({ value: String(n), label: String(n) }))}
                className="w-auto tabular"
              />
            </label>
          </div>
        )}
      </section>
    </div>
  );
}

/** Ordre d’affichage : l’API rend les pièces de la plus récente à la plus ancienne. */
function trier(preuves: PreuveReelle[], tri: Tri) {
  if (tri === "anciennes") return [...preuves].reverse();
  if (tri === "nom") return [...preuves].sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
  if (tri === "validite") return [...preuves].sort((a, b) => (a.validite.finIso || "9999").localeCompare(b.validite.finIso || "9999"));
  return preuves;
}

const initiales = (nom: string) =>
  nom
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((m) => m[0]?.toUpperCase())
    .join("");

/** Carte d’une pièce : format, nom, qualification, objet lié, empreinte ; opérations dans le menu « ⋮ ». */
function CartePreuve({ p, donnees }: { p: PreuveReelle; donnees: CoffrePreuves }) {
  const tr = useT();
  const [copie, setCopie] = useState(false);
  const v = VALIDITE[p.validite.etat];
  const q = p.qualification;
  const date = (iso: string) => iso.split("-").reverse().join("/");
  const periode = q.debut ? (q.fin && q.fin !== q.debut ? `${date(q.debut)} → ${date(q.fin)}` : date(q.debut)) : "";
  const [lien, ...autres] = p.liens;
  const copier = async () => {
    await navigator.clipboard?.writeText(p.sha256);
    setCopie(true);
    setTimeout(() => setCopie(false), 1500);
  };
  const menu: ElementMenu[] = [
    { libelle: tr("Qualifier"), icone: "edit_note", onSelect: () => ouvrirCachee(`ouvrir-qualif-${p.id}`) },
    { libelle: tr("Validité"), icone: "event", onSelect: () => ouvrirCachee(`ouvrir-valid-${p.id}`) },
    { libelle: tr("Liens"), icone: "link", onSelect: () => ouvrirCachee(`ouvrir-lien-${p.id}`) },
    { libelle: tr("Télécharger"), icone: "download", href: lienContenu(p) },
    ...(donnees.gelsLisibles && !p.gelee ? (["separateur", { libelle: tr("Geler"), icone: "lock_clock", onSelect: () => ouvrirCachee(`ouvrir-gel-${p.id}`) }] as ElementMenu[]) : []),
  ];

  return (
    <li className={cn(CARTE, "flex min-w-0 flex-col px-space-md pt-space-md transition-shadow hover:shadow-sm")}>
      <div className="flex items-start gap-space-sm">
        <span className={cn("flex h-10 w-10 flex-none flex-col items-center justify-center rounded-lg", TUILE[famille(p)])} aria-hidden>
          <span className="material-symbols-outlined text-icon-md leading-none">{icone(p)}</span>
          <span className="mt-px text-nano font-bold leading-none tracking-wide">{p.typeFichier}</span>
        </span>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 font-label-md text-label-md font-semibold break-all text-on-surface" title={p.nom}>
            {p.nom}
          </p>
          <p className="mt-0.5 font-mono text-mini tabular text-outline">
            {p.reference} · {p.taille}
          </p>
        </div>
        <MenuActions label={tr("Opérations sur {reference}", { reference: p.reference })} elements={menu} className="-mt-1 -mr-1 h-8 w-8" />
      </div>

      <div className="mt-space-sm flex flex-wrap gap-1">
        {p.aQualifier && <Badge tone="warning">{tr("À qualifier")}</Badge>}
        {q.type && <Badge tone="muted">{q.type}</Badge>}
        {!p.aQualifier && <Badge tone={v.ton}>{v.libelle(p.validite.fin)}</Badge>}
        {p.classification === "confidential" && (
          <Badge tone="danger-soft" icon="lock">
            {tr("Confidentielle")}
          </Badge>
        )}
        {p.gelee && (
          <Badge tone="info" icon="lock_clock">
            {tr("Sous gel")}
          </Badge>
        )}
        {p.doublonDe && <Badge tone="outline">{tr("Doublon")}</Badge>}
      </div>

      <dl className="mt-space-sm mb-space-md grid grid-cols-[4.25rem_minmax(0,1fr)] gap-x-2 gap-y-1 text-caption">
        {q.source || periode ? (
          <>
            <dt className="text-outline">{tr("Source")}</dt>
            <dd className="truncate text-on-surface">{q.source || "–"}</dd>
            <dt className="text-outline">{tr("Période")}</dt>
            <dd className="truncate tabular text-on-surface">{periode || "–"}</dd>
          </>
        ) : (
          <dd className="col-span-2 flex items-center gap-1 text-warning">
            <span className="material-symbols-outlined text-icon-sm">edit_note</span>
            {tr("Type, source et période à renseigner")}
          </dd>
        )}
        <dt className="text-outline">{tr("Liée à")}</dt>
        <dd className="flex min-w-0 items-center gap-1">
          {lien ? (
            <>
              {lien.href ? (
                <Link href={lien.href} className="truncate font-medium text-primary hover:underline" title={tr(lien.libelle)}>
                  {tr(lien.libelle)}
                </Link>
              ) : (
                <span className="truncate font-medium text-on-surface" title={tr(lien.libelle)}>
                  {tr(lien.libelle)}
                </span>
              )}
              {autres.length > 0 && (
                <span className="flex-none rounded-full bg-surface-container px-1.5 text-mini tabular text-on-surface-variant" title={autres.map((l) => tr(l.libelle)).join("\n")}>
                  +{autres.length}
                </span>
              )}
            </>
          ) : (
            <span className="text-outline">{tr("Aucun objet")}</span>
          )}
        </dd>
      </dl>

      <div className="mt-auto flex items-center gap-1.5 border-t border-outline-variant/30 py-space-sm text-mini text-outline">
        <span className="material-symbols-outlined text-icon-sm text-forest-secondary" aria-hidden>
          verified
        </span>
        <button type="button" onClick={copier} title={tr("Copier l’empreinte SHA-256")} className="flex min-w-0 items-center gap-1 rounded font-mono hover:text-on-surface">
          <span className="truncate">{p.sha256.slice(0, 12)}…</span>
          <span className="material-symbols-outlined text-icon-sm">{copie ? "check" : "content_copy"}</span>
        </button>
        <span className="flex-1" />
        <span className="tabular" title={tr("Versée le {date} par {nom}", { date: p.depotLe, nom: p.deposePar })}>
          {p.depotLe} · {initiales(p.deposePar)}
        </span>
        <a
          href={lienContenu(p)}
          title={tr("Télécharger (journalisé)")}
          aria-label={tr("Télécharger")}
          className="flex h-7 w-7 items-center justify-center rounded-md text-primary hover:bg-surface-container"
        >
          <span className="material-symbols-outlined text-icon-md">download</span>
        </a>
      </div>

      {/* Fenêtres des opérations, ouvertes depuis le menu. */}
      <Qualifier p={p} aujourdHui={donnees.aujourdHui} cache />
      <Validite p={p} aujourdHui={donnees.aujourdHui} cache />
      <Lier p={p} donnees={donnees} cache />
      {donnees.gelsLisibles && !p.gelee && <Geler p={p} cache />}
    </li>
  );
}

/** Bouton visible d’une ligne, ou bouton caché actionné par le menu de la carte. */
function Declencheur({ id, icone, libelle, ouvrir, cache }: { id: string; icone: string; libelle: string; ouvrir: () => void; cache?: boolean }) {
  if (cache) return <button type="button" id={id} hidden onClick={ouvrir} />;
  return (
    <button type="button" className={BOUTON_LIGNE} onClick={ouvrir}>
      <span className="material-symbols-outlined text-icon-sm">{icone}</span>
      {libelle}
    </button>
  );
}

function LignePreuve({ p, donnees }: { p: PreuveReelle; donnees: CoffrePreuves }) {
  const tr = useT();
  const v = VALIDITE[p.validite.etat];
  return (
    <li className="flex flex-col gap-space-sm p-space-lg">
      <div className="flex items-start justify-between gap-space-md">
        <div className="flex min-w-0 items-start gap-space-sm">
          <span className="material-symbols-outlined text-icon-xl text-secondary">{icone(p)}</span>
          <div className="min-w-0">
            <p className="truncate font-label-md text-label-md font-semibold text-on-surface">{p.nom}</p>
            <p className="text-caption text-on-surface-variant">
              <span className="font-mono tabular">{p.reference}</span>{" "}
              {tr("• {typeFichier} • {taille} • versée le", {
                typeFichier: p.typeFichier,
                taille: p.taille,
              })}{" "}
              <span className="tabular">{p.depotLe}</span> par {p.deposePar} • {p.entite}
            </p>
            <div className="mt-1 flex flex-wrap gap-1">
              {p.aQualifier && <Badge tone="warning">{tr("À qualifier")}</Badge>}
              {p.qualification.type && <Badge tone="primary-soft">{p.qualification.type}</Badge>}
              <Badge tone={v.ton}>{v.libelle(p.validite.fin)}</Badge>
              {p.classification === "confidential" && (
                <Badge tone="danger-soft" icon="lock">
                  {tr("Confidentielle")}
                </Badge>
              )}
              {p.gelee && (
                <Badge tone="tertiary" icon="lock_clock">
                  {tr("Sous gel")}
                </Badge>
              )}
              {p.doublonDe && <Badge tone="outline">{tr("Doublon")}</Badge>}
            </div>
          </div>
        </div>
        <a href={lienContenu(p)} className={BOUTON_LIGNE} title={tr("Télécharger (journalisé)")}>
          <span className="material-symbols-outlined text-icon-sm">download</span>
          <span className="hidden sm:inline">{tr("Télécharger")}</span>
        </a>
      </div>
      {(p.qualification.source || p.qualification.debut) && (
        <p className="text-caption text-on-surface-variant">
          {p.qualification.source && <>{tr("Source : {source}", { source: p.qualification.source })}</>}
          {p.qualification.capture && (
            <>
              {" "}
              {tr("• capturée le {v1}", {
                v1: p.qualification.capture.split("-").reverse().join("/"),
              })}
            </>
          )}
          {p.qualification.debut && (
            <>
              {" "}
              {tr("• période du {v1} au {v2}", {
                v1: p.qualification.debut.split("-").reverse().join("/"),
                v2: (p.qualification.fin || p.qualification.debut).split("-").reverse().join("/"),
              })}
            </>
          )}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-1 text-caption">
        <span className="text-on-surface-variant">{tr("Liée à :")}</span>
        {p.liens.length ? (
          p.liens.map((l) =>
            l.href ? (
              <Link key={`${l.type}:${l.id}`} href={l.href} className="rounded bg-surface-container px-2 py-0.5 font-medium text-primary hover:underline">
                {tr(l.libelle)}
              </Link>
            ) : (
              <span key={`${l.type}:${l.id}`} className="rounded bg-surface-container px-2 py-0.5 text-on-surface">
                {tr(l.libelle)}
              </span>
            ),
          )
        ) : (
          <span className="text-on-surface-variant italic">{tr("aucun objet")}</span>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-mini text-outline" title={p.sha256}>
          {tr("SHA-256 {v1}…", { v1: p.sha256.slice(0, 16) })}
        </span>
        <div className="flex flex-wrap gap-1">
          <Qualifier p={p} aujourdHui={donnees.aujourdHui} />
          <Validite p={p} aujourdHui={donnees.aujourdHui} />
          <Lier p={p} donnees={donnees} />
          {donnees.gelsLisibles && !p.gelee && <Geler p={p} />}
        </div>
      </div>
    </li>
  );
}

function Qualifier({ p, aujourdHui, cache }: { p: PreuveReelle; aujourdHui: string; cache?: boolean }) {
  const tr = useT();
  const q = p.qualification;
  return (
    <Modale
      id={`qualif-${p.id}`}
      declencheur={(ouvrir) => <Declencheur cache={cache} id={`ouvrir-qualif-${p.id}`} icone="edit_note" libelle={tr("Qualifier")} ouvrir={ouvrir} />}
      titre={tr("Qualifier {reference}", { reference: p.reference })}
      description={tr("Type, source et date de capture retirent le marqueur « à qualifier ». Chaque qualification est historisée.")}
      operation={qualifierPreuve}
      toast={tr("Qualification")}
      envoyer={tr("Qualifier")}
    >
      <input type="hidden" name="preuveId" value={p.id} />
      <div className="grid grid-cols-1 gap-space-md sm:grid-cols-2">
        <Field label={tr("Type de preuve")} required htmlFor={`q-type-${p.id}`}>
          <Input id={`q-type-${p.id}`} name="type" required defaultValue={q.type} list="types-preuve" placeholder={tr("rapport, attestation, capture…")} className="w-full" />
        </Field>
        <Field label={tr("Source")} required htmlFor={`q-source-${p.id}`}>
          <Input id={`q-source-${p.id}`} name="source" required defaultValue={q.source} placeholder={tr("ERP comptable, SIRH…")} className="w-full" />
        </Field>
        <Field label={tr("Date de capture")} required htmlFor={`q-capture-${p.id}`} hint={tr("Pas dans le futur.")}>
          <Input id={`q-capture-${p.id}`} name="capturedAt" type="date" required max={aujourdHui} defaultValue={q.capture} className="w-full" />
        </Field>
        <Field label={tr("Classe")} htmlFor={`q-classe-${p.id}`}>
          <Select
            id={`q-classe-${p.id}`}
            name="classification"
            defaultValue={p.classification}
            options={[
              { value: "internal", label: tr("Interne") },
              {
                value: "confidential",
                label: tr("Confidentielle (accès restreint)"),
              },
            ]}
          />
        </Field>
        <Field label={tr("Période couverte : début")} htmlFor={`q-debut-${p.id}`}>
          <Input id={`q-debut-${p.id}`} name="periodFrom" type="date" defaultValue={q.debut} className="w-full" />
        </Field>
        <Field label={tr("Période couverte : fin")} htmlFor={`q-fin-${p.id}`}>
          <Input id={`q-fin-${p.id}`} name="periodTo" type="date" defaultValue={q.fin} className="w-full" />
        </Field>
      </div>
      <Field label={tr("Description")} htmlFor={`q-desc-${p.id}`}>
        <Textarea id={`q-desc-${p.id}`} name="description" rows={2} defaultValue={q.description} />
      </Field>
      <datalist id="types-preuve">
        {["rapport", "attestation", "capture", "extrait", tr("procès-verbal"), "contrat", tr("procédure")].map((t) => (
          <option key={t} value={t} />
        ))}
      </datalist>
    </Modale>
  );
}

function Validite({ p, aujourdHui, cache }: { p: PreuveReelle; aujourdHui: string; cache?: boolean }) {
  const tr = useT();
  const [mode, setMode] = useState(p.validite.etat === "sans-echeance" ? "sans" : "date");
  return (
    <Modale
      id={`valid-${p.id}`}
      declencheur={(ouvrir) => <Declencheur cache={cache} id={`ouvrir-valid-${p.id}`} icone="event" libelle={tr("Validité")} ouvrir={ouvrir} />}
      titre={tr("Validité de {reference}", { reference: p.reference })}
      description={tr("Le déposant est alerté 30 jours avant le terme. « Sans échéance » doit être choisi explicitement.")}
      operation={fixerValidite}
      toast={tr("Validité")}
      envoyer={tr("Enregistrer")}
    >
      <input type="hidden" name="preuveId" value={p.id} />
      <div className="flex flex-col gap-space-xs text-body-sm text-on-surface">
        <label className="flex items-center gap-space-sm">
          <input type="radio" name="mode" value="date" checked={mode === "date"} onChange={() => setMode("date")} /> {tr("Valide jusqu’à une date")}
        </label>
        <label className="flex items-center gap-space-sm">
          <input type="radio" name="mode" value="sans" checked={mode === "sans"} onChange={() => setMode("sans")} /> {tr("Sans échéance")}
        </label>
      </div>
      {mode === "date" && (
        <Field label={tr("Fin de validité")} required htmlFor={`v-fin-${p.id}`}>
          <Input id={`v-fin-${p.id}`} name="validUntil" type="date" required min={aujourdHui} defaultValue={p.validite.finIso} className="w-full" />
        </Field>
      )}
    </Modale>
  );
}

function Lier({ p, donnees, cache }: { p: PreuveReelle; donnees: CoffrePreuves; cache?: boolean }) {
  const tr = useT();
  const [operation, setOperation] = useState<"lier" | "retirer">("lier");
  return (
    <Modale
      id={`lien-${p.id}`}
      declencheur={(ouvrir) => <Declencheur cache={cache} id={`ouvrir-lien-${p.id}`} icone="link" libelle={tr("Liens")} ouvrir={ouvrir} />}
      titre={tr("Liens de {reference}", { reference: p.reference })}
      description={tr("Une preuve peut servir plusieurs objets. Le retrait d’un lien est motivé et tracé.")}
      operation={lierPreuve}
      toast={tr("Liens")}
      envoyer={operation === "lier" ? tr("Lier") : tr("Retirer le lien")}
    >
      <input type="hidden" name="preuveId" value={p.id} />
      <input type="hidden" name="operation" value={operation} />
      {p.liens.length > 0 && (
        <div className="flex gap-space-sm">
          <Button type="button" size="sm" variant={operation === "lier" ? "primary" : "ghost"} onClick={() => setOperation("lier")}>
            {tr("Ajouter un lien")}
          </Button>
          <Button type="button" size="sm" variant={operation === "retirer" ? "primary" : "ghost"} onClick={() => setOperation("retirer")}>
            {tr("Retirer un lien")}
          </Button>
        </div>
      )}
      {operation === "lier" ? (
        <Field label={tr("Objet")} required htmlFor={`l-cible-${p.id}`}>
          <SelectCible id={`l-cible-${p.id}`} donnees={donnees} requis />
        </Field>
      ) : (
        <>
          <Field label={tr("Lien à retirer")} required htmlFor={`l-retrait-${p.id}`}>
            <Select
              id={`l-retrait-${p.id}`}
              name="cible"
              options={p.liens.map((l) => ({
                value: `${l.type}:${l.id}`,
                label: l.libelle,
              }))}
            />
          </Field>
          <Field label={tr("Motif")} required htmlFor={`l-motif-${p.id}`} hint={tr("20 caractères au moins.")}>
            <Textarea id={`l-motif-${p.id}`} name="reason" rows={2} required minLength={20} />
          </Field>
        </>
      )}
    </Modale>
  );
}

function Geler({ p, cache }: { p: PreuveReelle; cache?: boolean }) {
  const tr = useT();
  return (
    <Modale
      id={`gel-${p.id}`}
      declencheur={(ouvrir) => <Declencheur cache={cache} id={`ouvrir-gel-${p.id}`} icone="lock_clock" libelle={tr("Geler")} ouvrir={ouvrir} />}
      titre={tr("Gel de conservation · {reference}", {
        reference: p.reference,
      })}
      description={tr("Aucune purge ni suppression tant que le gel n’est pas levé ; la levée se fait à deux personnes.")}
      operation={poserGel}
      toast={tr("Gel de conservation")}
      envoyer={tr("Poser le gel")}
    >
      <input type="hidden" name="preuveId" value={p.id} />
      <Field label={tr("Origine")} htmlFor={`g-origine-${p.id}`}>
        <Select id={`g-origine-${p.id}`} name="origin" defaultValue="manual" options={ORIGINES_GEL} />
      </Field>
      <Field label={tr("Motif")} required htmlFor={`g-motif-${p.id}`} hint={tr("20 caractères au moins.")}>
        <Textarea id={`g-motif-${p.id}`} name="reason" rows={2} required minLength={20} />
      </Field>
    </Modale>
  );
}

export function Gels({ gels }: { gels: GelReel[] }) {
  const tr = useT();
  return (
    <section className={cn(CARTE, "p-space-lg")}>
      <h2 className="font-headline-sm text-headline-sm font-semibold text-primary">{tr("Gels de conservation actifs")}</h2>
      <p className="text-caption text-on-surface-variant">
        {tr("Un objet gelé (et les preuves qui lui sont liées) ne peut être purgé. Levée : demande motivée, puis confirmation par une autre personne.")}
      </p>
      {gels.length === 0 ? (
        <p className="mt-space-md text-body-sm text-on-surface-variant">{tr("Aucun gel actif.")}</p>
      ) : (
        <ul className="mt-space-md divide-y divide-outline-variant/30">
          {gels.map((g) => (
            <li key={g.id} className="flex flex-col justify-between gap-2 py-space-sm sm:flex-row sm:items-center">
              <div className="min-w-0">
                <p className="font-label-md text-label-md font-semibold text-on-surface">{g.motif}</p>
                <p className="text-caption text-on-surface-variant">
                  {ORIGINES_GEL.find((o) => o.value === g.origine)?.label ?? g.origine} {tr("• {objets} objet(s) • posé le", { objets: g.objets })} <span className="tabular">{g.poseLe}</span> par{" "}
                  {g.posePar}
                  {g.levee && <> • {g.levee}</>}
                </p>
              </div>
              <Lever gel={g} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Lever({ gel }: { gel: GelReel }) {
  const tr = useT();
  if (gel.levee) {
    return <ConfirmerLevee gel={gel} />;
  }
  return (
    <Modale
      id={`levee-${gel.id}`}
      declencheur={(ouvrir) => (
        <button type="button" className={BOUTON_LIGNE} onClick={ouvrir}>
          <span className="material-symbols-outlined text-icon-sm">lock_open</span>
          Demander la levée
        </button>
      )}
      titre={tr("Demander la levée du gel")}
      description={tr("La levée prend effet quand une autre personne habilitée la confirme.")}
      operation={leverGel}
      toast={tr("Levée du gel")}
      envoyer={tr("Demander")}
    >
      <input type="hidden" name="gelId" value={gel.id} />
      <input type="hidden" name="operation" value="demander" />
      <Field label={tr("Motif")} required htmlFor={`lev-motif-${gel.id}`} hint={tr("20 caractères au moins.")}>
        <Textarea id={`lev-motif-${gel.id}`} name="reason" rows={2} required minLength={20} />
      </Field>
    </Modale>
  );
}

function ConfirmerLevee({ gel }: { gel: GelReel }) {
  const tr = useT();
  return (
    <Modale
      titre={tr("Confirmer la levée du gel")}
      description={tr("Vous êtes la seconde personne habilitée : la levée prend effet immédiatement et les pièces redeviennent purgeables.")}
      icone="lock_open"
      operation={leverGel}
      toast={tr("Levée du gel")}
      envoyer={tr("Confirmer la levée")}
      declencheur={(ouvrir) => (
        <button type="button" className={BOUTON_LIGNE} onClick={ouvrir}>
          <span className="material-symbols-outlined text-icon-sm">lock_open</span>
          {tr("Confirmer la levée")}
        </button>
      )}
    >
      <input type="hidden" name="gelId" value={gel.id} />
      <input type="hidden" name="operation" value="confirmer" />
      <Recap lignes={[["Gel", gel.id]]} />
    </Modale>
  );
}
