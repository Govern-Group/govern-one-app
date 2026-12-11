"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Drawer, ProgressBar, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { CentreExport, ChiffrementExportId, EntiteExportId, ExportHistorique, FormatExportId, PerimetreExportId, StatutExport } from "@/types/administration-export";
import { BOUTON, BOUTON_ICONE, EnTeteSection, ETIQUETTE, empreinteCourte, formatDuree, formatNombre, formatTaille, SECTION, STATUTS_EXPORT, SURTITRE, TITRE_CARTE } from "./commun";
import { useT } from "@/i18n/client";

type Donnees = Pick<CentreExport, "perimetres" | "entites" | "formats" | "chiffrements" | "motifs" | "debitMoParMinute" | "conservationJours" | "historique" | "demandeurCourant" | "aujourdhui">;

const FILTRES_STATUT: { valeur: "" | StatutExport | "actifs"; libelle: string }[] = [
  { valeur: "", libelle: "Tous les statuts" },
  { valeur: "actifs", libelle: "En cours" },
  { valeur: "termine", libelle: "Terminés" },
  { valeur: "echec", libelle: "Échecs" },
  { valeur: "expire", libelle: "Expirés" },
];

const CHAMP = "h-input rounded-lg border border-outline-variant/70 bg-surface-container-lowest px-space-md text-body-sm text-on-surface focus:border-primary-container focus:outline-hidden";

/** Étape affichée pendant la progression simulée. */
function etape(progression: number) {
  if (progression < 45) return "Extraction des données";
  if (progression < 75) return "Chiffrement";
  if (progression < 100) return "Scellement et horodatage";
  return "Terminé";
}

/** Ajoute des jours à une date « jj/mm/aaaa ». */
function ajouterJours(date: string, jours: number) {
  const [j, m, a] = date.split("/").map(Number);
  const d = new Date(Date.UTC(a, m - 1, j + jours));
  return `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${d.getUTCFullYear()}`;
}

/** Empreinte SHA-256 réelle du manifeste simulé (repli déterministe si WebCrypto est indisponible). */
async function sha256(texte: string) {
  if (globalThis.crypto?.subtle) {
    const octets = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(texte));
    return Array.from(new Uint8Array(octets), (o) => o.toString(16).padStart(2, "0")).join("");
  }
  let h = 5381;
  let s = "";
  for (let i = 0; s.length < 64; i++) {
    h = (Math.imul(h, 33) ^ texte.charCodeAt(i % texte.length)) >>> 0;
    s += h.toString(16).padStart(8, "0");
  }
  return s.slice(0, 64);
}

/** Assistant d'export, historique des exports (progression simulée) et tiroir de détail. */
export function CentreExportVue({ donnees }: { donnees: Donnees }) {
  const trad = useT();
  const t = useT();
  const toast = useToast();
  const { perimetres, entites, formats, chiffrements, motifs, debitMoParMinute, conservationJours, demandeurCourant, aujourdhui } = donnees;
  const tousPerimetres = useMemo(() => perimetres.map((p) => p.id), [perimetres]);
  const toutesEntites = useMemo(() => entites.map((e) => e.id), [entites]);

  // Assistant
  const [complet, setComplet] = useState(false);
  const [selPerimetres, setSelPerimetres] = useState<PerimetreExportId[]>(["risques", "controles"]);
  const [selEntites, setSelEntites] = useState<EntiteExportId[]>(["senegal"]);
  const [format, setFormat] = useState<FormatExportId>("json");
  const [chiffrement, setChiffrement] = useState<ChiffrementExportId>("kms");
  const [motif, setMotif] = useState(motifs[0]);
  const [lancement, setLancement] = useState(false);

  const perimetresActifs = complet ? tousPerimetres : selPerimetres;
  const entitesActives = complet ? toutesEntites : selEntites;
  const formatChoisi = formats.find((f) => f.id === format) ?? formats[0];

  const estimation = useMemo(() => {
    let elements = 0;
    let mo = 0;
    for (const p of perimetres) {
      if (!perimetresActifs.includes(p.id)) continue;
      const n = entitesActives.reduce((s, e) => s + p.elements[e], 0);
      elements += n;
      mo += n * (p.moDonneesParElement * formatChoisi.facteurDonnees + p.moFichiersParElement * formatChoisi.facteurFichiers);
    }
    return { elements, mo, minutes: mo / debitMoParMinute };
  }, [perimetres, perimetresActifs, entitesActives, formatChoisi, debitMoParMinute]);

  const sensibles = perimetres.filter((p) => p.sensible && perimetresActifs.includes(p.id));
  const sansChiffrementInterdit = sensibles.length > 0 || format === "archive";
  const erreurChiffrement = chiffrement === "aucun" && sansChiffrementInterdit;
  const nonNatifs = formatChoisi.perimetresNatifs ? perimetres.filter((p) => perimetresActifs.includes(p.id) && !formatChoisi.perimetresNatifs?.includes(p.id)) : [];
  const valide = perimetresActifs.length > 0 && entitesActives.length > 0 && !erreurChiffrement;

  const basculer = <T,>(liste: T[], valeur: T) => (liste.includes(valeur) ? liste.filter((v) => v !== valeur) : [...liste, valeur]);

  // Historique
  const [exports, setExports] = useState<ExportHistorique[]>(donnees.historique);
  const [filtreStatut, setFiltreStatut] = useState<(typeof FILTRES_STATUT)[number]["valeur"]>("");
  const [recherche, setRecherche] = useState("");
  const [ouvert, setOuvert] = useState<string | null>(null);
  const exportsRef = useRef(exports);
  useEffect(() => {
    exportsRef.current = exports;
  });

  const actifs = exports.some((e) => e.statut === "en-file" || e.statut === "en-cours");
  useEffect(() => {
    if (!actifs) return;
    const minuterie = setInterval(() => {
      const termines: ExportHistorique[] = [];
      const suivants = exportsRef.current.map((e, i) => {
        if (e.statut === "en-file") return { ...e, statut: "en-cours" as const, progression: 3 };
        if (e.statut !== "en-cours") return e;
        const progression = Math.min(100, (e.progression ?? 0) + 6 + ((i + (e.progression ?? 0)) % 7) * 2);
        if (progression < 100) return { ...e, progression };
        const fini = { ...e, progression: 100, statut: "termine" as const, expiration: ajouterJours(aujourdhui, conservationJours) };
        termines.push(fini);
        return fini;
      });
      setExports(suivants);
      for (const e of termines) {
        toast({ title: t("Export {id} terminé", { id: e.id }), description: t("{v1} scellés, empreinte SHA-256 {v2}.", { v1: formatTaille(e.tailleMo), v2: empreinteCourte(e.sha256 ?? "") }) });
      }
    }, 700);
    return () => clearInterval(minuterie);
  }, [actifs, aujourdhui, conservationJours, toast]);

  const visibles = useMemo(() => {
    const terme = recherche.trim().toLowerCase();
    return exports.filter(
      (e) =>
        (!filtreStatut || (filtreStatut === "actifs" ? e.statut === "en-cours" || e.statut === "en-file" : e.statut === filtreStatut)) &&
        (!terme || `${e.id} ${e.demandeur} ${e.motif}`.toLowerCase().includes(terme)),
    );
  }, [exports, filtreStatut, recherche]);

  const lancer = async () => {
    if (!valide || lancement) return;
    setLancement(true);
    const numero = Math.max(...exports.filter((e) => e.id.startsWith("EXP-2025-")).map((e) => Number(e.id.slice(-4))), 0) + 1;
    const id = `EXP-2025-${String(numero).padStart(4, "0")}`;
    const maintenant = new Date();
    const heure = `${String(maintenant.getHours()).padStart(2, "0")}:${String(maintenant.getMinutes()).padStart(2, "0")}`;
    const empreinte = await sha256(JSON.stringify({ id, perimetresActifs, entitesActives, format, chiffrement, horodatage: maintenant.toISOString() }));
    const nouvel: ExportHistorique = {
      id,
      date: aujourdhui,
      heure,
      demandeur: demandeurCourant.nom,
      demandeurFonction: demandeurCourant.fonction,
      motif,
      perimetres: perimetresActifs,
      entites: entitesActives,
      format,
      chiffrement,
      tailleMo: Math.round(estimation.mo * 10) / 10,
      elements: estimation.elements,
      sha256: empreinte,
      statut: "en-file",
      progression: 0,
    };
    setExports((l) => [nouvel, ...l]);
    setFiltreStatut("");
    setRecherche("");
    setLancement(false);
    toast({
      title: t("Export {id} lancé", { id }),
      description: t("{v1} · {libelle} · {v3} estimés. Suivez sa progression dans l'historique.", {
        v1: complet ? "Export complet" : "Export partiel",
        libelle: formatChoisi.libelle,
        v3: formatTaille(estimation.mo),
      }),
      tone: "info",
    });
  };

  const telecharger = (e: ExportHistorique) => {
    if (e.statut === "termine") {
      toast({
        title: t("Téléchargement de {id}", { id: e.id }),
        description: t("{v1} · lien signé à usage unique, valable 15 minutes. Vérifiez l'empreinte {v2}.", { v1: formatTaille(e.tailleMo), v2: empreinteCourte(e.sha256 ?? "") }),
      });
    } else if (e.statut === "expire") {
      toast({
        title: t("Export {id} expiré", { id: e.id }),
        description: t("Les exports sont conservés {conservationJours} jours. Relancez-le depuis l'assistant.", { conservationJours }),
        tone: "warning",
      });
    } else if (e.statut === "echec") {
      toast({ title: t("Export {id} en échec", { id: e.id }), description: e.erreur ?? "Aucun fichier n'a été produit.", tone: "danger" });
    }
  };

  const copierEmpreinte = async (e: ExportHistorique) => {
    if (!e.sha256) return;
    try {
      await navigator.clipboard.writeText(e.sha256);
    } catch {
      // Presse-papiers indisponible : la notification suffit en démonstration.
    }
    toast({ title: t("Empreinte SHA-256 copiée"), description: `${e.id} · ${empreinteCourte(e.sha256)}`, tone: "info" });
  };

  const libelleEntites = (ids: EntiteExportId[]) => (ids.length === entites.length ? "Toutes les entités" : ids.map((id) => entites.find((e) => e.id === id)?.libelle ?? id).join(", "));
  const libellePerimetres = (ids: PerimetreExportId[]) => (ids.length === perimetres.length ? "Complet" : ids.map((id) => perimetres.find((p) => p.id === id)?.libelleCourt ?? id).join(" · "));
  const exportOuvert = exports.find((e) => e.id === ouvert) ?? null;

  return (
    <>
      {/* Assistant d'export */}
      <section id="assistant-export" className={cn(SECTION, "scroll-mt-20")}>
        <EnTeteSection
          icone="downloading"
          titre={t("Assistant d'export")}
          description={t("Composez un export complet du tenant ou un extrait ciblé ; le fichier est chiffré, scellé par empreinte SHA-256 et horodaté avant mise à disposition.")}
        >
          <div role="radiogroup" aria-label={t("Étendue de l'export")} className="flex shrink-0 rounded-lg border border-outline-variant/60 bg-surface-container-low p-0.5">
            {[
              { valeur: false, libelle: t("Export partiel"), icone: "filter_alt" },
              { valeur: true, libelle: t("Export complet"), icone: "select_all" },
            ].map((o) => (
              <button
                key={o.libelle}
                type="button"
                role="radio"
                aria-checked={complet === o.valeur}
                onClick={() => setComplet(o.valeur)}
                className={cn(
                  "flex items-center gap-1 rounded px-space-md py-1.5 font-label-md text-label-sm transition-colors",
                  complet === o.valeur ? "bg-primary-container font-semibold text-on-primary shadow-xs" : "text-on-surface-variant hover:text-on-surface",
                )}
              >
                <span className="material-symbols-outlined text-icon-sm">{o.icone}</span>
                {t(o.libelle)}
              </button>
            ))}
          </div>
        </EnTeteSection>

        <div className="grid grid-cols-1 gap-space-xl xl:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-space-lg xl:col-span-2">
            {/* Périmètres */}
            <fieldset className="flex flex-col gap-space-sm">
              <legend className={cn(SURTITRE, "mb-space-sm")}>{t("1. Périmètres")}</legend>
              <div className="grid grid-cols-1 gap-space-sm md:grid-cols-2 2xl:grid-cols-3">
                {perimetres.map((p) => {
                  const coche = perimetresActifs.includes(p.id);
                  const total = entitesActives.reduce((s, e) => s + p.elements[e], 0);
                  return (
                    <label
                      key={p.id}
                      className={cn(
                        "flex items-start gap-space-sm rounded-lg border p-space-md transition-colors",
                        coche ? "border-primary-container/40 bg-secondary-container/15" : "border-outline-variant/60 bg-surface-container-lowest hover:bg-surface-container-low/40",
                        complet ? "cursor-not-allowed" : "cursor-pointer",
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={coche}
                        disabled={complet}
                        onChange={() => setSelPerimetres((l) => basculer(l, p.id))}
                        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded-xs accent-primary-container disabled:cursor-not-allowed"
                      />
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-icon-sm text-primary-container">{p.icone}</span>
                          <span className={TITRE_CARTE}>{t(p.libelle)}</span>
                        </span>
                        <span className="font-caption text-caption text-on-surface-variant">{t(p.description)}</span>
                        <span className="mt-0.5 flex flex-wrap items-center gap-x-space-sm font-caption text-caption font-medium text-on-surface">
                          <span className="tabular">
                            {formatNombre(total)} {p.unite}
                          </span>
                          {p.sensible && (
                            <span className="flex items-center gap-0.5 text-tertiary">
                              <span className="material-symbols-outlined text-icon-xs">lock</span>
                              {t("Chiffrement requis")}
                            </span>
                          )}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Entités */}
            <fieldset className="flex flex-col gap-space-sm">
              <legend className={cn(SURTITRE, "mb-space-sm")}>{t("2. Entités")}</legend>
              <div className="flex flex-wrap gap-space-sm">
                {entites.map((e) => {
                  const coche = entitesActives.includes(e.id);
                  return (
                    <button
                      key={e.id}
                      type="button"
                      aria-pressed={coche}
                      disabled={complet}
                      onClick={() => setSelEntites((l) => basculer(l, e.id))}
                      className={cn(
                        "flex items-center gap-1.5 rounded-lg border px-space-md py-1.5 text-left transition-colors disabled:cursor-not-allowed",
                        coche
                          ? "border-primary-container bg-primary-container text-on-primary"
                          : "border-outline-variant/70 bg-surface-container-lowest text-on-surface hover:bg-surface-container-low",
                      )}
                    >
                      <span className="material-symbols-outlined text-icon-sm">{coche ? "check_box" : "check_box_outline_blank"}</span>
                      <span className="flex flex-col">
                        <span className="font-label-md text-label-sm font-semibold">{t(e.libelle)}</span>
                        <span className={cn("font-caption text-mini", coche ? "text-on-primary/80" : "text-on-surface-variant")}>{e.regulateur}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Format */}
            <fieldset className="flex flex-col gap-space-sm">
              <legend className={cn(SURTITRE, "mb-space-sm")}>{t("3. Format")}</legend>
              <div className="grid grid-cols-1 gap-space-sm sm:grid-cols-2 2xl:grid-cols-4">
                {formats.map((f) => (
                  <label
                    key={f.id}
                    className={cn(
                      "flex cursor-pointer flex-col gap-1 rounded-lg border p-space-md transition-colors",
                      format === f.id ? "border-primary-container bg-secondary-container/15 shadow-xs" : "border-outline-variant/60 bg-surface-container-lowest hover:bg-surface-container-low/40",
                    )}
                  >
                    <span className="flex items-center gap-space-sm">
                      <input type="radio" name="format-export" checked={format === f.id} onChange={() => setFormat(f.id)} className="h-4 w-4 shrink-0 cursor-pointer accent-primary-container" />
                      <span className="material-symbols-outlined text-icon-md text-primary-container">{f.icone}</span>
                      <span className={TITRE_CARTE}>{t(f.libelle)}</span>
                      <span className="ml-auto font-mono text-mini text-on-surface-variant">{f.extension}</span>
                    </span>
                    <span className="font-caption text-caption text-on-surface-variant">{t(f.description)}</span>
                  </label>
                ))}
              </div>
              {nonNatifs.length > 0 && (
                <p className="flex items-start gap-1.5 font-caption text-caption text-info">
                  <span className="material-symbols-outlined text-icon-sm">info</span>
                  {nonNatifs.map((p) => p.libelleCourt).join(", ")} {t(": hors taxonomie XBRL, joints en annexe CSV.")}
                </p>
              )}
            </fieldset>

            {/* Chiffrement et motif */}
            <div className="grid grid-cols-1 gap-space-md md:grid-cols-2">
              <div className="flex flex-col gap-1">
                <label htmlFor="chiffrement-export" className={SURTITRE}>
                  {t("4. Chiffrement")}
                </label>
                <select
                  id="chiffrement-export"
                  value={chiffrement}
                  onChange={(e) => setChiffrement(e.target.value as ChiffrementExportId)}
                  aria-invalid={erreurChiffrement}
                  className={cn(CHAMP, "w-full font-medium", erreurChiffrement && "border-error")}
                >
                  {chiffrements.map((c) => (
                    <option key={c.id} value={c.id} disabled={c.id === "aucun" && sansChiffrementInterdit}>
                      {t(c.libelle)}
                    </option>
                  ))}
                </select>
                <p className={cn("font-caption text-caption", erreurChiffrement ? "font-medium text-error" : "text-on-surface-variant")}>
                  {erreurChiffrement
                    ? `Chiffrement obligatoire : ${format === "archive" ? "archive scellée" : sensibles.map((p) => p.libelleCourt.toLowerCase()).join(" et ")} (PSSI Groupe).`
                    : chiffrements.find((c) => c.id === chiffrement)?.description}
                </p>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="motif-export" className={SURTITRE}>
                  {t("5. Motif (journalisé)")}
                </label>
                <select id="motif-export" value={motif} onChange={(e) => setMotif(e.target.value)} className={cn(CHAMP, "w-full font-medium")}>
                  {motifs.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <p className="font-caption text-caption text-on-surface-variant">{t("Inscrit au journal d'audit WORM avec l'identité du demandeur.")}</p>
              </div>
            </div>
          </div>

          {/* Récapitulatif et estimation */}
          <aside className="flex flex-col gap-space-md self-start rounded-lg border border-outline-variant/60 bg-surface-container-low/60 p-space-lg xl:sticky xl:top-20">
            <div className="flex items-center justify-between gap-space-sm">
              <span className={TITRE_CARTE}>{t("Estimation")}</span>
              <span className={cn(ETIQUETTE, complet ? "bg-primary-container text-on-primary" : "bg-surface-container-high text-on-surface-variant")}>
                {complet ? t("Export complet") : t("Export partiel")}
              </span>
            </div>
            <dl className="grid grid-cols-2 gap-space-sm">
              {[
                { libelle: t("Volume estimé"), valeur: formatTaille(estimation.mo) },
                { libelle: t("Éléments"), valeur: formatNombre(estimation.elements) },
                { libelle: t("Durée estimée"), valeur: estimation.elements ? formatDuree(estimation.minutes) : "–" },
                { libelle: t("Disponibilité"), valeur: `${conservationJours} jours` },
              ].map((k) => (
                <div key={k.libelle} className="flex flex-col rounded border border-outline-variant/40 bg-surface-container-lowest px-space-sm py-1.5">
                  <dt className="font-caption text-caption text-on-surface-variant">{t(k.libelle)}</dt>
                  <dd className="font-label-md text-label-md font-semibold text-on-surface tabular">{k.valeur}</dd>
                </div>
              ))}
            </dl>
            <ul className="flex flex-col gap-1 font-caption text-caption text-on-surface-variant">
              <li className="flex gap-1.5">
                <span className="material-symbols-outlined text-icon-sm text-primary-container">category</span>
                <span>{perimetresActifs.length ? libellePerimetres(perimetresActifs) : t("Aucun périmètre")}</span>
              </li>
              <li className="flex gap-1.5">
                <span className="material-symbols-outlined text-icon-sm text-primary-container">account_balance</span>
                <span>{entitesActives.length ? libelleEntites(entitesActives) : t("Aucune entité")}</span>
              </li>
              <li className="flex gap-1.5">
                <span className="material-symbols-outlined text-icon-sm text-primary-container">enhanced_encryption</span>
                <span>{t(chiffrements.find((c) => c.id === chiffrement)?.libelle)}</span>
              </li>
            </ul>
            {!valide && (
              <p role="alert" className="flex items-start gap-1.5 rounded border border-error/20 bg-error-container/30 p-space-sm font-caption text-caption text-on-error-container">
                <span className="material-symbols-outlined text-icon-sm">error</span>
                {perimetresActifs.length === 0
                  ? t("Sélectionnez au moins un périmètre.")
                  : entitesActives.length === 0
                    ? t("Sélectionnez au moins une entité.")
                    : t("Choisissez un chiffrement autorisé.")}
              </p>
            )}
            <button
              type="button"
              onClick={lancer}
              disabled={!valide || lancement}
              className="flex h-input items-center justify-center gap-space-xs rounded-lg bg-primary-container px-space-lg font-label-md text-label-sm font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-icon-md">rocket_launch</span>
              {t("Lancer l'export")}
            </button>
            <p className="font-caption text-caption text-on-surface-variant">{t("Demandé par {nom} · lancement notifié au RCCI et au CISO Groupe.", { nom: demandeurCourant.nom })}</p>
          </aside>
        </div>
      </section>

      {/* Historique */}
      <section className={SECTION}>
        <EnTeteSection
          icone="history"
          titre={t("Historique des exports")}
          badges={<span className={cn(ETIQUETTE, "bg-surface-container-high text-on-surface-variant tabular")}>{exports.length} exports</span>}
          description={t("Chaque fichier est scellé par empreinte SHA-256 et conservé chiffré pendant la durée de mise à disposition, puis détruit.")}
        >
          <div className="flex w-full flex-col gap-space-sm sm:flex-row md:w-auto">
            <div className="relative w-full sm:w-64">
              <span className="material-symbols-outlined pointer-events-none absolute top-2.5 left-space-sm text-icon-md text-on-surface-variant">search</span>
              <input
                type="search"
                aria-label={t("Rechercher un export")}
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                placeholder={t("Référence, demandeur, motif…")}
                className={cn(CHAMP, "w-full pl-8 placeholder:text-on-surface-variant")}
              />
            </div>
            <select aria-label={t("Filtrer par statut")} value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value as typeof filtreStatut)} className={cn(CHAMP, "font-medium")}>
              {FILTRES_STATUT.map((f) => (
                <option key={f.valeur} value={f.valeur}>
                  {t(f.libelle)}
                </option>
              ))}
            </select>
          </div>
        </EnTeteSection>

        <div className="overflow-hidden rounded-lg border border-outline-variant/60">
          <div className="overflow-x-auto">
            <table className="w-full min-w-220 border-collapse text-left">
              <thead>
                <tr className="h-10 border-b border-outline-variant/60 bg-surface-container-low font-caption text-caption tracking-wider text-on-surface-variant uppercase">
                  <th className="px-space-md py-2 font-semibold">{t("Export")}</th>
                  <th className="px-space-md py-2 font-semibold">{t("Demandeur")}</th>
                  <th className="px-space-md py-2 font-semibold">{t("Périmètre")}</th>
                  <th className="px-space-md py-2 text-right font-semibold">{t("Taille")}</th>
                  <th className="px-space-md py-2 font-semibold">{t("Empreinte SHA-256")}</th>
                  <th className="px-space-md py-2 font-semibold">{t("Statut")}</th>
                  <th className="px-space-md py-2 text-right font-semibold">
                    <span className="sr-only">{t("Actions")}</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/50 font-body-sm text-body-sm text-on-surface">
                {visibles.map((e) => {
                  const statut = STATUTS_EXPORT[e.statut];
                  const enCours = e.statut === "en-cours" || e.statut === "en-file";
                  const formatLigne = formats.find((f) => f.id === e.format);
                  return (
                    <tr
                      key={e.id}
                      onClick={() => setOuvert(e.id)}
                      className={cn("cursor-pointer align-top transition-colors hover:bg-surface-container-low/40", ouvert === e.id && "bg-secondary-container/15")}
                    >
                      <td className="px-space-md py-2.5">
                        <button type="button" onClick={() => setOuvert(e.id)} className="font-mono text-label-sm font-semibold text-primary-container hover:underline tabular">
                          {e.id}
                        </button>
                        <div className="font-caption text-caption text-on-surface-variant tabular">
                          {e.date} · {e.heure}
                        </div>
                      </td>
                      <td className="max-w-48 px-space-md py-2.5">
                        <div className="flex items-center gap-1 font-medium">
                          {e.planification && <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">event_repeat</span>}
                          {e.demandeur}
                        </div>
                        <div className="truncate font-caption text-caption text-on-surface-variant" title={e.demandeurFonction}>
                          {e.demandeurFonction}
                        </div>
                      </td>
                      <td className="max-w-64 px-space-md py-2.5">
                        <div className="flex flex-wrap items-center gap-1">
                          <span className="font-medium">{libellePerimetres(e.perimetres)}</span>
                          <span className="rounded bg-surface-container-high px-1.5 text-tiny font-semibold text-on-surface-variant">{t(formatLigne?.libelle)}</span>
                        </div>
                        <div className="truncate font-caption text-caption text-on-surface-variant" title={libelleEntites(e.entites)}>
                          {libelleEntites(e.entites)}
                        </div>
                      </td>
                      <td className="px-space-md py-2.5 text-right whitespace-nowrap tabular">
                        {e.statut === "echec" ? "–" : formatTaille(e.tailleMo)}
                        {e.elements > 0 && <div className="font-caption text-caption text-on-surface-variant">{t("{formatNombre} élém.", { formatNombre: formatNombre(e.elements) })}</div>}
                      </td>
                      <td className="px-space-md py-2.5">
                        {e.sha256 && e.statut !== "echec" && !enCours ? (
                          <button
                            type="button"
                            onClick={(ev) => {
                              ev.stopPropagation();
                              void copierEmpreinte(e);
                            }}
                            title={t("{sha256} · copier", { sha256: e.sha256 })}
                            className="flex items-center gap-1 font-mono text-caption text-on-surface hover:text-primary-container"
                          >
                            {empreinteCourte(e.sha256)}
                            <span className="material-symbols-outlined text-icon-xs text-on-surface-variant">content_copy</span>
                          </button>
                        ) : (
                          <span className="font-caption text-caption text-on-surface-variant">{enCours ? t("Calcul au scellement") : "–"}</span>
                        )}
                      </td>
                      <td className="min-w-40 px-space-md py-2.5">
                        <span className={cn(ETIQUETTE, statut.classes)}>
                          <span className={cn("material-symbols-outlined text-icon-xs", e.statut === "en-cours" && "animate-spin")}>{statut.icone}</span>
                          {t(statut.libelle)}
                        </span>
                        {enCours ? (
                          <div className="mt-1.5 flex flex-col gap-0.5">
                            <ProgressBar value={e.progression ?? 0} size="sm" label={t("Avancement de {id}", { id: e.id })} />
                            <span className="font-caption text-mini text-on-surface-variant tabular">
                              {etape(e.progression ?? 0)} · {e.progression ?? 0} %
                            </span>
                          </div>
                        ) : (
                          e.expiration && (
                            <div className="mt-1 font-caption text-mini text-on-surface-variant tabular">
                              {e.statut === "expire" ? t("Détruit le") : t("Disponible jusqu'au")} {e.expiration}
                            </div>
                          )
                        )}
                      </td>
                      <td className="px-space-md py-2.5 text-right">
                        <button
                          type="button"
                          disabled={enCours}
                          onClick={(ev) => {
                            ev.stopPropagation();
                            telecharger(e);
                          }}
                          aria-label={t("Télécharger {id}", { id: e.id })}
                          title={e.statut === "termine" ? t("Télécharger") : e.statut === "expire" ? t("Export expiré") : e.statut === "echec" ? t("Voir l'erreur") : t("En cours")}
                          className={cn(BOUTON_ICONE, "disabled:cursor-not-allowed disabled:opacity-40", e.statut === "termine" && "text-primary-container")}
                        >
                          <span className="material-symbols-outlined text-icon-md">{e.statut === "echec" ? "report" : e.statut === "expire" ? "file_download_off" : "download"}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {visibles.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-space-md py-space-xl text-center text-on-surface-variant">
                      {t("Aucun export ne correspond à ces critères.")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col justify-between gap-space-sm border-t border-outline-variant/50 bg-surface-container-low/50 px-space-md py-space-sm font-caption text-caption text-on-surface-variant sm:flex-row sm:items-center">
            <span>
              {visibles.length} export{visibles.length > 1 ? "s" : ""} {t("affiché")}
              {visibles.length > 1 ? "s" : ""} sur {exports.length}
            </span>
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-icon-sm text-primary-container">verified_user</span>
              {t("Téléchargements journalisés et soumis à MFA FIDO2.")}
            </span>
          </div>
        </div>
      </section>

      <Drawer
        open={exportOuvert !== null}
        onClose={() => setOuvert(null)}
        title={exportOuvert ? t("Export {id}", { id: exportOuvert.id }) : t("Export")}
        description={exportOuvert ? `${exportOuvert.motif} · ${exportOuvert.date} à ${exportOuvert.heure}` : undefined}
        footer={
          exportOuvert && (
            <>
              {exportOuvert.sha256 && exportOuvert.statut === "termine" && (
                <button type="button" onClick={() => void copierEmpreinte(exportOuvert)} className={BOUTON}>
                  <span className="material-symbols-outlined text-icon-md text-on-surface-variant">content_copy</span>
                  {trad("Copier l'empreinte")}
                </button>
              )}
              <button
                type="button"
                disabled={exportOuvert.statut !== "termine"}
                onClick={() => telecharger(exportOuvert)}
                className="flex h-9 items-center gap-space-xs rounded bg-primary-container px-space-md font-label-md text-label-sm font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-icon-md">download</span>
                {trad("Télécharger")}
              </button>
            </>
          )
        }
      >
        {exportOuvert && (
          <div className="flex flex-col gap-space-lg">
            <div className="flex flex-col gap-space-sm rounded-lg border border-outline-variant/50 bg-surface-container-low/40 p-space-md">
              <span className={cn(ETIQUETTE, "self-start", STATUTS_EXPORT[exportOuvert.statut].classes)}>
                <span className="material-symbols-outlined text-icon-xs">{STATUTS_EXPORT[exportOuvert.statut].icone}</span>
                {t(STATUTS_EXPORT[exportOuvert.statut].libelle)}
              </span>
              {(exportOuvert.statut === "en-cours" || exportOuvert.statut === "en-file") && (
                <>
                  <ProgressBar value={exportOuvert.progression ?? 0} label={t("Avancement")} />
                  <span className="font-caption text-caption text-on-surface-variant tabular">
                    {etape(exportOuvert.progression ?? 0)} · {exportOuvert.progression ?? 0} %
                  </span>
                </>
              )}
              {exportOuvert.erreur && <p className="font-body-sm text-body-sm text-error">{exportOuvert.erreur}</p>}
            </div>
            <dl className="grid grid-cols-1 gap-x-space-lg gap-y-space-md sm:grid-cols-2">
              {[
                { libelle: t("Demandeur"), valeur: `${exportOuvert.demandeur} · ${exportOuvert.demandeurFonction}` },
                { libelle: t("Périmètres"), valeur: exportOuvert.perimetres.map((id) => perimetres.find((p) => p.id === id)?.libelle).join(", ") },
                { libelle: t("Entités"), valeur: libelleEntites(exportOuvert.entites) },
                { libelle: t("Format"), valeur: `${formats.find((f) => f.id === exportOuvert.format)?.libelle} (${formats.find((f) => f.id === exportOuvert.format)?.extension})` },
                { libelle: t("Chiffrement"), valeur: chiffrements.find((c) => c.id === exportOuvert.chiffrement)?.libelle ?? "–" },
                {
                  libelle: t("Volume"),
                  valeur: exportOuvert.statut === "echec" ? "–" : t("{v1} · {v2} éléments", { v1: formatTaille(exportOuvert.tailleMo), v2: formatNombre(exportOuvert.elements) }),
                },
                {
                  libelle: exportOuvert.statut === "expire" ? t("Détruit le") : t("Disponible jusqu'au"),
                  valeur: exportOuvert.expiration ?? (exportOuvert.statut === "echec" ? "–" : t("{conservationJours} jours après scellement", { conservationJours })),
                },
                { libelle: t("Origine"), valeur: exportOuvert.planification ? t("Planification {planification}", { planification: exportOuvert.planification }) : t("Demande manuelle") },
              ].map((l) => (
                <div key={l.libelle} className="flex flex-col gap-0.5">
                  <dt className={SURTITRE}>{t(l.libelle)}</dt>
                  <dd className="font-body-sm text-body-sm text-on-surface tabular">{l.valeur}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-col gap-1">
              <span className={SURTITRE}>{t("Empreinte SHA-256 du manifeste")}</span>
              <code className="rounded border border-outline-variant/50 bg-surface-container-low px-space-sm py-1.5 font-mono text-caption break-all text-on-surface">
                {exportOuvert.sha256 && exportOuvert.statut !== "echec" && exportOuvert.statut !== "en-file" && exportOuvert.statut !== "en-cours"
                  ? exportOuvert.sha256
                  : "Calculée au scellement de l'archive"}
              </code>
            </div>
            <div className="flex flex-col gap-space-sm">
              <span className={SURTITRE}>{t("Chaîne de traçabilité")}</span>
              <ol className="flex flex-col gap-space-sm">
                {[
                  { icone: "person", texte: t("Demande enregistrée au journal WORM ({demandeur})", { demandeur: exportOuvert.demandeur }), fait: true },
                  { icone: "dataset", texte: t("Extraction des données et des pièces d'origine"), fait: (exportOuvert.progression ?? 100) >= 45 && exportOuvert.statut !== "echec" },
                  { icone: "enhanced_encryption", texte: t("Chiffrement et calcul des empreintes"), fait: (exportOuvert.progression ?? 100) >= 75 && exportOuvert.statut !== "echec" },
                  { icone: "verified", texte: t("Manifeste signé et horodaté (RFC 3161)"), fait: exportOuvert.statut === "termine" || exportOuvert.statut === "expire" },
                  { icone: "delete_forever", texte: t("Destruction à l'échéance de mise à disposition"), fait: exportOuvert.statut === "expire" },
                ].map((etapeTrace) => (
                  <li key={etapeTrace.texte} className="flex items-center gap-space-sm font-body-sm text-body-sm">
                    <span
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                        etapeTrace.fait ? "bg-secondary-fixed text-on-secondary-fixed-variant" : "bg-surface-container-high text-on-surface-variant",
                      )}
                    >
                      <span className="material-symbols-outlined text-icon-xs">{etapeTrace.fait ? "check" : etapeTrace.icone}</span>
                    </span>
                    <span className={etapeTrace.fait ? "text-on-surface" : "text-on-surface-variant"}>{t(etapeTrace.texte)}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </Drawer>
    </>
  );
}
