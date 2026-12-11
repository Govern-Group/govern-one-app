import { Icon, ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { DomaineMaturite, EvenementJournal, PasseportStartup } from "@/types/startup";
import { BoutonLienEphemere } from "./passeport-interactif";
import { getT } from "@/i18n/serveur";

const BOUTON_PRINCIPAL = "bg-primary text-on-primary hover:bg-primary-container shadow-xs";
const BOUTON_TONAL = "bg-surface-container text-on-surface hover:bg-surface-container-high";

/** En-tête de page du passeport. */
export async function EnTetePasseport({ lienEphemere }: { lienEphemere: string }) {
  const t = await getT();
  const fil = ["Startup Edition", "Passeport & Due Diligence"];
  return (
    <div className="flex flex-col justify-between gap-space-lg md:flex-row md:items-end">
      <div className="flex flex-col gap-1">
        <nav aria-label={t("Fil d'Ariane")} className="flex items-center gap-space-xs text-caption text-on-surface-variant">
          {fil.map((f) => (
            <span key={f} className="contents">
              <span>{f}</span>
              <span>›</span>
            </span>
          ))}
          <span className="font-semibold text-primary">{t("Passeport de Maturité Investisseur")}</span>
        </nav>
        <div className="flex items-center gap-space-md">
          <h1 className="text-headline-lg tracking-tight text-primary">{t("Passeport de Maturité Numérique")}</h1>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-container px-space-sm py-0.5 text-label-sm font-semibold text-on-secondary-container">
            <span className="h-2 w-2 animate-pulse rounded-full bg-secondary" />
            {t("Actif & Opposable eIDAS")}
          </span>
        </div>
        <p className="text-body-sm text-on-surface-variant">{t("Attestation souveraine de gouvernance et conformité OHADA / UEMOA • Émission certifiée pour investisseurs et banques centrales.")}</p>
      </div>
      <div className="flex flex-wrap items-center gap-space-sm">
        <BoutonLienEphemere lien={lienEphemere} />
        <ToastButton
          toast={t("Certificat scellé téléchargé")}
          toastDescription={t("PDF horodaté eIDAS avec QR code de vérification.")}
          className={cn("inline-flex items-center gap-space-xs rounded-lg px-space-md py-space-sm text-label-md transition-all", BOUTON_PRINCIPAL)}
        >
          <Icon name="workspace_premium" size="md" />
          <span>{t("Télécharger le certificat scellé (PDF)")}</span>
        </ToastButton>
      </div>
    </div>
  );
}

function LigneDomaine({ domaine: d }: { domaine: DomaineMaturite }) {
  const statut = { secondary: "text-secondary font-semibold", variant: "text-on-surface-variant font-medium", outline: "text-outline font-medium" }[d.statutTon];
  return (
    <div className="rounded-lg bg-surface-container-low p-space-sm transition-colors hover:bg-surface-container">
      <div className="mb-1.5 flex items-center justify-between">
        <div className="flex items-center gap-space-xs">
          <Icon name={d.icone} size="md" className={d.iconeTon === "secondary" ? "text-secondary" : "text-outline"} />
          <span className="text-label-md font-semibold text-on-surface">
            {d.numero}. {d.libellePasseport}
          </span>
        </div>
        <div className="flex items-center gap-space-sm">
          <span className={cn("text-caption", statut)}>{d.statut}</span>
          <span className="font-mono text-label-sm font-bold text-primary tabular">{d.pourcentage}%</span>
        </div>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-container-highest">
        <div className="h-2 rounded-full bg-secondary" style={{ width: `${d.pourcentage}%` }} />
      </div>
    </div>
  );
}

/** QR code décoratif du sceau d'intégrité. */
function QrSceau() {
  const reperes = [
    [5, 5],
    [67, 5],
    [5, 67],
  ];
  const modules = [
    [38, 10],
    [50, 10],
    [38, 24],
    [50, 38],
    [10, 38],
    [24, 50],
    [38, 50],
    [67, 38],
    [80, 50],
    [50, 67],
    [67, 67],
    [80, 80],
    [38, 80],
  ];
  return (
    <svg className="h-16 w-16 text-primary" fill="currentColor" viewBox="0 0 100 100" aria-hidden="true">
      {reperes.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect height="28" rx="2" width="28" x={x} y={y} />
          <rect className="fill-surface-container-lowest" height="20" rx="1" width="20" x={x + 4} y={y + 4} />
          <rect height="12" rx="1" width="12" x={x + 8} y={y + 8} />
        </g>
      ))}
      {modules.map(([x, y]) => (
        <rect key={`${x}-${y}`} height="8" rx="1" width="8" x={x} y={y} />
      ))}
    </svg>
  );
}

/** Certificat du passeport (carte principale). */
export async function CertificatPasseport({ p }: { p: PasseportStartup }) {
  const t = await getT();
  const { profil, maturite: m } = p;
  return (
    <div id="passeport-officiel" className="relative scroll-mt-32 overflow-hidden rounded-xl bg-surface-container-lowest p-space-xl shadow-xl">
      <div className="pointer-events-none absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-linear-to-tr from-secondary/5 via-primary/5 to-transparent" />
      <div className="absolute top-0 right-0 left-0 h-2 bg-linear-to-r from-primary via-secondary to-primary-container" />
      <div className="flex items-start justify-between gap-space-lg rounded-lg bg-surface-container-low/40 p-space-lg pb-space-xl">
        <div className="flex items-center gap-space-md">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-container text-on-primary shadow-inner">
            <Icon name="verified" size="4xl" className="text-primary-fixed" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-space-xs">
              <span className="text-caption font-bold tracking-wider text-secondary uppercase">{t("Gouvernance Certifiée")}</span>
              <span className="text-outline">•</span>
              <span className="text-caption font-medium text-on-surface-variant">{t("BCEAO / OHADA Compliant")}</span>
            </div>
            <h2 className="text-headline-md tracking-tight text-primary">{profil.raisonSociale}</h2>
            <p className="text-body-sm text-on-surface-variant">
              {profil.activite} • {profil.ville}, {profil.pays} (RCCM {profil.rccm})
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end text-right">
          <span className="inline-flex items-center gap-1 rounded-full bg-surface-container-high px-space-sm py-0.5 text-caption font-semibold text-on-surface">
            <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
            {profil.cohorte}
          </span>
          <span className="mt-1 text-caption text-on-surface-variant">{profil.incubateur}</span>
          <span className="text-caption text-outline">{profil.programme}</span>
        </div>
      </div>

      <div className="mt-space-xl flex flex-col items-center justify-between gap-space-lg rounded-lg bg-surface-container-low p-space-lg md:flex-row">
        <div className="flex items-center gap-space-lg">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36" aria-hidden="true">
              <circle className="text-surface-container-highest" cx="18" cy="18" fill="none" r="15.915" stroke="currentColor" strokeWidth="3.5" />
              <circle className="text-secondary" cx="18" cy="18" fill="none" r="15.915" stroke="currentColor" strokeDasharray={`${m.score} 100`} strokeLinecap="round" strokeWidth="3.5" />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-headline-md font-bold text-primary tabular">{m.score}</span>
              <span className="text-caption font-medium text-on-surface-variant">/100</span>
            </div>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-label-md font-semibold tracking-wide text-primary uppercase">
                {t("Niveau {niveau} sur {niveauMax} · {stade}", { niveau: m.niveau, niveauMax: m.niveauMax, stade: m.stade })}
              </span>
              <span className="rounded-full bg-secondary-container px-2 py-0.5 text-caption font-semibold text-on-secondary-container">
                {t("+{variationMois} pts ce mois", { variationMois: m.variationMois })}
              </span>
            </div>
            <p className="mt-0.5 text-body-sm text-on-surface-variant">{t("Profil d'éligibilité investisseur validé pour audit Due Diligence Pré-Série A.")}</p>
            <div className="mt-2 flex items-center gap-space-md text-caption text-on-surface-variant">
              <span>
                {t("Émis le:")} <strong>{p.emisLe}</strong>
              </span>
              <span>•</span>
              <span className="font-semibold text-secondary">{t("Valide jusqu'au: {valideJusquau} ({joursRestants} jours)", { valideJusquau: p.valideJusquau, joursRestants: p.joursRestants })}</span>
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1 md:flex-col md:items-end">
          <span className="text-caption text-outline">{t("Référentiel opposable")}</span>
          <span className="text-label-sm font-semibold text-primary">{m.referentiel}</span>
          <span className="text-caption text-on-surface-variant">{t("Norme UEMOA / VC Africa")}</span>
        </div>
      </div>

      <div className="mt-space-xl">
        <div className="mb-space-md flex items-center justify-between">
          <h3 className="text-headline-sm text-primary">{t("Cartographie des {length} Domaines de Contrôle", { length: p.domaines.length })}</h3>
          <span className="text-caption text-on-surface-variant">{t("Mise à jour en temps réel par les preuves")}</span>
        </div>
        <div className="space-y-space-md">
          {p.domaines.map((d) => (
            <LigneDomaine key={d.numero} domaine={d} />
          ))}
        </div>
      </div>

      <div className="mt-space-2xl">
        <div className="mb-space-sm flex items-center justify-between">
          <h3 className="text-headline-sm text-primary">{t("{length} Pièces Probatoires Scellées (eIDAS)", { length: p.pieces.length })}</h3>
          <span className="flex items-center gap-1 text-caption font-semibold text-secondary">
            <Icon name="fingerprint" size="sm" />
            {t("Tous documents horodatés")}
          </span>
        </div>
        <div className="space-y-space-xs">
          {p.pieces.map((piece) => (
            <div key={piece.id} className="flex items-center justify-between rounded-lg bg-surface-container-low p-space-sm transition-colors hover:bg-surface-container">
              <div className="flex min-w-0 items-center gap-space-sm">
                <Icon name="lock" size="lg" className="text-secondary" />
                <div className="min-w-0">
                  <p className="truncate text-label-md font-semibold text-on-surface">{t(piece.titre)}</p>
                  <p className="font-mono text-caption text-on-surface-variant">{piece.empreinte}</p>
                </div>
              </div>
              <span className="rounded bg-secondary-container px-2 py-0.5 text-caption font-semibold whitespace-nowrap text-on-secondary-container">{t(piece.label)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-space-2xl flex flex-col items-center justify-between gap-space-lg rounded-lg bg-surface-container-low/70 p-space-lg pt-space-xl md:flex-row">
        <div className="flex items-center gap-space-md">
          <div className="flex shrink-0 flex-col items-center rounded-lg bg-surface-container-lowest p-2 shadow-xs">
            <QrSceau />
          </div>
          <div className="flex flex-col">
            <span className="text-label-sm font-semibold text-primary">{t("Sceau d'Intégrité Blockchain")}</span>
            <span className="text-caption text-on-surface-variant">{t("Scanner pour vérifier l'authenticité sur la chaîne publique Govern One Trust Network")}</span>
            <code className="mt-1 font-mono text-caption text-secondary">ID: {p.sceau.identifiant}</code>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-space-lg text-right">
          <div className="flex flex-col items-end">
            <span className="text-caption text-outline">{t("Certificateur Tiers")}</span>
            <span className="text-label-sm font-semibold text-primary">{p.sceau.certificateur}</span>
            <span className="text-caption text-secondary">{p.sceau.certificateurQualite}</span>
          </div>
          <div className="flex flex-col items-end border-l border-surface-container-highest pl-space-md">
            <span className="text-caption text-outline">{t("Autorité Technique")}</span>
            <span className="text-label-sm font-semibold text-primary">{p.sceau.autorite}</span>
            <span className="text-caption text-secondary">{p.sceau.autoriteQualite}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Barre d'impression / export sous le certificat. */
export async function BarreExport() {
  const t = await getT();
  return (
    <div className="flex items-center justify-between rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="flex items-center gap-space-xs text-caption text-on-surface-variant">
        <Icon name="print" size="md" className="text-secondary" />
        <span>{t("Imprimable directement pour comités de crédit ou assemblées générales")}</span>
      </div>
      <div className="flex items-center gap-space-sm">
        <ToastButton
          toast={t("Code d'intégration copié")}
          toastDescription={t("Collez le badge .svg sur votre site ou votre deck investisseur.")}
          className={cn("inline-flex items-center gap-1.5 rounded-lg px-space-md py-1.5 text-label-sm transition-colors", BOUTON_TONAL)}
        >
          <Icon name="code" size="sm" />
          <span>{t("Intégrer le badge (.svg)")}</span>
        </ToastButton>
        <ToastButton toast={t("PDF A4 scellé téléchargé")} className={cn("inline-flex items-center gap-1.5 rounded-lg px-space-md py-1.5 text-label-sm transition-colors", BOUTON_PRINCIPAL)}>
          <Icon name="download" size="sm" />
          <span>{t("Télécharger PDF A4 scellé")}</span>
        </ToastButton>
      </div>
    </div>
  );
}

function Evenement({ e }: { e: EvenementJournal }) {
  return (
    <div className="flex items-start gap-space-sm">
      <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-secondary" />
      <div className="flex-1">
        <p className="text-body-sm text-on-surface">
          <strong>{e.acteur}</strong> {e.action}
          {e.document && (
            <>
              {" "}
              <em>{e.document}</em>
            </>
          )}
          {e.suite && (e.suite === "." ? e.suite : ` ${e.suite}`)}
        </p>
        <div className="mt-0.5 flex items-center gap-space-sm text-caption text-on-surface-variant">
          <span>{e.date}</span>
          <span>•</span>
          {e.detailType === "code" ? <code className="font-mono text-outline">{e.detail}</code> : <span className="font-medium text-secondary">{e.detail}</span>}
        </div>
      </div>
    </div>
  );
}

/** Journal des consultations investisseurs. */
export async function JournalConsultations({ journal, statistiques: s }: Pick<PasseportStartup, "journal" | "statistiques">) {
  const t = await getT();
  return (
    <div className="rounded-xl bg-surface-container-lowest p-space-xl shadow-md">
      <div className="mb-space-md flex items-center justify-between">
        <div>
          <h3 className="text-headline-sm text-primary">{t("Signaux d'Intérêt VC & Journal Live")}</h3>
          <p className="text-caption text-on-surface-variant">{t("Traçabilité légale eIDAS de chaque consultation")}</p>
        </div>
        <Icon name="stream" size="lg" className="text-secondary" />
      </div>
      <div className="space-y-space-md">
        {journal.map((e) => (
          <Evenement key={e.id} e={e} />
        ))}
      </div>
      <div className="mt-space-lg flex items-center justify-between border-t border-surface-container-high pt-space-md text-caption text-on-surface-variant">
        <span>
          <strong className="tabular">{s.vuesUniques}</strong> {t("vues uniques")}
        </span>
        <span>•</span>
        <span>
          <strong className="tabular">{s.telechargements}</strong> {t("téléchargements PDF")}
        </span>
        <span>•</span>
        <span className="font-semibold text-secondary">{t("{anomalies} anomalie d'accès", { anomalies: s.anomalies })}</span>
      </div>
    </div>
  );
}

/** Aperçu du mémo Due Diligence 1-page. */
export async function MemoDueDiligence() {
  const t = await getT();
  return (
    <div id="memo-due-diligence" className="scroll-mt-32 rounded-xl border-t-4 border-secondary bg-surface-container-lowest p-space-xl shadow-md">
      <div className="flex flex-col items-start justify-between gap-space-lg md:flex-row md:items-center">
        <div className="flex items-start gap-space-md">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-surface-container-low text-primary">
            <Icon name="feed" size="3xl" className="text-secondary" />
          </div>
          <div>
            <div className="flex items-center gap-space-xs">
              <span className="rounded bg-primary-container px-2 py-0.5 text-caption font-semibold text-on-primary">{t("Aperçu de l'export")}</span>
              <h3 className="text-headline-sm text-primary">{t("Mémo Synthétique Due Diligence (Format 1-Page VC Executive)")}</h3>
            </div>
            <p className="mt-1 text-body-sm text-on-surface-variant">
              {t("Résumé standardisé destiné aux réunions du comité d'investissement (IC Memo). Prêt à joindre à votre Data Room virtuelle.")}
            </p>
          </div>
        </div>
        <div className="flex w-full shrink-0 items-center gap-space-sm md:w-auto">
          <ToastButton
            toast={t("Prévisualisation du mémo")}
            toastDescription={t("Mémo IC 1-page généré à partir du passeport (Niveau 2, 48/100).")}
            toastTone="info"
            className={cn("inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-space-md py-2 text-label-md transition-colors md:flex-initial", BOUTON_TONAL)}
          >
            <Icon name="visibility" size="md" />
            <span>{t("Prévisualiser")}</span>
          </ToastButton>
          <ToastButton
            toast={t("Mémo exporté (.PDF)")}
            toastDescription={t("Filigrane dynamique appliqué.")}
            className={cn("inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-space-md py-2 text-label-md transition-colors md:flex-initial", BOUTON_PRINCIPAL)}
          >
            <Icon name="download_for_offline" size="md" />
            <span>{t("Exporter Mémo (.PDF)")}</span>
          </ToastButton>
        </div>
      </div>
    </div>
  );
}
