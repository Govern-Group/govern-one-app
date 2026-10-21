import Link from "next/link";
import { Icon, ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type {
  DomaineMaturite,
  EtapeParcours,
  Maturite,
  Mentor,
  PrioriteStartup,
  ResumePasseport,
  RessourceJuridique,
  RisqueStartup,
  SeveriteStartup,
  StartupProfil,
  TonDomaine,
} from "@/types/startup";
import { BoutonInviter, BoutonPartagerLien, BoutonQuestionMentor } from "./actions-accueil";

const CARTE = "rounded-xl bg-surface-container-lowest shadow-xs";
const SURTITRE = "text-caption font-semibold tracking-wider text-secondary uppercase";
const PASTILLE = "rounded px-2 py-0.5 text-caption";
const BOUTON_PRINCIPAL = "bg-primary text-on-primary hover:bg-primary-container shadow-xs";
const BOUTON_TONAL = "bg-surface-container text-on-surface hover:bg-surface-container-high";

/** Surtitre composé de segments séparés par « • ». */
function Surtitre({ segments }: { segments: string[] }) {
  return (
    <div className={cn("flex items-center gap-space-xs", SURTITRE)}>
      {segments.map((s, i) => (
        <span key={s} className="contents">
          {i > 0 && <span>•</span>}
          <span>{s}</span>
        </span>
      ))}
    </div>
  );
}

/** Bandeau de bienvenue. */
export function BanniereAccueil({ profil, maturite, etapeActive }: { profil: StartupProfil; maturite: Maturite; etapeActive: number }) {
  return (
    <div className={cn("relative overflow-hidden p-space-2xl", CARTE)}>
      <div className="pointer-events-none absolute -top-16 -right-16 h-80 w-80 rounded-full bg-secondary-container/20 blur-3xl" />
      <div className="pointer-events-none absolute right-1/3 -bottom-20 h-64 w-64 rounded-full bg-primary-fixed/30 blur-2xl" />
      <div className="relative flex flex-col justify-between gap-space-xl xl:flex-row xl:items-center">
        <div className="max-w-3xl space-y-space-sm">
          <div className="flex flex-wrap items-center gap-space-sm">
            <span className="inline-flex items-center gap-1.5 rounded bg-secondary-container px-2.5 py-1 text-caption font-semibold text-on-secondary-container">
              <Icon name="rocket_launch" size="xs" />
              Incubateur {profil.incubateurCourt} • {profil.cohorte}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded bg-surface-container-high px-2.5 py-1 text-caption font-medium text-on-surface-variant">
              <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
              Statut : Prêt pour Due Diligence à <span className="tabular">{maturite.preparationDueDiligence}%</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded bg-surface-container px-2 py-0.5 text-caption text-on-surface-variant">{profil.sandbox}</span>
          </div>
          <h1 className="text-headline-lg tracking-tight text-primary">Bonjour {profil.dirigeante.prenom}, bienvenue sur votre cockpit de gouvernance</h1>
          <p className="text-body-md leading-relaxed text-on-surface-variant">
            Structurez votre conformité pas-à-pas, rassurez vos investisseurs et préparez sereinement votre Due Diligence Série A.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-space-sm">
          <BoutonInviter />
          <Link
            href="#parcours"
            className={cn("inline-flex h-10 items-center gap-space-xs rounded-lg px-space-lg text-label-md font-semibold transition-colors", BOUTON_PRINCIPAL)}
          >
            <span>Reprendre mon parcours (Étape {etapeActive})</span>
            <Icon name="arrow_forward" size="md" />
          </Link>
        </div>
      </div>
    </div>
  );
}

const BARRE_DOMAINE: Record<TonDomaine, string> = {
  secondary: "bg-secondary",
  "secondary-container": "bg-secondary-container",
  "surface-tint": "bg-surface-tint",
  outline: "bg-outline",
};

/** Carte « Niveau de Maturité GRC ». */
export function CarteMaturite({ maturite: m, domaines }: { maturite: Maturite; domaines: DomaineMaturite[] }) {
  return (
    <div className={cn("flex flex-col justify-between space-y-space-xl p-space-2xl lg:col-span-7", CARTE)}>
      <div className="space-y-space-md">
        <div className="flex items-start justify-between gap-space-md">
          <div>
            <Surtitre segments={["Évaluation Continue", `Référentiel ${m.referentiel}`]} />
            <h2 className="mt-1 text-headline-md text-primary">
              Niveau de Maturité GRC : Niveau {m.niveau} sur {m.niveauMax}
            </h2>
            <p className="text-body-sm text-on-surface-variant">
              Stade : <span className="font-semibold text-on-surface">{m.stade}</span> • {m.progression}% vers le {m.niveauSuivant}
            </p>
          </div>
          <div className="shrink-0 rounded-lg bg-surface-container-low px-space-md py-space-sm text-right">
            <div className="flex items-baseline justify-end gap-1">
              <span className="text-headline-xl font-bold text-primary tabular">{m.score}</span>
              <span className="text-label-md text-outline">/100</span>
            </div>
            <span className="inline-flex items-center gap-0.5 text-caption font-semibold text-secondary">
              <Icon name="trending_up" size="xs" />+{m.variationMois} pts ce mois
            </span>
          </div>
        </div>
        <div className="space-y-1.5 rounded-lg bg-surface-container-low p-space-md">
          <div className="flex items-center justify-between text-label-sm">
            <span className="flex items-center gap-1.5 font-semibold text-on-surface">
              <Icon name="flag" size="sm" className="text-secondary" />
              {m.actionsRestantes} actions restantes pour valider le Niveau {m.niveau + 1}
            </span>
            <span className="font-bold text-primary tabular">{m.progression}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-container-high">
            <div className="h-full rounded-full bg-secondary transition-all duration-500" style={{ width: `${m.progression}%` }} />
          </div>
        </div>
        <div className="space-y-2.5 pt-space-xs">
          <span className="text-caption font-semibold tracking-wider text-outline uppercase">Couverture par domaine réglementaire</span>
          <div className="grid grid-cols-1 gap-x-space-xl gap-y-2.5 pt-1 md:grid-cols-2">
            {domaines.map((d, i) => (
              <div key={d.numero} className={cn("space-y-1", i === domaines.length - 1 && domaines.length % 2 === 1 && "md:col-span-2")}>
                <div className="flex justify-between text-caption text-on-surface">
                  <span className="truncate">
                    {d.numero}. {d.libelle}
                  </span>
                  <span className="font-semibold text-primary tabular">{d.pourcentage}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container">
                  <div className={cn("h-full rounded-full", BARRE_DOMAINE[d.ton])} style={{ width: `${d.pourcentage}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-space-sm rounded-lg bg-surface-container-low p-space-sm text-caption text-on-surface-variant">
        <div className="flex items-center gap-2">
          <Icon name="workspace_premium" size="md" className="text-secondary" />
          <span>
            <strong>Prochain jalon au Niveau {m.niveau + 1} :</strong> {m.prochainJalon}
          </span>
        </div>
        <Icon name="lock_clock" size="sm" className="text-outline" />
      </div>
    </div>
  );
}

/** Carte « Passeport de Maturité Investisseur ». */
export function CartePasseport({ passeport: p }: { passeport: ResumePasseport }) {
  const indicateurs = [
    { valeur: p.documentsAudites, libelle: "Documents audités", ton: "text-primary" },
    { valeur: p.risquesMaitrises, libelle: "Risques maîtrisés", ton: "text-secondary" },
    { valeur: p.nonConformitesCritiques, libelle: "Non-conformité critique", ton: "text-primary" },
  ];
  return (
    <div className={cn("flex flex-col justify-between space-y-space-lg p-space-2xl lg:col-span-5", CARTE)}>
      <div className="space-y-space-md">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <span className={SURTITRE}>Garantie Tiers de Confiance</span>
            <h2 className="text-headline-md text-primary">Passeport de Maturité Investisseur</h2>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-container text-on-primary shadow-xs">
            <Icon name="verified" size="3xl" />
          </div>
        </div>
        <div className="space-y-space-xs rounded-lg bg-surface-container-low p-space-md">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-label-sm font-semibold text-primary">
              <Icon name="security" size="sm" className="text-secondary" />
              Passeport Vérifié Govern One
            </span>
            <span className={cn(PASTILLE, "bg-secondary-container font-semibold text-on-secondary-container")}>Valide {p.validiteJours} jours</span>
          </div>
          <p className="text-body-sm text-on-surface-variant">
            Lien public sécurisé actif pour vos investisseurs &amp; fonds VC (<span className="font-semibold text-on-surface">{p.investisseurs}</span>).
          </p>
        </div>
        <div className="grid grid-cols-3 gap-space-sm py-space-xs">
          {indicateurs.map((k) => (
            <div key={k.libelle} className="rounded-lg bg-surface-container p-space-sm text-center">
              <span className={cn("text-headline-sm font-bold tabular", k.ton)}>{k.valeur}</span>
              <p className="mt-0.5 text-caption leading-tight text-on-surface-variant">{k.libelle}</p>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between rounded-lg bg-surface p-space-sm text-caption text-on-surface-variant">
          <div className="flex items-center gap-2 truncate">
            <Icon name="key" size="sm" className="text-outline" />
            <span className="truncate font-mono">{p.lienCourt}</span>
          </div>
          <span className="shrink-0 text-caption font-semibold text-secondary">Filigrane actif</span>
        </div>
      </div>
      <div className="space-y-space-sm pt-space-xs">
        <BoutonPartagerLien lien={p.lien} />
        <div className="grid grid-cols-2 gap-space-sm">
          <ToastButton
            toast="Mémo PDF généré"
            toastDescription="Le mémo Due Diligence (1 page) est prêt au téléchargement."
            className={cn("inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-space-sm text-label-sm font-semibold transition-colors", BOUTON_TONAL)}
          >
            <Icon name="picture_as_pdf" size="sm" />
            <span className="truncate">Mémo PDF (1 page)</span>
          </ToastButton>
          <Link
            href="/startup/passeport"
            className={cn("inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-space-sm text-label-sm font-semibold transition-colors", BOUTON_TONAL)}
          >
            <Icon name="visibility" size="sm" />
            <span className="truncate">Aperçu public</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

function EtapeComplete({ etape: e }: { etape: EtapeParcours }) {
  return (
    <div className="group relative flex items-start gap-space-lg">
      <div className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-on-secondary shadow-xs">
        <Icon name={e.icone} size="lg" />
      </div>
      <div className="flex-1 space-y-space-xs rounded-xl bg-surface-container-low p-space-lg transition-colors hover:bg-surface-container">
        <div className="flex flex-wrap items-center justify-between gap-space-xs">
          <span className="text-label-md font-semibold text-primary">
            Étape {e.numero} : {e.titre}
          </span>
          <div className="flex items-center gap-space-xs">
            <span className={cn(PASTILLE, "bg-secondary-container font-semibold text-on-secondary-container")}>Complété ✓ ({e.progression}%)</span>
            <span className="text-caption text-outline">{e.duree}</span>
          </div>
        </div>
        <p className="text-body-sm text-on-surface-variant">{e.description}</p>
        <div className="flex items-center gap-space-md pt-1 text-caption font-semibold text-secondary">
          <span className="inline-flex items-center gap-1">
            <Icon name="attachment" size="xs" />
            {e.piecesArchivees} documents archivés au coffre-fort
          </span>
          <ToastButton
            toast="Coffre-fort des preuves"
            toastDescription={`${e.piecesArchivees} pièces de l'étape ${e.numero} sont archivées et horodatées.`}
            toastTone="info"
            className="flex items-center gap-0.5 hover:underline"
          >
            Revoir les pièces →
          </ToastButton>
        </div>
      </div>
    </div>
  );
}

function EtapeEnCours({ etape: e }: { etape: EtapeParcours }) {
  return (
    <div className="relative flex items-start gap-space-lg">
      <div className="relative z-10 flex h-9 w-9 shrink-0 animate-pulse items-center justify-center rounded-full bg-primary text-on-primary shadow-xs ring-4 ring-secondary-container/40">
        <Icon name={e.icone} size="lg" />
      </div>
      <div className="flex-1 space-y-space-md rounded-xl bg-surface-container-lowest p-space-lg shadow-xs ring-2 ring-primary/10">
        <div className="flex flex-wrap items-center justify-between gap-space-xs">
          <div className="flex items-center gap-space-xs">
            <span className="text-label-md font-bold text-primary">
              Étape {e.numero} : {e.titre}
            </span>
            <span className={cn(PASTILLE, "bg-secondary font-semibold text-on-secondary")}>En cours (Étape active)</span>
          </div>
          <span className="flex items-center gap-1 text-caption font-semibold text-secondary">
            <Icon name="timer" size="xs" />
            {e.duree}
          </span>
        </div>
        <p className="text-body-sm text-on-surface-variant">{e.description}</p>
        <div className="grid grid-cols-1 gap-space-xs rounded-lg bg-surface-container-low p-space-sm text-caption text-on-surface sm:grid-cols-2">
          {e.checklist?.map((c) => (
            <div key={c.libelle} className={cn("flex items-center gap-1.5 font-medium", c.fait ? "text-secondary" : "text-outline")}>
              <Icon name={c.fait ? "check_circle" : "radio_button_unchecked"} size="sm" />
              <span>{c.libelle}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between pt-space-xs">
          <span className="text-caption text-outline">Progression étape: {e.progression}%</span>
          <ToastButton
            toast={`Étape ${e.numero} reprise`}
            toastDescription="Reprise de la cartographie initiale : 2 risques restent à catégoriser."
            toastTone="info"
            className={cn("inline-flex h-9 items-center gap-1.5 rounded-lg px-space-md text-label-sm font-semibold transition-colors", BOUTON_PRINCIPAL)}
          >
            <span>Continuer l&apos;étape</span>
            <Icon name="arrow_outward" size="sm" />
          </ToastButton>
        </div>
      </div>
    </div>
  );
}

function EtapeAVenir({ etape: e }: { etape: EtapeParcours }) {
  return (
    <div className="group relative flex items-start gap-space-lg opacity-90">
      <div className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-container-highest text-outline">
        <Icon name={e.icone} size="lg" />
      </div>
      <div className="flex-1 space-y-space-xs rounded-xl bg-surface-container-low p-space-lg">
        <div className="flex flex-wrap items-center justify-between gap-space-xs">
          <span className="text-label-md font-semibold text-on-surface">
            Étape {e.numero} : {e.titre}
          </span>
          <div className="flex items-center gap-space-xs">
            <span className={cn(PASTILLE, "bg-surface-container-highest font-medium text-on-surface-variant")}>À venir</span>
            <span className="text-caption text-outline">{e.duree}</span>
          </div>
        </div>
        <p className="text-body-sm text-on-surface-variant">{e.description}</p>
        {e.modeles && (
          <div className="pt-1">
            <span className="inline-flex items-center gap-1 rounded bg-secondary-container/60 px-2 py-0.5 text-caption font-semibold text-on-secondary-container">
              <Icon name="auto_awesome" size="xs" />
              {e.modeles}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function EtapeVerrouillee({ etape: e }: { etape: EtapeParcours }) {
  return (
    <div className="relative flex items-start gap-space-lg opacity-60">
      <div className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-container text-outline">
        <Icon name={e.icone} size="md" />
      </div>
      <div className="flex flex-1 items-center justify-between gap-space-sm rounded-xl bg-surface-container-low p-space-md">
        <div>
          <h4 className="text-label-md font-semibold text-on-surface">
            Étape {e.numero} : {e.titre}
          </h4>
          <p className="text-caption text-outline">{e.description}</p>
        </div>
        <span className={cn(PASTILLE, "bg-surface-container text-outline")}>Verrouillé</span>
      </div>
    </div>
  );
}

const ETAPES = { complete: EtapeComplete, "en-cours": EtapeEnCours, "a-venir": EtapeAVenir, verrouille: EtapeVerrouillee };

/** Parcours guidé en 6 étapes (ancre #parcours). */
export function ParcoursGuide({ etapes, etapeActive }: { etapes: EtapeParcours[]; etapeActive: number }) {
  return (
    <section id="parcours" className={cn("scroll-mt-20 space-y-space-xl p-space-2xl", CARTE)}>
      <div className="flex flex-col justify-between gap-space-sm sm:flex-row sm:items-center">
        <div>
          <Surtitre segments={["Méthodologie Éprouvée", "Roadmap Réglementaire"]} />
          <h2 className="mt-1 text-headline-md text-primary">Parcours Guidé Startup : De l&apos;incorporation à la Série A</h2>
        </div>
        <span className="self-start rounded-full bg-secondary-container px-2.5 py-1 text-caption font-semibold text-on-secondary-container sm:self-auto">
          Étape active : {etapeActive} sur {etapes.length}
        </span>
      </div>
      <div className="relative space-y-space-md pl-4">
        <div className="absolute top-6 bottom-6 left-7.75 w-0.5 bg-surface-container-highest" />
        {etapes.map((e) => {
          const Etape = ETAPES[e.statut];
          return <Etape key={e.numero} etape={e} />;
        })}
      </div>
    </section>
  );
}

const SEVERITES: Record<SeveriteStartup, { libelle: string; classes: string }> = {
  critique: { libelle: "Critique", classes: "bg-error-container text-on-error-container" },
  eleve: { libelle: "Élevé", classes: "bg-tertiary-fixed text-tertiary" },
  moyen: { libelle: "Moyen", classes: "bg-secondary-fixed text-on-secondary-fixed-variant" },
};

function LigneRisque({ risque: r }: { risque: RisqueStartup }) {
  const s = SEVERITES[r.severite];
  return (
    <div className="space-y-space-sm rounded-xl bg-surface-container-low p-space-lg transition-colors hover:bg-surface-container">
      <div className="flex flex-wrap items-center justify-between gap-space-xs">
        <div className="flex items-center gap-space-sm">
          <span className={cn(PASTILLE, "bg-surface-container-high font-mono font-bold text-on-surface tabular")}>{r.id}</span>
          <span className="text-label-md font-semibold text-primary">{r.titre}</span>
        </div>
        <div className="flex items-center gap-space-sm">
          <span className={cn(PASTILLE, "font-semibold", s.classes)}>Sévérité : {s.libelle}</span>
          <span className="text-caption text-outline">{r.categorie}</span>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-space-md pt-1 text-body-sm text-on-surface-variant">
        <div className="flex items-center gap-2">
          <span className={cn("h-2 w-2 rounded-full", r.pastille === "secondary" ? "bg-secondary" : "bg-surface-tint")} />
          <span>
            <strong>Statut :</strong> {r.statut}
          </span>
        </div>
        <div className="flex items-center gap-space-md text-caption text-on-surface">
          <span className="inline-flex items-center gap-1">
            <Icon name={r.suivi.icone} size="sm" className="text-outline" />
            {r.suivi.libelle}
            {r.suivi.valeur && <strong>{r.suivi.valeur}</strong>}
          </span>
          <ToastButton
            toast={`Risque ${r.id} ouvert en édition`}
            toastDescription={r.titre}
            toastTone="info"
            className="font-semibold text-secondary hover:underline"
          >
            Modifier →
          </ToastButton>
        </div>
      </div>
    </div>
  );
}

/** Registre des risques simplifié (ancre #risques). */
export function RegistreRisques({ risques, catalogue, modeles }: { risques: RisqueStartup[]; catalogue: number; modeles: number }) {
  return (
    <section id="risques" className={cn("scroll-mt-20 space-y-space-lg p-space-2xl", CARTE)}>
      <div className="flex flex-col justify-between gap-space-md sm:flex-row sm:items-center">
        <div>
          <Surtitre segments={["Cartographie Prêt-à-l'emploi", "FinTech Edition"]} />
          <h2 className="mt-1 text-headline-md text-primary">Registre des Risques Simplifié (Prévisualisation)</h2>
          <p className="text-body-sm text-on-surface-variant">
            Risques typiques pré-identifiés pour votre secteur FinTech &amp; Paiements mobiles. Validez ou ajustez vos mesures.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-space-xs">
          <ToastButton
            toast="Bibliothèque de modèles"
            toastDescription={`${modeles} modèles de risques FinTech disponibles.`}
            toastTone="info"
            className={cn("inline-flex h-9 items-center gap-1 rounded-lg px-space-sm text-label-sm font-semibold transition-colors", BOUTON_TONAL)}
          >
            <Icon name="library_books" size="sm" />
            <span>Bibliothèque ({modeles} modèles)</span>
          </ToastButton>
          <ToastButton
            toast="Nouveau risque ajouté au registre"
            toastDescription="Complétez sa sévérité et son responsable."
            className={cn("inline-flex h-9 items-center gap-1 rounded-lg px-space-md text-label-sm font-semibold transition-colors", BOUTON_PRINCIPAL)}
          >
            <Icon name="add" size="sm" />
            <span>Ajouter un risque</span>
          </ToastButton>
        </div>
      </div>
      <div className="space-y-space-sm">
        {risques.map((r) => (
          <LigneRisque key={r.id} risque={r} />
        ))}
      </div>
      <div className="flex items-center justify-between pt-space-xs text-caption text-on-surface-variant">
        <span>
          Affichage de {risques.length} risques prioritaires sur un catalogue de {catalogue} suggérés.
        </span>
        <Link href="/startup#risques" className="inline-flex items-center gap-1 font-semibold text-secondary hover:underline">
          Consulter la matrice complète
          <Icon name="arrow_forward" size="xs" />
        </Link>
      </div>
    </section>
  );
}

/** Priorités réalisables de la semaine. */
export function PrioritesSemaine({ priorites }: { priorites: PrioriteStartup[] }) {
  return (
    <div className={cn("space-y-space-md p-space-xl", CARTE)}>
      <div className="flex items-center justify-between">
        <div>
          <span className={SURTITRE}>Priorités Réalisables</span>
          <h3 className="text-headline-sm text-primary">Cette semaine ({priorites.length} actions)</h3>
        </div>
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary-container text-caption font-bold text-on-secondary-container">
          {priorites.length}
        </span>
      </div>
      <div className="space-y-space-sm">
        {priorites.map((p) => (
          <div key={p.id} className="space-y-space-xs rounded-xl bg-surface-container-low p-space-md transition-colors hover:bg-surface-container">
            <div className="flex items-start justify-between gap-space-xs">
              <span className={cn(PASTILLE, "bg-surface-container font-medium text-on-surface-variant")}>
                {p.domaine} • {p.duree}
              </span>
              <span
                className={cn(
                  "text-caption",
                  p.etiquetteMiseEnAvant ? cn(PASTILLE, "bg-secondary-container font-semibold text-on-secondary-container") : "text-outline",
                )}
              >
                {p.etiquette}
              </span>
            </div>
            <h4 className="text-label-md font-semibold text-primary">{p.titre}</h4>
            <p className="text-body-sm text-on-surface-variant">{p.description}</p>
            <ToastButton
              toast={p.action.toast}
              className={cn(
                "inline-flex h-control-sm w-full items-center justify-center gap-1.5 rounded-lg px-space-md text-label-sm font-semibold transition-colors",
                p.action.principal ? BOUTON_PRINCIPAL : BOUTON_TONAL,
              )}
            >
              <Icon name={p.action.icone} size="sm" />
              <span>{p.action.libelle}</span>
            </ToastButton>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Boîte à outils juridiques. */
export function BoiteOutils({ ressources }: { ressources: RessourceJuridique[] }) {
  return (
    <div className={cn("space-y-space-md p-space-xl", CARTE)}>
      <div>
        <span className={SURTITRE}>Ressources Juridiques Validées</span>
        <h3 className="text-headline-sm text-primary">Boîte à Outils &amp; Modèles d&apos;experts</h3>
      </div>
      <div className="space-y-space-sm">
        {ressources.map((r) => (
          <ToastButton
            key={r.titre}
            toast="Téléchargement lancé"
            toastDescription={r.titre}
            className="group block w-full space-y-1 rounded-xl bg-surface-container-low p-space-md text-left transition-colors hover:bg-surface-container"
          >
            <div className="flex items-center justify-between">
              <span className="text-label-md font-semibold text-on-surface transition-colors group-hover:text-primary">{r.titre}</span>
              <Icon name={r.icone} size="md" className="text-outline transition-colors group-hover:text-primary" />
            </div>
            <p className="text-caption text-on-surface-variant">{r.description}</p>
          </ToastButton>
        ))}
      </div>
    </div>
  );
}

/** Support souverain : mentor GRC dédié. */
export function SupportMentor({ mentor: m }: { mentor: Mentor }) {
  return (
    <div className={cn("space-y-space-md p-space-xl", CARTE)}>
      <div>
        <span className={SURTITRE}>Support Souverain</span>
        <h3 className="text-headline-sm text-primary">Besoin d&apos;un coup de main ?</h3>
      </div>
      <div className="flex items-start gap-space-md rounded-xl bg-surface-container-low p-space-md">
        <div className="relative shrink-0">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-on-primary">
            <Icon name="gavel" size="2xl" />
          </div>
          <span className="absolute -right-1 -bottom-1 h-3.5 w-3.5 rounded-full bg-secondary ring-2 ring-surface-container-lowest" />
        </div>
        <div className="space-y-1">
          <h4 className="text-label-md font-semibold text-primary">{m.nom}</h4>
          <p className="text-caption text-on-surface-variant">
            {m.cabinet} • {m.role}
          </p>
          <div className="pt-1">
            <span className="inline-flex items-center gap-1 text-caption font-semibold text-secondary">
              <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
              {m.disponibilite}
            </span>
          </div>
        </div>
      </div>
      <div className="space-y-space-xs pt-space-xs">
        <BoutonQuestionMentor mentor={m.nom} cabinet={m.cabinetCourt} delai={m.delaiReponse} />
        <div className="pt-1 text-center">
          <ToastButton
            toast="FAQ Startup & Guides pratiques"
            toastDescription="Le centre d'aide s'ouvre dans « Aide & Support »."
            toastTone="info"
            className="inline-flex items-center gap-1 text-caption text-on-surface-variant transition-colors hover:text-primary"
          >
            <Icon name="menu_book" size="xs" />
            Consulter la FAQ Startup &amp; Guides pratiques
          </ToastButton>
        </div>
      </div>
    </div>
  );
}

/** Pied de page de certification. */
export function PiedStartup() {
  const segments = [
    "Certifié conforme aux standards de gouvernance pour investisseurs de capital-risque & incubateurs partenaires",
    "Juridictions UEMOA, CEMAC & OHADA",
  ];
  return (
    <div className="py-space-lg text-center text-caption text-outline">
      <div className="flex flex-wrap items-center justify-center gap-space-sm">
        <span className="inline-flex items-center gap-1">
          <Icon name="verified_user" size="xs" className="text-secondary" />
          Govern One Startup Edition
        </span>
        {segments.map((s) => (
          <span key={s} className="contents">
            <span>•</span>
            <span>{s}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
