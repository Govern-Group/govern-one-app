"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ToucheClavier,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/ui";
import {
  rechercheInstantanee,
  type ResultatsInstantanes,
} from "@/features/recherche/actions";
import { normaliser, termesDe } from "@/features/recherche/index-pages";
import { useT } from "@/i18n/client";
import { CADRE } from "@/i18n/en/cadre";
import { cn } from "@/lib/cn";

const CLE_RECENTES = "govern-one.recherches-recentes";
const VIDE: ResultatsInstantanes = {
  pages: [],
  totalPages: 0,
  groupes: [],
  actions: [],
  total: 0,
};
type Portee = "tout" | "pages" | "objets" | "actions";
type Ligne = {
  cle: string;
  href: string;
  icone: string;
  titre: string;
  reference?: string;
  chemin: string;
  statut?: string;
  action?: boolean;
};

/** Texte avec le premier terme recherché surligné. */
export function Surligne({
  texte,
  termes,
}: {
  texte: string;
  termes: string[];
}) {
  const n = normaliser(texte);
  const terme = termes.find((t) => n.includes(t));
  if (!terme) return <>{texte}</>;
  const i = n.indexOf(terme);
  return (
    <>
      {texte.slice(0, i)}
      <mark className="rounded-sm bg-primary-fixed px-px text-on-primary-fixed">
        {texte.slice(i, i + terme.length)}
      </mark>
      {texte.slice(i + terme.length)}
    </>
  );
}

function lireRecentes(): string[] {
  try {
    return JSON.parse(localStorage.getItem(CLE_RECENTES) ?? "[]") as string[];
  } catch {
    return [];
  }
}

function retenir(q: string) {
  const v = q.trim();
  if (v.length < 2 || v.startsWith(">")) return;
  localStorage.setItem(
    CLE_RECENTES,
    JSON.stringify([v, ...lireRecentes().filter((x) => x !== v)].slice(0, 5)),
  );
}

/**
 * Recherche globale de la barre du haut : un clic ou Ctrl K (⌘ K) ouvre la fenêtre de recherche.
 * Les résultats arrivent pendant la frappe : pages et onglets, objets par famille, actions rapides ;
 * Entrée sur « Voir tous les résultats » ouvre la recherche étendue.
 */
export function RechercheGlobale() {
  const t = useT(CADRE);
  const [ouvert, setOuvert] = useState(false);

  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOuvert(true);
      }
    };
    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOuvert(true)}
        aria-haspopup="dialog"
        aria-label={t("Recherche globale")}
        className="relative flex h-input w-80 items-center gap-space-xs rounded-lg border border-outline-variant/70 bg-surface-container-lowest pr-14 pl-space-md text-left text-body-sm text-on-surface-variant transition-colors hover:border-outline"
      >
        <Icon name="search" />
        <span className="truncate">
          {t("Rechercher une page, un risque, une preuve…")}
        </span>
        <kbd className="pointer-events-none absolute right-space-md rounded border border-outline-variant/50 bg-surface-container px-1.5 py-0.5 text-mini text-on-surface-variant">
          Ctrl K
        </kbd>
      </button>
      {ouvert && <FenetreRecherche onClose={() => setOuvert(false)} />}
    </>
  );
}

function FenetreRecherche({ onClose }: { onClose: () => void }) {
  const t = useT(CADRE);
  const router = useRouter();
  const chemin = usePathname();
  const titreId = useId();
  const [q, setQ] = useState("");
  const [portee, setPortee] = useState<Portee>("tout");
  const [res, setRes] = useState<ResultatsInstantanes>(VIDE);
  const [enCours, setEnCours] = useState(false);
  const [actif, setActif] = useState(0);
  const [recentes, setRecentes] = useState<string[]>(lireRecentes);
  const numero = useRef(0);
  const liste = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", surTouche);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", surTouche);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  // Résultats pendant la frappe : 150 ms après la dernière touche ; une réponse dépassée est ignorée.
  useEffect(() => {
    const n = ++numero.current;
    const minuteur = setTimeout(() => {
      setEnCours(true);
      rechercheInstantanee(q)
        .then((r) => {
          if (n !== numero.current) return;
          setRes(r);
          setActif(0);
        })
        .catch(() => n === numero.current && setRes(VIDE))
        .finally(() => n === numero.current && setEnCours(false));
    }, 150);
    return () => clearTimeout(minuteur);
  }, [q]);

  const requete = q.trim();
  const modeActions = requete.startsWith(">");
  const saisie = requete.length >= 2 && !modeActions;
  const termes = termesDe(modeActions ? requete.slice(1) : requete);
  const tr = (c: string) =>
    c
      .split(" › ")
      .map((s) => t(s))
      .join(" › ");

  const sections: { titre: string; compte?: string; lignes: Ligne[] }[] = [];
  if (saisie && (portee === "tout" || portee === "pages") && res.pages.length)
    sections.push({
      titre: t("Pages"),
      compte: String(res.totalPages),
      lignes: res.pages.map((p) => ({
        cle: `p${p.href}`,
        href: p.href,
        icone: p.icone,
        titre: t(p.libelle),
        chemin:
          p.module === p.libelle
            ? t("Page")
            : `${t(p.module)} › ${t(p.libelle)}`,
      })),
    });
  if (saisie && (portee === "tout" || portee === "objets"))
    for (const g of res.groupes)
      sections.push({
        titre: t(g.type),
        compte: String(g.total),
        lignes: g.objets.map((o) => ({
          cle: `o${o.type}${o.reference}${o.titre}`,
          href: o.href,
          icone: o.icone,
          titre: t(o.titre),
          reference: o.reference,
          chemin: tr(o.chemin),
          statut: o.statut,
        })),
      });
  if (
    (saisie || modeActions) &&
    (portee === "tout" || portee === "actions" || modeActions) &&
    res.actions.length
  )
    sections.push({
      titre: t("Actions rapides"),
      lignes: res.actions.map((a) => ({
        cle: `a${a.href}`,
        href: a.href,
        icone: a.icone,
        titre: t(a.libelle),
        chemin: t(a.module),
        action: true,
      })),
    });
  const lignes = sections.flatMap((s) => s.lignes);
  const nbObjets = res.groupes.reduce((s, g) => s + g.total, 0);

  const aller = useCallback(
    (href: string) => {
      retenir(q);
      onClose();
      const [route, ancre] = href.split("#");
      if (ancre && route === chemin.replace(/^\/(fr|en)(?=\/)/, ""))
        window.location.hash = ancre;
      else router.push(href);
    },
    [chemin, onClose, q, router],
  );
  const toutVoir = () => {
    if (!saisie) return;
    retenir(q);
    onClose();
    router.push(`/recherche?q=${encodeURIComponent(requete)}`);
  };

  useEffect(() => {
    liste.current
      ?.querySelector(`[data-index="${actif}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [actif]);

  const surTouche = (e: ToucheClavier) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!lignes.length) return;
      setActif(
        (a) =>
          (a + (e.key === "ArrowDown" ? 1 : lignes.length - 1)) % lignes.length,
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const l = lignes[actif];
      if (l) aller(l.href);
      else toutVoir();
    }
  };

  const puce = (id: Portee, libelle: string, n?: number) => (
    <button
      key={id}
      type="button"
      aria-pressed={portee === id}
      onClick={() => setPortee(id)}
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-full border px-space-md text-label-sm font-semibold transition-colors",
        portee === id
          ? "border-primary-container bg-primary-container text-on-primary"
          : "border-line bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low",
      )}
    >
      {libelle}
      {n !== undefined && <span className="tabular opacity-75">{n}</span>}
    </button>
  );

  let index = -1;
  return createPortal(
    <div className="fixed inset-0 z-60 flex items-start justify-center overflow-y-auto p-space-md pt-haut-flottant">
      <div onClick={onClose} className="absolute inset-0 bg-ink/40" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titreId}
        className="relative flex max-h-[80vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-line bg-surface-container-lowest shadow-modal"
      >
        <h2 id={titreId} className="sr-only">
          {t("Recherche globale")}
        </h2>
        <div className="flex items-center gap-space-md border-b border-line px-space-xl py-space-md">
          <Icon
            name={enCours ? "progress_activity" : "search"}
            className={cn("text-primary-container", enCours && "animate-spin")}
          />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={surTouche}
            role="combobox"
            aria-expanded={lignes.length > 0}
            aria-controls={`${titreId}-liste`}
            aria-activedescendant={
              lignes[actif] ? `${titreId}-${actif}` : undefined
            }
            aria-label={t("Rechercher dans Govern One")}
            placeholder={t(
              "Rechercher une page, un risque, une preuve, un tiers…",
            )}
            className="min-w-0 flex-1 bg-transparent text-body-lg font-medium text-on-surface outline-hidden placeholder:text-on-surface-variant"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ("")}
              aria-label={t("Effacer")}
              className="flex text-on-surface-variant hover:text-on-surface"
            >
              <Icon name="close" />
            </button>
          )}
          <kbd className="rounded border border-outline-variant/60 bg-surface-container px-1.5 py-0.5 text-mini text-on-surface-variant">
            {t("Échap")}
          </kbd>
        </div>
        {saisie && (
          <div className="flex flex-wrap gap-1.5 border-b border-line px-space-xl py-space-sm">
            {puce("tout", t("Tout"), res.total)}
            {puce("pages", t("Pages"), res.totalPages)}
            {puce("objets", t("Objets"), nbObjets)}
            {puce("actions", t("Actions rapides"))}
          </div>
        )}
        <div
          ref={liste}
          id={`${titreId}-liste`}
          role="listbox"
          aria-label={t("Résultats")}
          className="min-h-0 flex-1 overflow-y-auto px-space-sm pb-space-sm"
        >
          {!saisie && !modeActions && (
            <>
              {recentes.length > 0 && (
                <Section
                  titre={t("Recherches récentes")}
                  bouton={
                    <button
                      type="button"
                      onClick={() => {
                        localStorage.removeItem(CLE_RECENTES);
                        setRecentes([]);
                      }}
                      className="font-medium normal-case tracking-normal text-primary-container hover:underline"
                    >
                      {t("Effacer")}
                    </button>
                  }
                >
                  {recentes.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setQ(r)}
                      className="flex w-full items-center gap-space-md rounded-lg px-space-md py-space-xs text-left text-body-md text-on-surface hover:bg-surface-container-low"
                    >
                      <Pastille icone="history" />
                      <span className="flex-1">{r}</span>
                      <Icon
                        name="north_west"
                        size="sm"
                        className="text-on-surface-variant"
                      />
                    </button>
                  ))}
                </Section>
              )}
              {res.pages.length > 0 && (
                <Section titre={t("Pages fréquentes")}>
                  {res.pages.map((p) => (
                    <button
                      key={p.href}
                      type="button"
                      onClick={() => aller(p.href)}
                      className="flex w-full items-center gap-space-md rounded-lg px-space-md py-space-xs text-left text-body-md text-on-surface hover:bg-surface-container-low"
                    >
                      <Pastille icone={p.icone} />
                      <span className="font-semibold">{t(p.libelle)}</span>
                      <span className="truncate text-body-sm text-on-surface-variant">
                        · {t(p.module)}
                      </span>
                    </button>
                  ))}
                </Section>
              )}
              <p className="px-space-md pt-space-md text-body-sm text-on-surface-variant">
                {t(
                  "Saisissez au moins 2 caractères : pages, risques, actions, preuves, tiers, traitements, obligations, rapports… Tapez « > » pour les actions rapides.",
                )}
              </p>
            </>
          )}
          {(saisie || modeActions) && !enCours && !sections.length && (
            <div className="flex flex-col items-center gap-space-xs px-space-xl py-space-2xl text-center text-body-sm text-on-surface-variant">
              <Icon name="search_off" className="text-outline" />
              <p className="text-body-md font-semibold text-on-surface">
                {t("Aucun résultat pour « {q} »", { q: requete })}
              </p>
              <p>{t("Vérifiez l’orthographe ou cherchez par référence.")}</p>
            </div>
          )}
          {sections.map((s) => (
            <Section key={s.titre} titre={s.titre} compte={s.compte}>
              {s.lignes.map((l) => {
                index += 1;
                const i = index;
                return (
                  <a
                    key={l.cle}
                    id={`${titreId}-${i}`}
                    data-index={i}
                    role="option"
                    aria-selected={i === actif}
                    href={l.href}
                    onMouseMove={() => setActif(i)}
                    onClick={(e) => {
                      e.preventDefault();
                      aller(l.href);
                    }}
                    className={cn(
                      "flex items-center gap-space-md rounded-lg px-space-md py-space-xs",
                      i === actif
                        ? "bg-primary-fixed/50"
                        : "hover:bg-surface-container-low",
                    )}
                  >
                    <Pastille icone={l.icone} actif={i === actif} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="flex min-w-0 items-center gap-space-xs">
                        {l.reference && (
                          <span className="shrink-0 rounded bg-primary-fixed/60 px-1.5 font-mono text-mini font-semibold text-on-primary-fixed-variant tabular">
                            {l.reference}
                          </span>
                        )}
                        <span className="truncate text-body-md font-semibold text-on-surface">
                          <Surligne texte={l.titre} termes={termes} />
                        </span>
                      </span>
                      <span className="truncate text-body-sm text-on-surface-variant">
                        {l.chemin}
                      </span>
                    </span>
                    {l.statut && (
                      <span className="shrink-0 rounded bg-surface-container px-1.5 py-0.5 text-mini font-semibold text-on-surface-variant">
                        {t(l.statut)}
                      </span>
                    )}
                    <Icon
                      name={l.action ? "keyboard_return" : "arrow_forward"}
                      size="sm"
                      className="shrink-0 text-on-surface-variant"
                    />
                  </a>
                );
              })}
            </Section>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-space-lg border-t border-line bg-surface-container-low px-space-xl py-space-sm text-body-sm text-on-surface-variant">
          <span className="flex items-center gap-1.5">
            <Touche>↑</Touche>
            <Touche>↓</Touche>
            {t("naviguer")}
          </span>
          <span className="flex items-center gap-1.5">
            <Touche>↵</Touche>
            {t("ouvrir")}
          </span>
          <span className="flex items-center gap-1.5">
            <Touche>&gt;</Touche>
            {t("actions rapides")}
          </span>
          <span className="flex-1" />
          {saisie && (
            <button
              type="button"
              onClick={toutVoir}
              className="flex items-center gap-1 font-semibold text-primary-container hover:underline"
            >
              {t("Voir les {n} résultats dans la recherche étendue", {
                n: res.total,
              })}
              <Icon name="arrow_forward" size="sm" />
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function Section({
  titre,
  compte,
  bouton,
  children,
}: {
  titre: string;
  compte?: string;
  bouton?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div role="group" aria-label={titre} className="pt-space-sm">
      <div className="flex items-center justify-between px-space-md pb-1 text-caption font-semibold tracking-wide text-on-surface-variant uppercase">
        <span>{titre}</span>
        {compte && <span className="tabular normal-case">{compte}</span>}
        {bouton}
      </div>
      {children}
    </div>
  );
}

function Pastille({ icone, actif }: { icone: string; actif?: boolean }) {
  return (
    <span
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-lg",
        actif
          ? "bg-surface-container-lowest text-primary-container"
          : "bg-surface-container-low text-on-surface-variant",
      )}
    >
      <Icon name={icone} size="sm" />
    </span>
  );
}

function Touche({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded border border-b-2 border-outline-variant/70 bg-surface-container-lowest px-1.5 font-mono text-mini font-semibold text-on-surface-variant">
      {children}
    </kbd>
  );
}
