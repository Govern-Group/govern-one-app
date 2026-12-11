"use client";

import { useMemo, useState, type ReactNode } from "react";
import { ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { EspacePolitiques, Politique, StatutPolitique } from "@/types/gouvernance";
import { Anneau } from "./anneau";
import { useT } from "@/i18n/client";

const STATUTS: Record<StatutPolitique, { badge: string; point: string }> = {
  publiee: { badge: "bg-risk-faible text-risk-faible-fg", point: "bg-risk-faible-fg" },
  approbation: { badge: "bg-risk-modere text-risk-modere-fg", point: "bg-risk-modere-fg" },
  relecture: { badge: "bg-surface-container-high text-primary-container", point: "bg-primary-container" },
  brouillon: { badge: "bg-surface-container text-on-surface-variant", point: "bg-outline" },
};

const SELECT = "h-input cursor-pointer appearance-none rounded-lg bg-surface-container-low pr-8 pl-3 text-body-sm font-medium text-on-surface focus:bg-surface-container focus:outline-hidden";

function normaliser(texte: string) {
  return texte
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

/** Couleurs de la jauge d'attestation selon le seuil prudentiel (85 %). */
function tonAttestation(p: Politique, seuil: number) {
  if (p.statut === "brouillon" || p.attestation === 0) return { barre: "bg-outline-variant", texte: "font-medium text-on-surface-variant" };
  if (p.attestation >= seuil) return { barre: "rounded-full bg-secondary", texte: "font-semibold text-on-surface" };
  if (p.attestation >= 75) return { barre: "rounded-full bg-risk-modere-fg", texte: "font-semibold text-on-surface" };
  return { barre: "rounded-full bg-risk-eleve-fg", texte: "font-semibold text-risk-eleve-fg" };
}

function BadgeStatut({ statut, libelle }: { statut: StatutPolitique; libelle: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded px-2 py-0.5 text-mini font-semibold", STATUTS[statut].badge)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", STATUTS[statut].point)} />
      {libelle}
    </span>
  );
}

function SelectFiltre({ value, onChange, label, children }: { value: string; onChange: (v: string) => void; label: string; children: ReactNode }) {
  return (
    <div className="relative">
      <select aria-label={label} className={SELECT} value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
      <span className="material-symbols-outlined pointer-events-none absolute top-2.5 right-2 text-icon-md text-on-surface-variant">expand_more</span>
    </div>
  );
}

function PanneauPolitique({ politique, seuil }: { politique: Politique; seuil: number }) {
  const t = useT();
  const d = politique.detail;
  const signes = d.attestation.directions.reduce((s, x) => s + x.signes, 0);
  const total = d.attestation.directions.reduce((s, x) => s + x.total, 0);
  const taux = total ? (signes / total) * 100 : 0;
  const retardataires = total - signes;
  return (
    <div className="flex flex-col space-y-space-lg rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div>
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="rounded bg-primary-fixed px-2 py-0.5 font-mono text-label-sm font-semibold text-primary">{politique.code}</span>
            <span className="font-mono text-caption text-on-surface-variant">{politique.version}</span>
          </div>
          <BadgeStatut statut={politique.statut} libelle={d.statutDetail} />
        </div>
        <h2 className="font-headline-sm text-headline-sm leading-snug font-semibold text-on-surface">{t(politique.titre)}</h2>
        <p className="mt-1 font-caption text-caption text-on-surface-variant">{t(d.description)}</p>
      </div>

      <div className="grid grid-cols-2 gap-space-sm pt-space-xs">
        <ToastButton
          toast={t("Ouverture du document")}
          toastDescription={`${politique.code} ${politique.version} (PDF)`}
          toastTone="info"
          className="flex h-9 items-center justify-center gap-space-xs rounded-lg bg-surface-container-low px-space-sm font-label-md text-label-sm font-medium text-on-surface transition-colors hover:bg-surface-container"
        >
          <span className="material-symbols-outlined text-icon-sm text-primary">visibility</span>
          <span>{t("Consulter (PDF)")}</span>
        </ToastButton>
        <ToastButton
          toast={t("Historique des versions")}
          toastDescription={`${politique.code} : ${d.versions.replace("Versions ", "")}`}
          toastTone="info"
          className="flex h-9 items-center justify-center gap-space-xs rounded-lg bg-surface-container-low px-space-sm font-label-md text-label-sm font-medium text-on-surface transition-colors hover:bg-surface-container"
        >
          <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">history</span>
          <span>{d.versions}</span>
        </ToastButton>
      </div>

      <div className="border-t border-surface-container pt-space-md">
        <div className="mb-space-md flex items-center justify-between">
          <span className="font-caption text-caption font-semibold tracking-wider text-on-surface-variant uppercase">{t("Circuit de validation collégiale")}</span>
          <span className="font-caption text-caption font-medium text-secondary">
            {politique.statut === "publiee" ? t("Circuit achevé") : t("Étape {etapeCourante} sur {length}", { etapeCourante: d.etapeCourante, length: d.circuit.length })}
          </span>
        </div>
        <div className="relative space-y-space-md pl-6 before:absolute before:top-2 before:bottom-2 before:left-2 before:w-0.5 before:bg-surface-container">
          {d.circuit.map((e) => (
            <div key={e.titre} className={cn("relative flex flex-col text-body-sm", e.etat === "a-venir" && "opacity-60")}>
              <div
                className={cn(
                  "absolute top-0.5 -left-6.75 flex h-4 w-4 items-center justify-center rounded-full",
                  e.etat === "fait" && "bg-secondary text-on-secondary",
                  e.etat === "en-cours" && "bg-risk-modere-fg text-on-secondary ring-4 ring-risk-modere",
                  e.etat === "a-venir" && "bg-surface-container text-on-surface-variant",
                )}
              >
                <span className={cn("material-symbols-outlined text-icon-2xs", e.etat === "fait" && "font-bold")}>{e.etat === "fait" ? "check" : e.etat === "en-cours" ? "edit" : "schedule"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className={cn("text-label-sm font-semibold", e.etat === "en-cours" ? "text-risk-modere-fg" : "text-on-surface")}>{t(e.titre)}</span>
                {e.etat === "en-cours" ? (
                  <span className="rounded bg-risk-modere px-1.5 text-tiny font-semibold text-risk-modere-fg">{e.date}</span>
                ) : (
                  <span className="tabular font-mono text-caption text-on-surface-variant">{e.date}</span>
                )}
              </div>
              <span className={cn("text-caption", e.etat === "en-cours" ? "mt-0.5 font-medium text-on-surface" : "text-on-surface-variant")}>{e.commentaire}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-surface-container pt-space-md">
        <div className="mb-space-sm flex items-center justify-between">
          <span className="font-caption text-caption font-semibold tracking-wider text-on-surface-variant uppercase">
            {t("Attestation de respect ({version})", { version: d.attestation.version })}
          </span>
          <span className="tabular font-mono text-caption font-semibold text-on-surface">
            {signes} / {total} signés
          </span>
        </div>
        <div className="flex items-center gap-space-lg rounded-lg bg-surface-container-low p-space-md">
          <Anneau valeur={taux} className="h-16 w-16" libelleClassName="font-mono text-label-sm font-bold text-primary" />
          <div className="flex flex-col space-y-1 font-caption text-caption">
            <span className="font-semibold text-on-surface">{d.attestation.campagne}</span>
            <span className="text-on-surface-variant">{d.attestation.mention}</span>
            <span className="flex items-center gap-1 font-medium text-secondary">
              <span className="material-symbols-outlined text-icon-xs">format_image_left</span>
              {t("Preuve opposable activée")}
            </span>
          </div>
        </div>
        <div className="mt-space-md space-y-space-xs">
          {d.attestation.directions.map((x) => {
            const pct = x.total ? Math.round((x.signes / x.total) * 100) : 0;
            const sousSeuil = pct < seuil;
            return (
              <div key={x.direction}>
                <div className="mb-0.5 flex justify-between font-caption text-caption text-on-surface">
                  <span className={cn(sousSeuil && "font-medium text-risk-eleve-fg")}>{x.direction}</span>
                  <span className={cn("tabular font-mono font-semibold", sousSeuil && "text-risk-eleve-fg")}>
                    {pct} % ({x.signes}/{x.total})
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded bg-surface-container">
                  <div className={cn("h-full", sousSeuil ? "bg-risk-eleve" : "bg-secondary")} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-space-md">
          <ToastButton
            toast={t("Relance envoyée")}
            toastDescription={t("{retardataires} collaborateurs relancés pour l'attestation de {code}.", { retardataires, code: politique.code })}
            disabled={retardataires === 0}
            className="flex h-9 w-full items-center justify-center gap-space-xs rounded-lg bg-surface-container-high font-label-md text-label-sm font-semibold text-on-surface transition-colors hover:bg-surface-container disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-icon-sm text-error">send_and_archive</span>
            <span>{t("Relancer les {retardataires} retardataires", { retardataires })}</span>
          </ToastButton>
        </div>
      </div>

      <div className="border-t border-surface-container pt-space-md">
        <span className="mb-space-sm block font-caption text-caption font-semibold tracking-wider text-on-surface-variant uppercase">{t("Exigences réglementaires liées")}</span>
        <div className="space-y-space-xs">
          {d.exigences.map((x) => (
            <div key={x.titre} className="flex items-start gap-space-sm rounded-lg bg-surface-container-low p-2.5">
              <span className={cn("material-symbols-outlined mt-0.5 shrink-0 text-icon-md", x.iconeTon === "primary" ? "text-primary" : "text-secondary")}>{x.icone}</span>
              <div className="flex flex-col font-caption text-caption">
                <span className="font-semibold text-on-surface">{t(x.titre)}</span>
                <span className="text-on-surface-variant">{x.detail}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Tableau filtrable des politiques et panneau de la politique sélectionnée. */
export function EspacePolitiquesClient({ espace }: { espace: EspacePolitiques }) {
  const t = useT();
  const [recherche, setRecherche] = useState("");
  const [categorie, setCategorie] = useState("");
  const [statut, setStatut] = useState("");
  const [perimetre, setPerimetre] = useState("tous");
  const [page, setPage] = useState(1);
  const [code, setCode] = useState(espace.politiqueActiveCode);
  const seuil = espace.kpis.attestation.seuil;

  const filtrees = useMemo(() => {
    const q = normaliser(recherche.trim());
    return espace.politiques.filter(
      (p) =>
        (!q || normaliser(`${p.code} ${p.titre} ${p.sponsor}`).includes(q)) &&
        (!categorie || p.categorie === categorie) &&
        (!statut || p.statut === statut) &&
        (perimetre === "tous" || (perimetre === "groupe" ? p.portee === "groupe" : p.portee !== "senegal")),
    );
  }, [espace.politiques, recherche, categorie, statut, perimetre]);

  const pages = Math.max(1, Math.ceil(filtrees.length / espace.parPage));
  const pageCourante = Math.min(page, pages);
  const lignes = filtrees.slice((pageCourante - 1) * espace.parPage, pageCourante * espace.parPage);
  // Pagination compacte de la maquette : page courante et page voisine.
  const numeros = pages === 1 ? [1] : pageCourante < pages ? [pageCourante, pageCourante + 1] : [pageCourante - 1, pageCourante];
  const selection = espace.politiques.find((p) => p.code === code) ?? espace.politiques[0];
  const libelleCategorie = (id: string) => espace.categories.find((c) => c.id === id)?.etiquette ?? id;
  const libelleStatut = (id: StatutPolitique) => espace.statuts.find((s) => s.id === id)?.libelle ?? id;

  const filtrer =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v);
      setPage(1);
    };

  return (
    <div className="grid grid-cols-1 items-start gap-space-xl lg:grid-cols-12">
      <div className="flex flex-col gap-space-xl lg:col-span-7 xl:col-span-8">
        <div className="flex flex-col items-center justify-between gap-space-md rounded-xl bg-surface-container-lowest p-space-xl shadow-xs sm:flex-row">
          <div className="relative w-full sm:w-72">
            <span className="material-symbols-outlined absolute top-2.5 left-3 text-icon-md text-on-surface-variant">search</span>
            <input
              className="h-input w-full rounded-lg bg-surface-container-low pr-space-md pl-9 text-body-sm text-on-surface transition-all placeholder:text-on-surface-variant focus:bg-surface-container-lowest focus:outline-hidden"
              placeholder={t("Filtrer code, mot-clé, sponsor...")}
              type="text"
              aria-label={t("Filtrer les politiques")}
              value={recherche}
              onChange={(e) => filtrer(setRecherche)(e.target.value)}
            />
          </div>
          <div className="flex w-full items-center gap-space-sm overflow-x-auto pb-1 sm:w-auto sm:pb-0">
            <SelectFiltre label={t("Catégorie")} value={categorie} onChange={filtrer(setCategorie)}>
              <option value="">{t("Toutes catégories ({length})", { length: espace.categories.length })}</option>
              {espace.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.option}
                </option>
              ))}
            </SelectFiltre>
            <SelectFiltre label={t("Statut")} value={statut} onChange={filtrer(setStatut)}>
              <option value="">{t("Tous statuts")}</option>
              {espace.statuts.map((s) => (
                <option key={s.id} value={s.id}>
                  {t(s.libelle)}
                </option>
              ))}
            </SelectFiltre>
            <SelectFiltre label={t("Périmètre")} value={perimetre} onChange={filtrer(setPerimetre)}>
              {espace.perimetres.map((p) => (
                <option key={p.id} value={p.id}>
                  {t(p.libelle)}
                </option>
              ))}
            </SelectFiltre>
            <button
              type="button"
              title={t("Réinitialiser filtres")}
              aria-label={t("Réinitialiser filtres")}
              onClick={() => {
                setRecherche("");
                setCategorie("");
                setStatut("");
                setPerimetre("tous");
                setPage(1);
              }}
              className="flex h-input w-input shrink-0 items-center justify-center rounded-lg bg-surface-container-low text-on-surface-variant transition-colors hover:bg-surface-container"
            >
              <span className="material-symbols-outlined text-icon-md">filter_alt_off</span>
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl bg-surface-container-lowest shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-surface-container-low/70 font-caption text-caption tracking-wider text-on-surface-variant uppercase">
                  <th className="px-space-md py-3 font-semibold">{t("Code & Titre")}</th>
                  <th className="px-space-md py-3 font-semibold">{t("Catégorie")}</th>
                  <th className="px-space-sm py-3 font-semibold">{t("Ver.")}</th>
                  <th className="px-space-md py-3 font-semibold">{t("Sponsor / Propriétaire")}</th>
                  <th className="px-space-md py-3 font-semibold">{t("Statut")}</th>
                  <th className="px-space-md py-3 font-semibold">{t("Prochaine revue")}</th>
                  <th className="px-space-md py-3 text-right font-semibold">{t("Attestation")}</th>
                  <th className="w-10 py-3 pr-space-md pl-space-xs text-center font-semibold">
                    <span className="sr-only">{t("Actions")}</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container font-body-sm text-body-sm">
                {lignes.map((p) => {
                  const active = p.code === selection.code;
                  const ton = tonAttestation(p, seuil);
                  return (
                    <tr
                      key={p.code}
                      tabIndex={0}
                      aria-selected={active}
                      onClick={() => setCode(p.code)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setCode(p.code);
                        }
                      }}
                      className={cn("cursor-pointer transition-colors", active ? "relative bg-surface-container-low" : "group hover:bg-surface-container-low/50")}
                    >
                      <td className={cn("px-space-md py-3.5", active && "relative")}>
                        {active && <div className="absolute top-0 bottom-0 left-0 w-1 bg-primary-container" />}
                        <div className="flex flex-col">
                          {active ? (
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-caption font-semibold text-primary-container">{p.code}</span>
                              <span className="rounded bg-primary px-1.5 text-micro font-bold tracking-tight text-on-primary uppercase">{t("Sélectionné")}</span>
                            </div>
                          ) : (
                            <span className="font-mono text-caption font-medium text-on-surface-variant">{p.code}</span>
                          )}
                          <span className={cn("font-label-md text-label-sm font-semibold", active ? "text-primary" : "text-on-surface transition-colors group-hover:text-primary")}>{t(p.titre)}</span>
                        </div>
                      </td>
                      <td className="px-space-md py-3.5 whitespace-nowrap text-on-surface-variant">
                        <span className="rounded bg-surface-container px-2 py-0.5 font-caption text-caption font-medium text-on-surface-variant">{libelleCategorie(p.categorie)}</span>
                      </td>
                      <td className="px-space-sm py-3.5 font-mono text-caption font-medium text-on-surface">{p.version}</td>
                      <td className="px-space-md py-3.5 text-on-surface-variant">{p.sponsor}</td>
                      <td className="px-space-md py-3.5 whitespace-nowrap">
                        <BadgeStatut statut={p.statut} libelle={libelleStatut(p.statut)} />
                      </td>
                      <td className={cn("px-space-md py-3.5 font-mono text-caption whitespace-nowrap", p.revueProche ? "font-semibold text-risk-eleve-fg" : "text-on-surface")}>{p.prochaineRevue}</td>
                      <td className="px-space-md py-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-surface-container">
                            <div className={cn("h-full", ton.barre)} style={{ width: `${p.attestation}%` }} />
                          </div>
                          <span className={cn("font-mono text-caption", ton.texte)}>{p.attestation} %</span>
                        </div>
                      </td>
                      <td className={cn("py-3.5 pr-space-md pl-space-xs text-center", active ? "text-primary-container" : "text-on-surface-variant")}>
                        <span className={cn("material-symbols-outlined text-icon-md", !active && "hover:text-on-surface")}>{active ? "arrow_right_alt" : "more_vert"}</span>
                      </td>
                    </tr>
                  );
                })}
                {lignes.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-space-md py-space-xl text-center text-on-surface-variant">
                      {t("Aucune politique ne correspond aux filtres.")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between bg-surface-container-low/50 px-space-md py-space-sm font-caption text-caption text-on-surface-variant">
            <span>
              {t("Affichage de")} <strong>{lignes.length}</strong> {t("politiques sur")} <strong>{filtrees.length}</strong> {t("au total")}
            </span>
            <div className="flex items-center gap-space-xs">
              <button
                type="button"
                disabled={pageCourante === 1}
                onClick={() => setPage(pageCourante - 1)}
                className="rounded bg-surface-container-lowest px-2 py-1 font-medium text-on-surface hover:bg-surface-container disabled:opacity-40"
              >
                {t("Précédent")}
              </button>
              {numeros.map((n) =>
                n === pageCourante ? (
                  <span key={n} aria-current="page" className="rounded bg-primary px-2 py-1 font-semibold text-on-primary">
                    {n}
                  </span>
                ) : (
                  <button key={n} type="button" onClick={() => setPage(n)} className="rounded bg-surface-container-lowest px-2 py-1 font-medium text-on-surface hover:bg-surface-container">
                    {n}
                  </button>
                ),
              )}
              <button
                type="button"
                disabled={pageCourante === pages}
                onClick={() => setPage(pageCourante + 1)}
                className="rounded bg-surface-container-lowest px-2 py-1 font-medium text-on-surface hover:bg-surface-container disabled:opacity-40"
              >
                {t("Suivant")}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-space-xl lg:col-span-5 xl:col-span-4">
        <PanneauPolitique key={selection.code} politique={selection} seuil={seuil} />
      </div>
    </div>
  );
}
