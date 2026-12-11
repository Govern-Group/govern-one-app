import type { ReactNode } from "react";
import { Icon, ToastButton } from "@/components/ui";
import { getT } from "@/i18n/serveur";

type Indicateurs = { disponibles: number; actives: number; obligationsCouvertes: number; derniereCirculaire: string; libelleDernier?: string; libelleActives?: string };

/** Titre du catalogue et actions institutionnelles rapides. */
/** `api` : mode API, description réelle, sans les actions de démonstration. */
export async function EnTeteCatalogue({ api }: { api?: { description: string; actions?: ReactNode } } = {}) {
  const tr = await getT();
  return (
    <header className="flex flex-col justify-between gap-space-lg xl:flex-row xl:items-end">
      <div className="max-w-3xl space-y-1">
        <div className="flex items-center gap-space-xs text-label-sm font-semibold tracking-wider text-primary uppercase">
          <Icon name="verified" size="sm" />
          <span>{tr("Référentiel Juridique Prudentiel & Veille Active")}</span>
        </div>
        <h1 className="text-headline-lg font-semibold tracking-tight text-on-surface">{tr("Catalogue des Packs Réglementaires")}</h1>
        <p className="text-body-md leading-relaxed text-on-surface-variant">
          {api?.description ?? tr("Référentiels réglementaires numérisés, décomposés en obligations opérationnelles auditables et maintenus à jour en continu par nos analystes prudentiels.")}
        </p>
      </div>
      {api ? (
        api.actions
      ) : (
        <div className="flex shrink-0 items-center gap-space-sm">
          <ToastButton
            toast={tr("Veille réglementaire Q1 2025")}
            toastDescription={tr("3 nouveaux textes intégrés depuis le 1er janvier, dont la circulaire BCEAO n°04-2025.")}
            toastTone="info"
            className="flex h-9 items-center gap-space-xs rounded bg-surface-container-lowest px-space-md text-label-md text-on-surface shadow-outline transition-colors hover:bg-surface-container"
          >
            <Icon name="history_edu" className="text-primary-container" />
            <span>{tr("Veille Q1 2025")}</span>
            <span className="h-2 w-2 rounded-full bg-secondary" />
          </ToastButton>
          <ToastButton
            toast={tr("Demande de pack sur-mesure envoyée")}
            toastDescription={tr("Un analyste prudentiel vous recontactera sous 48 h ouvrées.")}
            className="flex h-9 items-center gap-space-xs rounded bg-primary-container px-space-md text-label-md text-on-primary shadow-xs transition-colors hover:bg-primary"
          >
            <Icon name="add_moderator" />
            <span>{tr("Demander un pack sur-mesure")}</span>
          </ToastButton>
        </div>
      )}
    </header>
  );
}

/** Bandeau des indicateurs clés du catalogue. */
export async function IndicateursCatalogue({ indicateurs }: { indicateurs: Indicateurs }) {
  const tr = await getT();
  const tuiles = [
    { icone: "library_books", fond: "bg-surface-container-low text-primary-container", valeur: indicateurs.disponibles, ton: "text-on-surface", libelle: tr("Packs disponibles") },
    { icone: "check_circle", fond: "bg-secondary-container/40 text-secondary", valeur: indicateurs.actives, ton: "text-secondary", libelle: indicateurs.libelleActives ?? "Activés pour le groupe" },
    { icone: "rule_folder", fond: "bg-surface-container-low text-on-surface-variant", valeur: indicateurs.obligationsCouvertes, ton: "text-on-surface", libelle: tr("Obligations couvertes") },
  ];
  return (
    <section aria-label={tr("Indicateurs clés du catalogue")} className="grid grid-cols-2 gap-space-xl md:grid-cols-4">
      {tuiles.map((t) => (
        <div key={t.libelle} className="flex items-center gap-space-md rounded bg-surface-container-lowest p-space-xl shadow-outline">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded ${t.fond}`}>
            <Icon name={t.icone} size="xl" />
          </div>
          <div className="min-w-0">
            <div className={`text-headline-md leading-tight font-semibold tabular-nums ${t.ton}`}>{t.valeur}</div>
            <div className="text-caption tracking-wider text-on-surface-variant uppercase">{tr(t.libelle)}</div>
          </div>
        </div>
      ))}
      <div className="flex items-center gap-space-md rounded bg-surface-container-lowest p-space-xl shadow-outline">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-secondary-container/20 text-primary-container">
          <Icon name="published_with_changes" size="xl" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-label-md leading-tight font-semibold text-on-surface">{indicateurs.derniereCirculaire}</div>
          <div className="truncate text-caption tracking-wider text-on-surface-variant uppercase">{indicateurs.libelleDernier ?? tr("Dernière circulaire intégrée")}</div>
        </div>
      </div>
    </section>
  );
}

/** Clause de non-responsabilité en pied de catalogue. */
export async function ClauseCatalogue() {
  const tr = await getT();
  return (
    <footer className="flex flex-col items-start justify-between gap-space-lg rounded bg-surface-container-low p-space-xl shadow-outline md:flex-row md:items-center">
      <div className="flex max-w-4xl items-start gap-space-md">
        <Icon name="gavel" size="2xl" className="mt-0.5 shrink-0 text-primary-container" />
        <div className="space-y-0.5">
          <h4 className="text-label-md font-semibold text-on-surface">{tr("Clause de non-responsabilité institutionnelle & Veille souveraine")}</h4>
          <p className="text-body-sm leading-relaxed text-on-surface-variant">
            {tr(
              "Govern One structure la réglementation et fournit des modèles de conformité audités ; il ne constitue pas et ne remplace pas un conseil juridique officiel. Les textes sont révisés lors de chaque parution au Journal Officiel des régulateurs concernés (BCEAO, COBAC, ACPR).",
            )}
          </p>
        </div>
      </div>
      <div className="w-full shrink-0 md:w-auto">
        <ToastButton
          toast={tr("Demande transmise à nos avocats partenaires")}
          toastDescription={tr("Un cabinet partenaire de votre juridiction vous contactera.")}
          toastTone="info"
          className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded bg-surface-container-lowest px-space-md text-label-sm font-semibold text-primary-container shadow-outline transition-colors hover:bg-surface-container-high md:w-auto"
        >
          <Icon name="verified_user" size="sm" />
          <span>{tr("Consulter nos avocats partenaires")}</span>
        </ToastButton>
      </div>
    </footer>
  );
}
