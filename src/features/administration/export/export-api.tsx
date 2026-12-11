"use client";

import Link from "next/link";
import { startTransition, useActionState } from "react";
import { Badge, type BadgeTone, Button, CardHeader, EmptyState, Icon, useToast } from "@/components/ui";
import type { ExportReel, ExportsReels } from "@/lib/api/export-reel";
import { cn } from "@/lib/cn";
import { demanderExport, obtenirLiens, type EtatExport } from "./actions-export";
import { useT } from "@/i18n/client";

const CARTE = "rounded-xl border border-line bg-surface-container-lowest p-space-xl shadow-hairline";

const STATUTS: Record<string, { libelle: string; ton: BadgeTone }> = {
  pending: { libelle: "En attente", ton: "muted" },
  queued: { libelle: "En attente", ton: "muted" },
  running: { libelle: "En génération", ton: "info" },
  "in-progress": { libelle: "En génération", ton: "info" },
  ready: { libelle: "Prêt", ton: "success" },
  completed: { libelle: "Prêt", ton: "success" },
  incomplete: { libelle: "Incomplet (non livré)", ton: "danger-soft" },
  blocked: { libelle: "Bloqué (non livré)", ton: "danger-soft" },
  failed: { libelle: "Échec", ton: "danger-soft" },
  expired: { libelle: "Expiré", ton: "muted" },
};

const CONTENU = [
  ["data_object", "Données au format JSON documenté et versionné"],
  ["attach_file", "Fichiers originaux (preuves, pièces jointes)"],
  ["fingerprint", "Index avec l’empreinte SHA-256 de chaque fichier"],
  ["rule", "Contrôles d’exhaustivité et d’isolation : un export incomplet n’est jamais livré"],
  ["lock", "Archive chiffrée, en lots de 2 Go au plus ; clé de déchiffrement envoyée par courriel"],
] as const;

/** Demande d’export complet : contenu de l’archive et conditions (admin, MFA récente). */
export function DemandeExport({ donnees }: { donnees: ExportsReels }) {
  const t = useT();
  const toast = useToast();
  const [etat, agir, enCours] = useActionState<EtatExport, FormData>(async (precedent) => {
    const suivant = await demanderExport(precedent);
    if (suivant.ok) toast({ title: t("Export complet"), description: suivant.ok, tone: "success" });
    return suivant;
  }, {});
  const enCoursServeur = donnees.exports.some((e) => ["pending", "queued", "running", "in-progress"].includes(e.statut));
  return (
    <section id="assistant-export" className={cn(CARTE, "scroll-mt-20")}>
      <CardHeader icon="downloading" title={t("Export complet des données")} subtitle={t("Réversibilité : récupérez l’intégralité des données de votre organisation.")} />
      <div className="flex flex-col gap-space-lg">
        <ul className="grid grid-cols-1 gap-space-sm md:grid-cols-2">
          {CONTENU.map(([icone, texte]) => (
            <li key={texte} className="flex items-start gap-space-sm rounded-lg bg-surface-container-low p-space-sm text-body-sm text-on-surface">
              <Icon name={icone} size="sm" className="mt-0.5 text-primary-container" />
              {texte}
            </li>
          ))}
        </ul>
        {!donnees.peutExporter ? (
          <p className="text-body-sm text-on-surface-variant">{t("L’export complet est réservé aux administrateurs de l’organisation.")}</p>
        ) : (
          <div className="flex flex-col gap-space-sm">
            {!donnees.mfaActive && (
              <p className="flex items-start gap-space-xs rounded-lg bg-warning-tint p-space-sm text-body-sm text-on-surface">
                <Icon name="gpp_maybe" size="sm" className="mt-0.5 text-warning" />
                <span>
                  {t("L’export exige une double authentification récente. Activez-la d’abord dans")}{" "}
                  <Link href="/profil#securite" className="font-semibold text-secondary underline">
                    {t("Mon profil")}
                  </Link>
                  .
                </span>
              </p>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!confirm("Lancer l’export complet des données ? La génération peut prendre du temps ; la clé de déchiffrement vous sera envoyée par courriel.")) return;
                startTransition(() => agir(new FormData()));
              }}
            >
              <Button type="submit" icon="downloading" disabled={enCours || enCoursServeur}>
                {enCours ? t("Demande…") : enCoursServeur ? t("Export en cours de génération") : t("Demander un export complet")}
              </Button>
            </form>
            {etat.erreur && (
              <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
                {etat.erreur}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

/** Historique des exports : avancement, volumes attendus / exportés, lots et liens signés. */
export function HistoriqueExports({ exports }: { exports: ExportReel[] }) {
  const t = useT();
  return (
    <section className={CARTE}>
      <CardHeader icon="history" title={t("Exports demandés")} subtitle={t("Liens de téléchargement signés 15 minutes, régénérables pendant 7 jours.")} />
      {exports.length === 0 ? (
        <EmptyState icon="inventory_2" title={t("Aucun export")} description={t("Aucun export complet n’a encore été demandé.")} />
      ) : (
        <ul className="flex flex-col gap-space-md">
          {exports.map((e) => (
            <LigneExport key={e.id} e={e} />
          ))}
        </ul>
      )}
    </section>
  );
}

function LigneExport({ e }: { e: ExportReel }) {
  const t = useT();
  const [etat, agir, enCours] = useActionState<EtatExport, FormData>(obtenirLiens, {});
  const s = STATUTS[e.statut] ?? { libelle: e.statut, ton: "neutral" as BadgeTone };
  const pret = ["ready", "completed"].includes(e.statut);
  return (
    <li className="flex flex-col gap-space-sm rounded-lg border border-line p-space-md">
      <div className="flex flex-wrap items-center justify-between gap-space-sm">
        <div className="flex flex-wrap items-center gap-space-sm">
          {e.reference && (
            <Badge tone="primary" mono size="xs">
              {e.reference}
            </Badge>
          )}
          <span className="text-body-sm text-on-surface">{t("Demandé le {demandeLe} par {demandePar}", { demandeLe: e.demandeLe, demandePar: e.demandePar })}</span>
        </div>
        <Badge tone={s.ton} size="xs">
          {t(s.libelle)}
        </Badge>
      </div>
      {e.motif && <p className="text-caption text-error">{e.motif}</p>}
      {e.volumes.length > 0 && (
        <dl className="grid grid-cols-2 gap-x-space-lg gap-y-1 text-caption sm:grid-cols-3">
          {e.volumes.map((v) => (
            <div key={v.type} className="flex justify-between gap-space-sm">
              <dt className="text-on-surface-variant">{v.type}</dt>
              <dd className={cn("tabular", v.exporte < v.attendu ? "font-semibold text-error" : "text-on-surface")}>
                {v.exporte}/{v.attendu}
              </dd>
            </div>
          ))}
        </dl>
      )}
      <p className="text-caption text-on-surface-variant">
        {e.lots.length > 0 && `${e.lots.length} lot${e.lots.length > 1 ? "s" : ""}`}
        {e.tailleTotale && ` · ${e.tailleTotale}`}
        {e.termineLe && t(" · prêt le {termineLe}", { termineLe: e.termineLe })}
        {e.expireLe && t(" · liens disponibles jusqu’au {expireLe}", { expireLe: e.expireLe })}
      </p>
      {pret && (
        <form
          onSubmit={(ev) => {
            ev.preventDefault();
            const form = new FormData(ev.currentTarget);
            startTransition(() => agir(form));
          }}
        >
          <input type="hidden" name="id" value={e.id} />
          <Button type="submit" size="sm" variant="secondary" icon="link" disabled={enCours}>
            {enCours ? t("Génération des liens…") : t("Obtenir les liens de téléchargement")}
          </Button>
        </form>
      )}
      {etat.liens && (
        <ul className="flex flex-col gap-1">
          {etat.liens.map((l) => (
            <li key={l.url} className="text-body-sm">
              <a href={l.url} className="font-semibold text-secondary underline" rel="noreferrer">
                {t(l.libelle)}
              </a>
              {l.expire && <span className="ml-2 text-caption text-on-surface-variant">{t("valable jusqu’à {expire}", { expire: l.expire })}</span>}
            </li>
          ))}
        </ul>
      )}
      {etat.erreur && (
        <p role="alert" className="text-caption text-error">
          {etat.erreur}
        </p>
      )}
    </li>
  );
}

/** Espace de stockage de l’organisation : volume, objets par dossier, taille maximale d’un dépôt. */
export function StockageOrganisation({ stockage }: { stockage: NonNullable<ExportsReels["stockage"]> }) {
  const t = useT();
  return (
    <section className={CARTE}>
      <CardHeader icon="cloud" title={t("Stockage de l’organisation")} subtitle={t("Espace dédié et cloisonné : vos fichiers ne sont jamais mêlés à ceux d’un autre client.")} />
      <dl className="grid grid-cols-3 gap-space-md">
        {[
          [t("Fichiers"), String(stockage.objets)],
          [t("Volume utilisé"), stockage.volume],
          [t("Taille max. d’un dépôt"), stockage.maxDepot],
        ].map(([k, v]) => (
          <div key={k} className="rounded-lg bg-surface-container-low px-space-md py-space-sm">
            <dt className="text-mini text-on-surface-variant">{k}</dt>
            <dd className="font-mono text-headline-sm text-primary tabular">{v}</dd>
          </div>
        ))}
      </dl>
      {stockage.dossiers.length > 0 && (
        <ul className="mt-space-md flex flex-col divide-y divide-line text-body-sm">
          {stockage.dossiers.map((d) => (
            <li key={d.prefixe} className="flex justify-between gap-space-md py-space-xs">
              <span className="flex items-center gap-space-xs text-on-surface">
                <Icon name="folder" size="sm" className="text-on-surface-variant" />
                {d.prefixe === "preuves" ? t("Preuves") : d.prefixe}
              </span>
              <span className="text-on-surface-variant tabular">
                {d.objets} fichier{d.objets > 1 ? "s" : ""} · {d.volume}
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-space-sm font-mono text-mini text-on-surface-variant">{stockage.bucket}</p>
    </section>
  );
}
