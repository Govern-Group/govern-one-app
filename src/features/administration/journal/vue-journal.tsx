"use client";

import { type ReactNode, useMemo, useState, useSyncExternalStore } from "react";
import { Drawer, Pagination } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { EntreeJournal } from "@/lib/api/journal-reel";
import { useT } from "@/i18n/client";

/** Familles d'actions, d'après le préfixe du code (`risk.create` → Risques). */
const FAMILLES: { id: string; libelle: string; icone: string; prefixes: string[] }[] = [
  { id: "acces", libelle: "Accès refusés", icone: "block", prefixes: ["access"] },
  { id: "comptes", libelle: "Comptes & droits", icone: "manage_accounts", prefixes: ["user", "role", "session", "auth", "identity", "sod", "accept"] },
  { id: "organisation", libelle: "Organisation & réglages", icone: "settings", prefixes: ["settings", "organization", "entity", "i18n", "regulatory", "paramset"] },
  { id: "risques", libelle: "Risques & indicateurs", icone: "crisis_alert", prefixes: ["risk", "kri", "kpi", "method", "taxo", "treat"] },
  { id: "actions", libelle: "Actions & preuves", icone: "task_alt", prefixes: ["action", "evidence", "link", "obligation"] },
  { id: "rapports", libelle: "Rapports", icone: "summarize", prefixes: ["report", "report-template", "sched", "snap"] },
  { id: "campagnes", libelle: "Campagnes & incidents", icone: "campaign", prefixes: ["campaign", "drill", "incd"] },
];
const AUTRES = { id: "autres", libelle: "Autres", icone: "more_horiz", prefixes: [] as string[] };

const famille = (action: string) => {
  const prefixe = action.split(".")[0];
  return FAMILLES.find((f) => f.prefixes.includes(prefixe)) ?? AUTRES;
};

/** Libellés lisibles des actions les plus fréquentes ; les autres gardent leur code. */
const LIBELLES: Record<string, string> = {
  "access.denied": "Accès refusé",
  "auth.password_changed": "Mot de passe changé",
  "session.revoked": "Session fermée",
  "user.invited": "Utilisateur invité",
  "user.add": "Utilisateur ajouté",
  "user.remove": "Utilisateur retiré",
  "user.assignments.update": "Affectations modifiées",
  "role.granted": "Rôle attribué",
  "role.revoked": "Rôle retiré",
  "sod.violation_blocked": "Cumul de droits bloqué",
  "settings.update": "Réglages modifiés",
  "entity.create": "Entité créée",
  "i18n.language_changed": "Langue changée",
  "regulatory.pack_activated": "Pack réglementaire activé",
  "risk.create": "Risque créé",
  "risk.scored": "Risque coté",
  "risk.map_viewed": "Carte des risques consultée",
  "action.created": "Action créée",
  "evidence.uploaded": "Preuve déposée",
  "evidence.downloaded": "Preuve téléchargée",
  "report.generated": "Rapport généré",
  "report.submitted": "Rapport transmis",
};

const PERIODES = [
  { id: "tout", libelle: "Tout", heures: 0 },
  { id: "24h", libelle: "24 h", heures: 24 },
  { id: "7j", libelle: "7 jours", heures: 24 * 7 },
  { id: "30j", libelle: "30 jours", heures: 24 * 30 },
];
const RESULTATS = [
  { id: "tous", libelle: "Tous" },
  { id: "reussis", libelle: "Réussis" },
  { id: "refuses", libelle: "Refusés" },
];

const CHAMP = "h-input rounded-lg border border-line bg-surface-container-lowest px-3 text-body-sm text-on-surface focus:border-primary-container focus:outline-hidden";
const SEGMENT = "rounded px-space-sm py-1 text-caption font-semibold transition-colors";
const sansAbonnement = () => () => {};
const PAR_PAGE = 10;

/** Date lisible dans le fuseau du navigateur ; en UTC pendant le rendu serveur et l'hydratation. */
function Horodatage({ iso, long }: { iso: string; long?: boolean }) {
  const hydrate = useSyncExternalStore(
    sansAbonnement,
    () => true,
    () => false,
  );
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return <>{iso}</>;
  const options: Intl.DateTimeFormatOptions = { day: "2-digit", month: "2-digit", year: long ? "numeric" : "2-digit", hour: "2-digit", minute: "2-digit", second: long ? "2-digit" : undefined };
  return (
    <time dateTime={iso} className="tabular">
      {d.toLocaleString("fr-FR", hydrate ? options : { ...options, timeZone: "UTC" })}
      {!hydrate && " UTC"}
    </time>
  );
}

/** Tableau du journal d'audit : filtres, pagination numérotée de 10 entrées et détail en panneau. */
export function VueJournal({ entrees, tronque }: { entrees: EntreeJournal[]; tronque: boolean }) {
  const t = useT();
  const [page, setPage] = useState(1);
  const [recherche, setRecherche] = useState("");
  const [idFamille, setIdFamille] = useState("");
  const [resultat, setResultat] = useState("tous");
  const [periode, setPeriode] = useState("tout");
  const [ouverte, setOuverte] = useState<EntreeJournal | null>(null);
  // Instant de référence du filtre de période, figé au choix de la période.
  const [maintenant, setMaintenant] = useState(0);

  const visibles = useMemo(() => {
    const terme = recherche.trim().toLowerCase();
    const heures = PERIODES.find((p) => p.id === periode)?.heures ?? 0;
    return entrees.filter(
      (e) =>
        (!terme || `${e.acteur} ${e.action} ${e.objet ?? ""} ${e.reference ?? ""} ${e.motif ?? ""} ${e.seq}`.toLowerCase().includes(terme)) &&
        (!idFamille || famille(e.action).id === idFamille) &&
        (resultat === "tous" || (resultat === "refuses") === e.refuse) &&
        (!heures || maintenant - new Date(e.date).getTime() <= heures * 3_600_000),
    );
  }, [entrees, recherche, idFamille, resultat, periode, maintenant]);

  const refusesCharges = entrees.filter((e) => e.refuse).length;
  const filtre = visibles.length !== entrees.length;
  const pages = Math.max(1, Math.ceil(visibles.length / PAR_PAGE));
  const pageCourante = Math.min(page, pages);
  const affichees = visibles.slice((pageCourante - 1) * PAR_PAGE, pageCourante * PAR_PAGE);
  // Changer un filtre ramène à la première page (la pagination est remontée avec cette clé).
  const cleFiltres = `${recherche}|${idFamille}|${resultat}|${periode}`;

  return (
    <>
      <div className="grid grid-cols-1 gap-space-md sm:grid-cols-3">
        {[
          { libelle: "Entrées au journal", valeur: entrees.length, detail: tronque ? t("les plus récentes seulement") : null, icone: "receipt_long", alerte: false },
          { libelle: "Accès refusés", valeur: refusesCharges, detail: null, icone: "block", alerte: refusesCharges > 0 },
          { libelle: "Dernière entrée", valeur: entrees[0] ? `n° ${entrees[0].seq}` : "–", detail: null, icone: "schedule", alerte: false, date: entrees[0]?.date },
        ].map((k) => (
          <div key={k.libelle} className="flex flex-col gap-1 rounded-xl border border-line bg-surface-container-lowest p-space-md shadow-hairline">
            <div className="flex items-center justify-between">
              <span className="text-mini font-bold tracking-wider text-on-surface-variant uppercase">{t(k.libelle)}</span>
              <span className={cn("material-symbols-outlined text-icon-lg", k.alerte ? "text-error" : "text-primary-container")}>{k.icone}</span>
            </div>
            <span className={cn("text-headline-md tabular", k.alerte ? "text-error" : "text-primary")}>{k.valeur}</span>
            <span className="text-caption text-on-surface-variant">{k.date ? <Horodatage iso={k.date} /> : k.detail}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-space-md rounded-xl border border-line bg-surface-container-lowest p-space-md shadow-hairline lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1">
          <span className="material-symbols-outlined absolute top-2.5 left-3 text-icon-md text-on-surface-variant">search</span>
          <input
            type="search"
            value={recherche}
            onChange={(e) => {
              setRecherche(e.target.value);
              setPage(1);
            }}
            aria-label={t("Rechercher dans le journal")}
            placeholder={t("Auteur, action, objet, référence, n°…")}
            className={cn(CHAMP, "w-full pl-9")}
          />
        </div>
        <select
          aria-label={t("Type d'action")}
          value={idFamille}
          onChange={(e) => {
            setIdFamille(e.target.value);
            setPage(1);
          }}
          className={cn(CHAMP, "cursor-pointer")}
        >
          <option value="">{t("Tous les types d'action")}</option>
          {[...FAMILLES, AUTRES].map((f) => (
            <option key={f.id} value={f.id}>
              {t(f.libelle)}
            </option>
          ))}
        </select>
        <div role="radiogroup" aria-label={t("Résultat")} className="flex shrink-0 rounded-lg bg-surface-container-low p-0.5">
          {RESULTATS.map((r) => (
            <button
              key={r.id}
              type="button"
              role="radio"
              aria-checked={resultat === r.id}
              onClick={() => {
                setResultat(r.id);
                setPage(1);
              }}
              className={cn(SEGMENT, resultat === r.id ? "bg-surface-container-lowest text-primary shadow-xs" : "text-on-surface-variant hover:text-on-surface")}
            >
              {t(r.libelle)}
            </button>
          ))}
        </div>
        <div role="radiogroup" aria-label={t("Période")} className="flex shrink-0 rounded-lg bg-surface-container-low p-0.5">
          {PERIODES.map((p) => (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={periode === p.id}
              onClick={() => {
                setPeriode(p.id);
                setPage(1);
                setMaintenant(Date.now());
              }}
              className={cn(SEGMENT, periode === p.id ? "bg-surface-container-lowest text-primary shadow-xs" : "text-on-surface-variant hover:text-on-surface")}
            >
              {t(p.libelle)}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-surface-container-lowest shadow-hairline">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-body-sm">
            <thead className="bg-surface-container-low text-caption tracking-wider text-on-surface-variant uppercase">
              <tr>
                <th scope="col" className="px-3 py-3 text-right">
                  {t("N°")}
                </th>
                <th scope="col" className="px-3 py-3">
                  {t("Date")}
                </th>
                <th scope="col" className="px-3 py-3">
                  {t("Auteur")}
                </th>
                <th scope="col" className="px-3 py-3">
                  {t("Action")}
                </th>
                <th scope="col" className="px-3 py-3">
                  {t("Objet")}
                </th>
                <th scope="col" className="px-3 py-3">
                  {t("Résultat")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {affichees.map((e) => {
                const f = famille(e.action);
                return (
                  <tr
                    key={e.seq}
                    onClick={() => setOuverte(e)}
                    className={cn("cursor-pointer transition-colors", e.refuse ? "bg-error-container/30 hover:bg-error-container/50" : "hover:bg-surface-container-low")}
                  >
                    <td className="px-3 py-2.5 text-right font-mono text-caption text-on-surface-variant tabular">{e.seq}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-on-surface-variant">
                      <Horodatage iso={e.date} />
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="flex items-center gap-1.5 font-medium text-on-surface">
                        {e.acteurType !== "user" && (
                          <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">{e.acteurType === "platform" ? "support_agent" : "smart_toy"}</span>
                        )}
                        {t(e.acteur)}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="flex items-center gap-space-sm">
                        <span className={cn("material-symbols-outlined text-icon-md", e.refuse ? "text-error" : "text-primary-container")}>{f.icone}</span>
                        <span className="min-w-0">
                          <span className="block font-medium text-on-surface">{LIBELLES[e.action] ? t(LIBELLES[e.action]) : e.action}</span>
                          {LIBELLES[e.action] && <span className="block font-mono text-mini text-on-surface-variant">{e.action}</span>}
                        </span>
                      </span>
                    </td>
                    <td className="max-w-56 px-3 py-2.5">
                      <span className="block truncate text-on-surface">{e.objet ?? "–"}</span>
                      {e.reference && <span className="block truncate font-mono text-mini text-on-surface-variant">{e.reference}</span>}
                    </td>
                    <td className="px-3 py-2.5">
                      {e.refuse ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-error-container px-2 py-0.5 text-mini font-bold text-on-error-container" title={e.motif ?? undefined}>
                          <span className="material-symbols-outlined text-icon-xs">block</span>
                          {t("Refusé")}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-forest-tint px-2 py-0.5 text-mini font-bold text-primary-container">
                          <span className="material-symbols-outlined text-icon-xs">check</span>
                          {t("Réussi")}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {visibles.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-3 py-space-xl text-center text-on-surface-variant">
                    {entrees.length ? t("Aucune entrée ne correspond aux filtres.") : t("Le journal est vide.")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col items-center justify-between gap-space-sm border-t border-line px-space-md py-3 sm:flex-row">
          <span className="text-caption text-on-surface-variant tabular">
            {visibles.length
              ? t("{debut}–{fin} sur {total} entrées", { debut: (pageCourante - 1) * PAR_PAGE + 1, fin: Math.min(pageCourante * PAR_PAGE, visibles.length), total: visibles.length })
              : t("0 entrée")}
            {filtre && ` · ${t("filtrées parmi {n}", { n: entrees.length })}`}
          </span>
          {pages > 1 && <Pagination key={cleFiltres} total={pages} defaultPage={pageCourante} onChange={setPage} showEdges />}
        </div>
      </div>

      <Drawer
        open={ouverte !== null}
        onClose={() => setOuverte(null)}
        title={ouverte ? t("Entrée n° {seq}", { seq: ouverte.seq }) : ""}
        description={ouverte ? (LIBELLES[ouverte.action] ?? ouverte.action) : undefined}
      >
        {ouverte && <DetailEntree entree={ouverte} />}
      </Drawer>
    </>
  );
}

function DetailEntree({ entree: e }: { entree: EntreeJournal }) {
  const t = useT();
  const lignes: [string, ReactNode, boolean?][] = [
    ["Date", <Horodatage key="d" iso={e.date} long />],
    ["Auteur", t(e.acteur)],
    ["Action", e.action, true],
    ["Type d'action", t(famille(e.action).libelle)],
    ["Objet", e.objet ?? "–"],
    ["Référence", e.reference ?? "–", true],
    ["Adresse IP", e.ip ?? "–", true],
    ["Identifiant de requête", e.requete ?? "–", true],
  ];
  return (
    <div className="flex flex-col gap-space-lg">
      <div className={cn("flex items-start gap-space-sm rounded-lg p-space-md text-body-sm", e.refuse ? "bg-error-container text-on-error-container" : "bg-forest-tint text-on-surface")}>
        <span className={cn("material-symbols-outlined", e.refuse ? "text-error" : "text-primary-container")}>{e.refuse ? "block" : "check_circle"}</span>
        <div>
          <p className="font-semibold">{e.refuse ? t("Opération refusée") : t("Opération réussie")}</p>
          {e.motif && <p>{e.motif}</p>}
        </div>
      </div>
      <dl className="flex flex-col divide-y divide-line">
        {lignes.map(([cle, valeur, mono]) => (
          <div key={cle} className="flex items-baseline justify-between gap-space-md py-2">
            <dt className="shrink-0 text-caption text-on-surface-variant">{t(cle)}</dt>
            <dd className={cn("min-w-0 text-right text-body-sm break-all text-on-surface", mono && "font-mono text-caption")}>{valeur}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-space-sm">
        <p className="text-mini font-bold tracking-wider text-on-surface-variant uppercase">{t("Chaînage")}</p>
        <p className="text-caption text-on-surface-variant">{t("L’empreinte de chaque entrée inclut celle de la précédente : toute modification casse la chaîne.")}</p>
        {[
          ["Empreinte de l’entrée", e.empreinte],
          ["Empreinte précédente", e.precedente],
        ].map(([cle, valeur]) => (
          <div key={cle} className="rounded-lg bg-surface-container-low p-space-sm">
            <p className="text-mini text-on-surface-variant">{t(cle)}</p>
            <p className="font-mono text-caption break-all text-on-surface">{valeur}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
