import Link from "next/link";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { FamilleRisque, IndicateurRapport, NoticeMethodologique, RemediationFiliale, SegmentRemediation, TendanceConformite, TonIndicateur } from "@/types/rapports";
import { getT } from "@/i18n/serveur";

const TON_TEXTE: Record<TonIndicateur, string> = { primary: "text-primary", secondary: "text-secondary", tertiary: "text-tertiary" };
const CARTE = "space-y-space-md rounded-xl bg-surface-container-lowest p-space-xl shadow-xs";
const TITRE_CARTE = "text-headline-sm font-bold text-primary";

function LienDetail({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className="inline-flex shrink-0 items-center gap-1 text-label-sm font-semibold text-secondary hover:underline">
      <span>{children}</span>
      <Icon name="north_east" size="sm" />
    </Link>
  );
}

/** Quatre indicateurs clés de l'aperçu consolidé. */
export async function IndicateursRapport({ indicateurs }: { indicateurs: IndicateurRapport[] }) {
  const t = await getT();
  return (
    <section className="grid grid-cols-1 gap-space-xl sm:grid-cols-2 lg:grid-cols-4">
      {indicateurs.map((k) => (
        <div key={k.id} className="space-y-1 rounded-xl bg-surface-container-lowest p-space-xl shadow-xs">
          <div className="flex items-center justify-between text-caption text-outline">
            <span className="text-mini font-semibold tracking-wider uppercase">{t(k.libelle)}</span>
            <Icon name={k.icone} size="md" className={TON_TEXTE[k.iconeTon]} />
          </div>
          <div className="flex items-baseline gap-2">
            <span className={cn("text-headline-lg font-bold tabular", TON_TEXTE[k.valeurTon])}>{k.valeur}</span>
            <span className={cn("inline-flex items-center text-caption tabular", k.complement.ton === "secondary" ? "font-bold text-secondary" : "font-medium text-outline")}>
              {k.complement.icone && <Icon name={k.complement.icone} size="xs" />}
              {t(k.complement.texte)}
            </span>
          </div>
          <div className="text-mini text-on-surface-variant">{t(k.note)}</div>
        </div>
      ))}
    </section>
  );
}

/* Repère du graphique : abscisse 40 → 700, ordonnée calée sur le seuil (y = 72 pour 80 %). */
const X0 = 40;
const PAS_X = 110;
const Y_SEUIL = 72;
const ECHELLE_Y = 3.617;
const yDe = (valeur: number, seuil: number) => Math.round(Y_SEUIL - (valeur - seuil) * ECHELLE_Y);
const trace = (valeurs: number[], seuil: number) => valeurs.map((v, i) => `${i ? "L" : "M"} ${X0 + i * PAS_X},${yDe(v, seuil)}`).join(" ");

/** Courbe d'évolution trimestrielle de la conformité prudentielle. */
export async function TendanceSection({ tendance }: { tendance: TendanceConformite }) {
  const t = await getT();
  const { groupe, senegal, seuil, periodes } = tendance;
  const dernier = groupe.length - 1;
  const xFin = X0 + dernier * PAS_X;
  const yFin = yDe(groupe[dernier], seuil);
  const ligneGroupe = trace(groupe, seuil);
  return (
    <div className={CARTE}>
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h2 className={TITRE_CARTE}>{t("Évolution temporelle de la conformité prudentielle (Tendance 2025-2026)")}</h2>
          <p className="text-body-sm text-on-surface-variant">{t("Comparatif consolidé vs Seuil réglementaire de vigilance BCEAO ({seuil}%) et performances filiales.", { seuil })}</p>
        </div>
        <LienDetail href="/plan-conformite">{t("Voir les données sources (Tableau 1.1)")}</LienDetail>
      </div>
      <div className="flex flex-wrap items-center gap-space-lg pt-1 text-caption">
        <div className="flex items-center gap-2">
          <span className="h-1 w-3.5 rounded bg-primary-container" />
          <span className="font-medium text-on-surface">{t("Groupe Atlantique (Consolidé)")}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-1 w-3.5 rounded bg-secondary" />
          <span className="font-medium text-on-surface">{t("Filiale Sénégal")}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-0.5 w-3.5 border-t-2 border-dashed border-error" />
          <span className="font-medium text-error">{t("Seuil BCEAO minimal opposable ({v1}%)", { v1: seuil.toFixed(1) })}</span>
        </div>
      </div>
      <div className="relative flex h-64 w-full flex-col justify-between rounded-lg bg-surface-container-low p-space-md">
        <div className="pointer-events-none absolute inset-x-8 inset-y-6 flex flex-col justify-between opacity-40">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="w-full border-b border-outline-variant/60" />
          ))}
        </div>
        <svg
          className="relative z-10 h-full w-full overflow-visible"
          preserveAspectRatio="none"
          viewBox="0 0 760 180"
          role="img"
          aria-label={t("Conformité consolidée : {v1}% au {v2}", { v1: groupe[dernier], v2: periodes[dernier] })}
        >
          <line className="stroke-error" strokeDasharray="4 4" strokeWidth="1.5" x1="20" x2="740" y1={Y_SEUIL} y2={Y_SEUIL} />
          <text className="fill-error font-sans" fontSize="10" fontWeight="600" x="660" y={Y_SEUIL - 6}>
            {t("SEUIL : {seuil}%", { seuil })}
          </text>
          <defs>
            <linearGradient id="groupeGradient" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" style={{ stopColor: "var(--color-primary-container)", stopOpacity: 0.25 }} />
              <stop offset="100%" style={{ stopColor: "var(--color-primary-container)", stopOpacity: 0 }} />
            </linearGradient>
          </defs>
          <path d={trace(senegal, seuil)} fill="none" className="stroke-secondary" strokeWidth="2" />
          <path d={`${ligneGroupe} L ${xFin},160 L ${X0},160 Z`} fill="url(#groupeGradient)" />
          <path d={ligneGroupe} fill="none" className="stroke-primary" strokeWidth="3" />
          {groupe.map((v, i) =>
            i === dernier ? (
              <circle key={i} cx={xFin} cy={yFin} className="fill-primary stroke-on-primary" r="4.5" strokeWidth="2" />
            ) : (
              <circle key={i} cx={X0 + i * PAS_X} cy={yDe(v, seuil)} className="fill-primary" r="3.5" />
            ),
          )}
          <rect className="fill-primary" height="22" rx="4" width="80" x={xFin - 40} y="10" />
          <text className="fill-on-primary font-sans" fontSize="11" fontWeight="600" textAnchor="middle" x={xFin} y="25">
            {t("{v1}% (Cons.)", { v1: groupe[dernier] })}
          </text>
        </svg>
        <div className="flex justify-between px-4 pt-2 text-mini text-outline">
          {periodes.map((p, i) => (
            <span key={p} className={i === dernier ? "font-bold text-primary" : undefined}>
              {p}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

const NIVEAUX = [
  { cle: "critique", libelle: "Critique", classe: "bg-error" },
  { cle: "eleve", libelle: "Élevé", classe: "bg-risk-eleve" },
  { cle: "modere", libelle: "Modéré", classe: "bg-risk-modere" },
  { cle: "faible", libelle: "Faible", classe: "bg-risk-faible" },
] as const;

/** Barres empilées des risques résiduels par famille. */
export async function FamillesRisques({ familles }: { familles: FamilleRisque[] }) {
  const t = await getT();
  return (
    <div className={CARTE}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className={TITRE_CARTE}>{t("Risques Résiduels par Famille")}</h3>
          <p className="text-body-sm text-on-surface-variant">{t("Cartographie d'exposition nette après mesures de contrôle.")}</p>
        </div>
        <LienDetail href="/risques/cartographie">{t("Détail (2.4)")}</LienDetail>
      </div>
      <div className="flex items-center gap-3 text-caption">
        {NIVEAUX.map((n) => (
          <span key={n.cle} className="inline-flex items-center gap-1">
            <span className={cn("h-2.5 w-2.5 rounded-xs", n.classe)} />
            {t(n.libelle)}
          </span>
        ))}
      </div>
      <div className="space-y-3 pt-1">
        {familles.map((f) => (
          <div key={f.id} className="space-y-1">
            <div className="flex justify-between text-body-sm">
              <span className="font-medium text-on-surface">{t(f.libelle)}</span>
              <span className="text-caption font-medium text-outline">{f.resume}</span>
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-md bg-surface-container">
              {NIVEAUX.map((n) => (
                <div key={n.cle} className={cn("h-full", n.classe)} style={{ width: `${f.repartition[n.cle]}%` }} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const SEGMENTS: Record<SegmentRemediation["id"], { barre: string; legende: string }> = {
  cloturees: { barre: "bg-secondary", legende: "font-semibold text-secondary" },
  "en-cours": { barre: "bg-secondary-fixed-dim", legende: "font-medium text-primary" },
  "a-lancer": { barre: "bg-surface-variant", legende: "text-outline" },
  retard: { barre: "bg-error", legende: "font-bold text-error" },
};

/** Avancement des remédiations et ventilation par filiale. */
export async function Remediations({ segments, filiales }: { segments: SegmentRemediation[]; filiales: RemediationFiliale[] }) {
  const t = await getT();
  return (
    <div className={CARTE}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className={TITRE_CARTE}>{t("Remédiations & Plans d'Audit")}</h3>
          <p className="text-body-sm text-on-surface-variant">{t("Suivi des recommandations de la Commission Bancaire et commissaires.")}</p>
        </div>
        <LienDetail href="/audits/recommandations">{t("Détail (3.2)")}</LienDetail>
      </div>
      <div className="space-y-1.5">
        <div className="flex h-4 w-full overflow-hidden rounded-md bg-surface-container">
          {segments.map((s) => (
            <div key={s.id} className={cn("h-full", SEGMENTS[s.id].barre)} style={{ width: `${s.pourcentage}%` }} title={`${s.libelle} (${s.pourcentage}%)`} />
          ))}
        </div>
        <div className="flex items-center justify-between text-caption text-outline tabular">
          {segments.map((s) => (
            <span key={s.id} className={SEGMENTS[s.id].legende}>
              {s.pourcentage}% {t(s.legende)} ({s.nombre})
            </span>
          ))}
        </div>
      </div>
      <div className="pt-2">
        <div className="mb-2 text-caption font-semibold tracking-wider text-outline uppercase">{t("Ventilation par Filiale Bancaire")}</div>
        <div className="divide-y divide-surface-container">
          {filiales.map((f) => (
            <div key={f.filiale} className="flex items-center justify-between py-2 text-body-sm">
              <div className="flex items-center gap-2">
                <span className={cn("h-1.5 w-1.5 rounded-full", f.vigilance ? "bg-secondary-fixed-dim" : "bg-secondary")} />
                <span className="font-medium text-on-surface">{t(f.libelle)}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className={cn("font-bold tabular", f.vigilance ? "text-primary" : "text-secondary")}>{t("{conformite}% conforme", { conformite: f.conformite })}</span>
                <span className={cn("rounded px-2 py-0.5 text-caption text-error tabular", f.vigilance ? "bg-error-container/60 font-bold" : "bg-error-container/40 font-medium")}>
                  {f.retards} {f.retards > 1 ? "retards" : "retard"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Notice méthodologique, signataire et empreinte cryptographique du rapport. */
export async function NoticeSection({ notice, signataire }: { notice: NoticeMethodologique; signataire: string }) {
  const t = await getT();
  return (
    <section className="space-y-space-md rounded-xl bg-surface-container-low p-space-xl shadow-xs">
      <div className="flex flex-col justify-between gap-space-lg md:flex-row md:items-start">
        <div className="max-w-2xl space-y-space-xs">
          <div className="flex items-center gap-2">
            <Icon name="verified_user" size="lg" className="text-primary" />
            <h4 className={TITRE_CARTE}>{t("Notice Méthodologique & Attestation d'Opposabilité")}</h4>
          </div>
          <p className="text-body-sm leading-relaxed text-on-surface-variant">{t(notice.texte)}</p>
          <div className="flex items-center gap-space-md pt-2 text-caption text-outline">
            <span>
              {t("Signataire habilité :")} <strong className="text-on-surface">{signataire}</strong> ({notice.fonctionSignataire})
            </span>
            <span>•</span>
            <span>
              {t("Date d'arrêté :")} <strong className="text-on-surface tabular">{notice.dateArrete}</strong>
            </span>
          </div>
        </div>
        <div className="shrink-0 space-y-2 rounded-lg bg-surface-container-lowest p-space-md shadow-xs md:w-80">
          <div className="flex items-center justify-between">
            <span className="text-tiny font-bold tracking-wider text-outline uppercase">{t("Empreinte Cryptographique")}</span>
            <span className="inline-flex items-center gap-1 rounded bg-secondary-container/40 px-1.5 py-0.5 text-tiny font-bold text-secondary">
              <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
              {t("Scellé WORM")}
            </span>
          </div>
          <div className="rounded bg-surface-container p-2 font-mono text-mini break-all text-on-surface select-all">{notice.empreinte}</div>
          <div className="flex items-center justify-between pt-1 text-caption text-outline">
            <span>{notice.norme}</span>
            <span className="flex items-center gap-0.5 font-semibold text-secondary">
              <Icon name="lock" size="xs" />
              {t("Valide")}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
