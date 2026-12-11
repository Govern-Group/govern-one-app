"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Drawer, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { ColonneKanban, PrioriteRecommandation, Recommandation, StatutRecommandation } from "@/types/audits";
import { useT } from "@/i18n/client";

const PRIORITE: Record<PrioriteRecommandation, { libelle: string; classe: string; rang: number }> = {
  critique: { libelle: "Critique", classe: "bg-error text-on-primary", rang: 0 },
  elevee: { libelle: "Élevée", classe: "bg-risk-eleve text-risk-eleve-fg", rang: 1 },
  moderee: { libelle: "Modérée", classe: "bg-risk-modere text-risk-modere-fg", rang: 2 },
};

const COMPTEUR_COLONNE: Record<StatutRecommandation, string> = {
  "a-lancer": "bg-surface-container-high text-on-surface-variant",
  "en-cours": "bg-primary-container text-on-primary",
  "a-verifier": "bg-risk-modere text-risk-modere-fg",
  cloturee: "bg-risk-faible text-risk-faible-fg",
};

const TON_PIED = { primary: "font-semibold text-primary", secondary: "text-secondary font-bold", "on-surface": "font-semibold text-on-surface", warning: "text-warning font-semibold" } as const;

const ENTITES = [
  { id: "senegal", libelle: "Sénégal UEMOA" },
  { id: "cote-ivoire", libelle: "Côte d'Ivoire UEMOA" },
  { id: "cameroun", libelle: "Cameroun CEMAC" },
  { id: "paris", libelle: "Bureau Paris" },
] as const;

const BADGE = "px-2 py-0.5 rounded font-caption text-tiny font-bold";
const CODE = "font-caption text-caption font-semibold px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant tabular";
const PIED = "flex items-center justify-between font-caption text-caption text-on-surface-variant";
const CARTE = "bg-surface-container-lowest p-space-md rounded shadow-xs hover:shadow-md transition-shadow flex flex-col space-y-space-xs";
const CIBLE = "scroll-mt-24 target:ring-2 target:ring-primary-container cursor-pointer text-left";

function Badge({ r }: { r: Recommandation }) {
  const tr = useT();
  return <span className={cn(BADGE, PRIORITE[r.priorite].classe)}>{tr(PRIORITE[r.priorite].libelle)}</span>;
}

/** Contenu d'une carte selon sa colonne et son état. */
function Carte({ r, onOuvrir, onValider }: { r: Recommandation; onOuvrir: () => void; onValider: () => void }) {
  const tr = useT();
  const ouvrir = { id: r.id, role: "button", tabIndex: 0, onClick: onOuvrir, onKeyDown: (e: React.KeyboardEvent) => e.key === "Enter" && onOuvrir() };
  const titre = (gras = false, extra?: string) => <h4 className={cn("font-label-sm text-label-sm text-on-surface leading-snug", gras ? "font-bold" : "font-semibold", extra)}>{tr(r.titre)}</h4>;

  if (r.retard?.critique) {
    return (
      <div {...ouvrir} className={cn("bg-danger-tint p-space-md rounded shadow-xs flex flex-col space-y-space-xs", CIBLE)}>
        <div className="flex items-center justify-between">
          <span className="font-caption text-caption font-bold px-1.5 py-0.5 rounded bg-surface-container-lowest text-error tabular">{r.id}</span>
          <span className={cn(BADGE, "bg-danger text-on-primary uppercase tracking-wider animate-pulse")}>{tr("Retard critique (J+{jours})", { jours: r.retard.jours })}</span>
        </div>
        <div className="font-caption text-mini text-error font-bold uppercase tracking-tight flex items-center gap-1">
          <span className="material-symbols-outlined text-icon-xs">account_balance</span>
          {r.source}
        </div>
        {titre(true)}
        <div className="space-y-1">
          <div className="flex items-center justify-between font-caption text-mini text-error font-semibold">
            <span>{tr("Éch. {echeance}", { echeance: r.echeance })}</span>
            <span>{tr("Avancement : {avancement} %", { avancement: r.avancement })}</span>
          </div>
          <div className="w-full bg-danger-line rounded-full h-1.5 overflow-hidden">
            <div className="bg-error h-1.5 rounded-full" style={{ width: `${r.avancement}%` }} />
          </div>
        </div>
        {r.alerte && (
          <div className="p-1.5 rounded bg-surface-container-lowest text-error font-caption text-mini leading-tight">
            <strong>{tr("Alerte :")}</strong> {r.alerte}
          </div>
        )}
        <div className={cn(PIED, "pt-1")}>
          <span className="font-medium text-on-surface">{r.porteur}</span>
          <span className={cn("px-1.5 py-0.5 rounded font-caption text-tiny font-bold", PRIORITE[r.priorite].classe)}>{tr(PRIORITE[r.priorite].libelle)}</span>
        </div>
      </div>
    );
  }

  if (r.retard) {
    return (
      <div {...ouvrir} className={cn("bg-danger-tint p-space-md rounded shadow-xs flex flex-col space-y-space-xs", CIBLE)}>
        <div className="flex items-center justify-between">
          <span className="font-caption text-caption font-semibold px-1.5 py-0.5 rounded bg-surface-container-lowest text-error tabular">{r.id}</span>
          <span className={cn(BADGE, "bg-error text-on-primary")}>{tr("En retard (J+{jours})", { jours: r.retard.jours })}</span>
        </div>
        <div className="font-caption text-mini text-primary font-medium">{r.source}</div>
        {titre()}
        <Avancement r={r} barre="bg-error" valeur="font-bold text-on-surface" />
        <div className={cn(PIED, "pt-1")}>
          <span>{r.porteur}</span>
          <span className={cn("px-1.5 py-0.5 rounded font-caption text-tiny font-bold", PRIORITE[r.priorite].classe)}>{tr(PRIORITE[r.priorite].libelle)}</span>
        </div>
      </div>
    );
  }

  const cloturee = r.statut === "cloturee";
  return (
    <div {...ouvrir} className={cn(CARTE, cloturee && "opacity-95", CIBLE)}>
      <div className="flex items-center justify-between">
        <span className={CODE}>{r.id}</span>
        {cloturee ? <span className={cn(BADGE, "bg-risk-faible text-risk-faible-fg")}>{tr("Conforme")}</span> : <Badge r={r} />}
      </div>
      <div className={cn("font-caption text-mini font-medium", cloturee ? "text-on-surface-variant" : "text-primary", r.statut === "a-lancer" && "tracking-tight")}>{r.source}</div>
      {titre(false, cloturee ? tr("line-through text-on-surface-variant/80") : undefined)}

      {r.statut === "a-lancer" && r.preuveAttendue && (
        <div className="text-caption text-on-surface-variant bg-surface-container-low p-1.5 rounded">
          <span className="font-semibold text-on-surface">{tr("Preuve attendue :")}</span> {r.preuveAttendue}
        </div>
      )}
      {r.statut === "en-cours" && <Avancement r={r} barre="bg-primary" valeur="font-semibold text-primary" />}
      {r.preuvesDeposees && (
        <>
          <div className="p-2 rounded bg-surface-container-low space-y-1">
            <div className="flex items-center gap-1 text-primary font-label-sm text-small font-semibold">
              <span className="material-symbols-outlined text-icon-sm">attach_file</span>
              <span>{tr("{nombre} Preuves déposées ({date})", { nombre: r.preuvesDeposees.nombre, date: r.preuvesDeposees.date })}</span>
            </div>
            <p className="font-caption text-mini text-on-surface-variant leading-tight">{tr(r.preuvesDeposees.description)}</p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onValider();
            }}
            className="w-full h-8 mt-1 rounded bg-secondary text-on-secondary hover:bg-secondary/90 transition-colors font-label-sm text-small font-medium flex items-center justify-center gap-1.5 shadow-xs"
          >
            <span className="material-symbols-outlined text-icon-sm">verified</span>
            <span>{tr("Examiner la preuve & Valider")}</span>
          </button>
        </>
      )}
      {r.fichier && (
        <div className="text-caption text-on-surface-variant bg-surface-container-low p-1.5 rounded flex items-center gap-1.5">
          <span className="material-symbols-outlined text-icon-sm text-secondary">description</span>
          <span className="truncate">{r.fichier}</span>
        </div>
      )}
      {r.sceau && (
        <div className="p-1.5 rounded bg-risk-faible/30 text-risk-faible-fg font-caption text-mini flex items-center gap-1">
          <span className="material-symbols-outlined text-icon-sm">lock</span>
          <span>{r.sceau}</span>
        </div>
      )}

      {r.pied ? (
        <div className={cn(PIED, r.fichier || r.sceau || r.preuvesDeposees ? "pt-1" : "pt-2")}>
          <span>{r.pied.gauche}</span>
          <span className={TON_PIED[r.pied.ton]}>{r.pied.droite}</span>
        </div>
      ) : r.statut === "en-cours" ? (
        <div className={cn(PIED, "pt-1")}>
          <span>{r.porteur}</span>
          <span className="text-secondary font-medium">{tr("En délai")}</span>
        </div>
      ) : (
        <div className={cn(PIED, r.preuveAttendue ? "pt-1" : "pt-2")}>
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-icon-xs">person</span>
            {r.porteur}
          </span>
          <span className="font-semibold text-on-surface">{r.echeance}</span>
        </div>
      )}
    </div>
  );
}

function Avancement({ r, barre, valeur }: { r: Recommandation; barre: string; valeur: string }) {
  const tr = useT();
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between font-caption text-mini text-on-surface-variant">
        <span>{tr("Éch. {echeance}", { echeance: r.echeance })}</span>
        <span className={cn(valeur, "tabular")}>{r.avancement}&nbsp;%</span>
      </div>
      <div className="w-full bg-surface-container rounded-full h-1.5 overflow-hidden">
        <div className={cn(barre, "h-1.5 rounded-full")} style={{ width: `${r.avancement}%` }} />
      </div>
    </div>
  );
}

/** Liste déroulante compacte de la barre de filtres. */
function Filtre<T extends string>({ libelle, valeur, options, onChange }: { libelle: string; valeur: T; options: { id: T; libelle: string }[]; onChange: (v: T) => void }) {
  const tr = useT();
  const [ouvert, setOuvert] = useState(false);
  const courant = options.find((o) => o.id === valeur)?.libelle;
  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={ouvert}
        onClick={() => setOuvert((o) => !o)}
        className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container-low text-on-surface text-label-sm font-medium hover:bg-surface-container transition-colors"
      >
        <span className="font-caption text-caption uppercase text-on-surface-variant">{libelle}&nbsp;:</span>
        <span className="font-semibold text-primary">{courant}</span>
        <span className="material-symbols-outlined text-outline text-icon-sm">expand_more</span>
      </button>
      {ouvert && (
        <>
          <button type="button" aria-label={tr("Fermer la liste")} className="fixed inset-0 z-10 cursor-default" onClick={() => setOuvert(false)} />
          <ul role="listbox" className="absolute left-0 top-8 z-20 min-w-full w-max max-w-72 rounded-lg border border-line bg-surface-container-lowest py-1 shadow-popover">
            {options.map((o) => (
              <li key={o.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={o.id === valeur}
                  onClick={() => {
                    onChange(o.id);
                    setOuvert(false);
                  }}
                  className={cn("w-full px-3 py-1.5 text-left font-body-sm text-body-sm hover:bg-surface-container-low", o.id === valeur ? "font-semibold text-primary" : "text-on-surface")}
                >
                  {tr(o.libelle)}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

const rang = (r: Recommandation) => (r.retard ? (r.retard.critique ? -2 : -1) : PRIORITE[r.priorite].rang);

/** Tableau Kanban de suivi des recommandations : filtres, recherche, validation des preuves et fiche détaillée. */
export function KanbanRecommandations({ colonnes, recommandations, missionsActives }: { colonnes: ColonneKanban[]; recommandations: Recommandation[]; missionsActives: number }) {
  const tr = useT();
  const toast = useToast();
  const [liste, setListe] = useState(recommandations);
  const [recherche, setRecherche] = useState("");
  const [mission, setMission] = useState("toutes");
  const [priorite, setPriorite] = useState<"tous" | PrioriteRecommandation>("tous");
  const [entite, setEntite] = useState<(typeof ENTITES)[number]["id"]>("senegal");
  const [selection, setSelection] = useState<Recommandation | null>(null);

  const sources = useMemo(() => [...new Set(recommandations.map((r) => r.source))], [recommandations]);
  const filtreActif = recherche.trim() !== "" || mission !== "toutes" || priorite !== "tous" || entite !== "senegal";
  const q = recherche.trim().toLowerCase();
  const visibles = liste.filter(
    (r) =>
      r.filiale === entite &&
      (mission === "toutes" || r.source === mission) &&
      (priorite === "tous" || r.priorite === priorite) &&
      (!q || [r.id, r.titre, r.porteur, r.source].some((t) => t.toLowerCase().includes(q))),
  );
  const deplacees = liste.filter((r, i) => r.statut !== recommandations[i].statut);

  const valider = (r: Recommandation) => {
    setListe((l) => l.map((x) => (x.id === r.id ? { ...x, statut: "cloturee", preuvesDeposees: undefined, pied: { gauche: "Clôturé : aujourd'hui", droite: "Vérifié Audit", ton: "secondary" } } : x)));
    toast({ title: tr("{id} validée et clôturée", { id: r.id }), description: tr("Preuves scellées et archivées dans le registre WORM.") });
  };

  return (
    <div className="xl:col-span-8 flex flex-col gap-space-xl">
      <div className="bg-surface-container-lowest p-space-xl rounded shadow-xs flex flex-wrap items-center justify-between gap-space-sm">
        <div className="flex flex-wrap items-center gap-space-sm">
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-2.5 text-outline text-icon-md">search</span>
            <input
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              aria-label={tr("Filtrer les recommandations")}
              className="h-8 pl-8 pr-3 text-body-sm rounded bg-surface-container-low text-on-surface placeholder:text-outline focus:outline-hidden focus:bg-surface-container-lowest w-52"
              placeholder={tr("Filtrer code, libellé, porteur...")}
              type="text"
            />
          </div>
          <Filtre
            libelle={tr("Mission")}
            valeur={mission}
            onChange={setMission}
            options={[{ id: "toutes", libelle: tr("Toutes ({missionsActives})", { missionsActives }) }, ...sources.map((s) => ({ id: s, libelle: s }))]}
          />
          <Filtre
            libelle={tr("Priorité")}
            valeur={priorite}
            onChange={setPriorite}
            options={[{ id: "tous" as const, libelle: tr("Tous niveaux") }, ...(["critique", "elevee", "moderee"] as const).map((p) => ({ id: p, libelle: PRIORITE[p].libelle }))]}
          />
          <Filtre libelle={tr("Entité")} valeur={entite} onChange={setEntite} options={ENTITES.map((e) => ({ id: e.id, libelle: e.libelle }))} />
        </div>
        <div className="flex items-center gap-1 text-on-surface-variant font-caption text-caption ml-auto">
          <span>{tr("Vue ordonnée par criticité")}</span>
          <span className="material-symbols-outlined text-icon-sm text-primary">sort</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-md">
        {colonnes.map((col) => {
          const cartes = visibles.filter((r) => r.statut === col.statut).sort((a, b) => rang(a) - rang(b));
          const affichees = filtreActif ? cartes : cartes.slice(0, col.cartesVisibles + deplacees.filter((r) => r.statut === col.statut).length);
          const total = filtreActif ? cartes.length : col.total + liste.filter((r) => r.statut === col.statut).length - recommandations.filter((r) => r.statut === col.statut).length;
          const retards = cartes.filter((r) => r.retard).length;
          return (
            <section key={col.statut} aria-label={tr(col.libelle)} className="flex flex-col space-y-space-sm bg-surface-container-low/60 p-space-sm rounded">
              <div className="flex items-center justify-between pb-1 px-1">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-label-sm text-label-sm font-bold text-on-surface uppercase tracking-wide">{tr(col.libelle)}</h3>
                  <span className={cn("px-2 py-0.5 rounded-full font-caption text-mini font-bold tabular", COMPTEUR_COLONNE[col.statut])}>{total}</span>
                </div>
                {col.statut === "en-cours" ? (
                  <span className="font-caption text-mini font-bold text-error flex items-center gap-0.5">
                    <span className="material-symbols-outlined text-icon-xs">warning</span>
                    {retards} {tr(col.note)}
                  </span>
                ) : (
                  <span className={cn("font-caption text-caption", col.statut === "cloturee" ? "text-secondary font-semibold" : "text-on-surface-variant")}>{tr(col.note)}</span>
                )}
              </div>
              {affichees.map((r) => (
                <Carte key={r.id} r={r} onOuvrir={() => setSelection(r)} onValider={() => valider(r)} />
              ))}
              {affichees.length === 0 && <p className="px-1 py-space-sm font-caption text-caption text-on-surface-variant">{tr("Aucune recommandation.")}</p>}
            </section>
          );
        })}
      </div>

      <Drawer open={selection !== null} onClose={() => setSelection(null)} title={selection ? `${selection.id} · ${selection.titre}` : ""} description={selection?.source}>
        {selection && <FicheRecommandation r={selection} />}
      </Drawer>
    </div>
  );
}

function FicheRecommandation({ r }: { r: Recommandation }) {
  const tr = useT();
  const ligne = "flex items-start justify-between gap-space-md py-2 border-b border-line font-body-sm text-body-sm";
  return (
    <div className="space-y-space-lg">
      {r.libelleComplet && (
        <div className="bg-surface-container rounded-lg p-space-md">
          <span className="font-caption text-caption uppercase tracking-wider font-semibold text-outline block">{tr("Recommandation prescrite")}</span>
          <p className="font-body-sm text-body-sm font-semibold text-primary pt-1">{r.libelleComplet}</p>
        </div>
      )}
      <dl>
        <div className={ligne}>
          <dt className="text-on-surface-variant">{tr("Priorité")}</dt>
          <dd>
            <Badge r={r} />
          </dd>
        </div>
        <div className={ligne}>
          <dt className="text-on-surface-variant">{tr("Porteur")}</dt>
          <dd className="font-semibold text-on-surface">{r.porteur}</dd>
        </div>
        <div className={ligne}>
          <dt className="text-on-surface-variant">{tr("Échéance")}</dt>
          <dd className="font-semibold text-on-surface tabular">
            {r.echeance}
            {r.retard && <span className="text-error"> (J+{r.retard.jours})</span>}
          </dd>
        </div>
        {r.avancement !== undefined && (
          <div className={ligne}>
            <dt className="text-on-surface-variant">{tr("Avancement")}</dt>
            <dd className="font-semibold text-on-surface tabular">{r.avancement}&nbsp;%</dd>
          </div>
        )}
        {r.constatId && (
          <div className={ligne}>
            <dt className="text-on-surface-variant">{tr("Constat d'origine")}</dt>
            <dd>
              <Link href={`/audits/missions#${r.constatId}`} className="font-semibold text-primary hover:underline">
                {r.constatId} ({r.missionId})
              </Link>
            </dd>
          </div>
        )}
        <div className={ligne}>
          <dt className="text-on-surface-variant">{tr("Risques liés")}</dt>
          <dd className="flex flex-wrap justify-end gap-1.5">
            {r.risqueIds.map((id) => (
              <Link key={id} href={`/risques/${id}`} className="px-1.5 py-0.5 rounded bg-surface-container font-caption text-caption font-semibold text-primary hover:bg-surface-container-high">
                {id}
              </Link>
            ))}
          </dd>
        </div>
      </dl>
      {r.alerte && <p className="p-space-sm rounded bg-danger-tint text-error font-body-sm text-body-sm">{r.alerte}</p>}
    </div>
  );
}
