import Link from "next/link";
import { ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { EtapeMission, MissionAudit } from "@/types/audits";
import { getT } from "@/i18n/serveur";

const ETIQUETTE = "flex items-center gap-1.5 text-on-surface-variant font-caption text-caption uppercase tracking-wider";

/** Fil d'Ariane, titre, statut et actions de la mission. */
export async function EnTeteMission({ mission }: { mission: MissionAudit }) {
  const tr = await getT();
  return (
    <div className="flex flex-col gap-space-sm">
      <nav aria-label={tr("Fil d'Ariane")} className="flex items-center gap-1.5 text-body-sm font-body-sm text-on-surface-variant flex-wrap">
        <Link href="/accueil" className="hover:text-primary transition-colors">
          GRC
        </Link>
        <span className="text-outline-variant font-caption">›</span>
        <Link href="/audits/missions" className="hover:text-primary transition-colors">
          {tr("Conformité & Audits")}
        </Link>
        <span className="text-outline-variant font-caption">›</span>
        <Link href="/audits/missions" className="hover:text-primary transition-colors">
          {tr("Missions d'Audit")}
        </Link>
        <span className="text-outline-variant font-caption">›</span>
        <span aria-current="page" className="font-semibold text-primary bg-surface-container-high px-2 py-0.5 rounded text-caption font-caption tracking-wider">
          {mission.id} ({mission.libelleCourt})
        </span>
      </nav>
      <div className="flex flex-col 2xl:flex-row 2xl:items-end justify-between gap-space-lg pt-1">
        <div className="max-w-4xl space-y-1">
          <div className="flex items-center gap-space-sm flex-wrap">
            <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">{tr("Mission {id} : {titre}", { id: mission.id, titre: mission.titre })}</h1>
            <span className="px-2 py-0.5 rounded bg-secondary-container text-on-secondary-fixed-variant font-label-sm text-label-sm font-semibold tracking-wide flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-secondary" />
              {mission.statut}
            </span>
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">{tr(mission.description)}</p>
        </div>
        <div className="flex items-center gap-space-md shrink-0">
          <ToastButton
            toast={tr("Export du dossier lancé")}
            toastDescription={tr("Le dossier {id} (ZIP / PDF) sera disponible dans Preuves & documents.", { id: mission.id })}
            className="flex items-center gap-2 h-9 px-space-md rounded bg-surface-container-lowest text-on-surface font-label-md text-label-md font-medium shadow-xs hover:bg-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-icon-md text-outline">folder_zip</span>
            <span>{tr("Exporter le dossier (ZIP / PDF)")}</span>
          </ToastButton>
          <ToastButton
            toast={tr("Rapport d'audit en préparation")}
            toastDescription={tr("Le rapport sera émis après clôture de la phase contradictoire.")}
            toastTone="info"
            className="flex items-center gap-2 h-9 px-space-lg rounded bg-primary-container text-on-primary font-label-md text-label-md font-medium hover:bg-primary transition-colors shadow-xs"
          >
            <span className="material-symbols-outlined text-icon-md">verified</span>
            <span>{tr("Émettre le rapport d'audit")}</span>
          </ToastButton>
        </div>
      </div>
    </div>
  );
}

async function Etape({ etape }: { etape: EtapeMission }) {
  const tr = await getT();
  const titre = `${etape.numero}. ${etape.libelle.toUpperCase()}`;
  if (etape.etat === "actif") {
    return (
      <div className="flex flex-col gap-1 p-2.5 rounded bg-surface-container-lowest shadow-md relative overflow-hidden" aria-current="step">
        <div className="absolute top-0 left-0 bottom-0 w-1 bg-primary-container" />
        <div className="flex items-center justify-between pl-1">
          <span className="font-caption text-caption text-primary font-bold">{titre}</span>
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary-container" />
          </span>
        </div>
        <span className="font-label-sm text-label-sm font-bold text-primary pl-1">{tr(etape.intitule)}</span>
        <span className="font-caption text-caption text-secondary font-medium pl-1">{etape.periode}</span>
      </div>
    );
  }
  const termine = etape.etat === "termine";
  return (
    <div className={cn("flex flex-col gap-1 p-2.5 rounded", termine ? "bg-surface-container-lowest shadow-xs" : "bg-surface-container-high/40")}>
      <div className="flex items-center justify-between">
        <span className={cn("font-caption text-caption font-semibold", termine ? "text-on-surface-variant" : "text-outline")}>{titre}</span>
        <span className={cn("material-symbols-outlined text-icon-md", termine ? "text-secondary" : "text-outline")}>
          {termine ? "check_circle" : etape.etat === "verrouille" ? "lock_clock" : "radio_button_unchecked"}
        </span>
      </div>
      <span className={cn("font-label-sm text-label-sm", termine ? "font-semibold text-on-surface" : "font-medium text-on-surface-variant")}>{tr(etape.intitule)}</span>
      <span className="font-caption text-caption text-outline">{etape.periode}</span>
    </div>
  );
}

/** Carte de synthèse : périmètre, équipe, référentiels, indice provisoire et cycle de vie. */
export async function SyntheseMission({ mission, chef }: { mission: MissionAudit; chef: string }) {
  const tr = await getT();
  const actif = mission.etapes.findIndex((e) => e.etat === "actif") + 1;
  const { indice } = mission;
  return (
    <section className="bg-surface-container-lowest rounded-xl p-space-xl shadow-xs space-y-space-xl">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-space-xl items-center">
        <div className="xl:col-span-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-space-lg gap-x-space-xl">
          <div className="space-y-1">
            <div className={ETIQUETTE}>
              <span className="material-symbols-outlined text-icon-sm">account_tree</span>
              <span>{tr("Périmètre audité")}</span>
            </div>
            <p className="font-body-md text-body-md font-semibold text-on-surface leading-tight">{tr(mission.perimetre.libelle)}</p>
            <span className="font-caption text-caption text-on-surface-variant block">{tr("Sous-périmètre : {sousPerimetre}", { sousPerimetre: mission.perimetre.sousPerimetre })}</span>
          </div>
          <div className="space-y-1">
            <div className={ETIQUETTE}>
              <span className="material-symbols-outlined text-icon-sm">groups</span>
              <span>{tr("Équipe de mission")}</span>
            </div>
            <p className="font-body-md text-body-md font-medium text-on-surface leading-tight">
              <span className="font-semibold text-primary">{chef}</span> ({mission.equipe.role})
            </p>
            <span className="font-caption text-caption text-on-surface-variant block truncate">{mission.equipe.membres}</span>
          </div>
          <div className="space-y-1">
            <div className={ETIQUETTE}>
              <span className="material-symbols-outlined text-icon-sm">date_range</span>
              <span>{tr("Période d'intervention")}</span>
            </div>
            <p className="font-body-md text-body-md font-semibold text-on-surface leading-tight">{tr(mission.periode.libelle)}</p>
            <span className="inline-flex items-center gap-1 font-caption text-caption text-secondary font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse shrink-0" />
              {tr(mission.periode.note)}
            </span>
          </div>
          <div className="space-y-1 sm:col-span-2 lg:col-span-2">
            <div className={ETIQUETTE}>
              <span className="material-symbols-outlined text-icon-sm">policy</span>
              <span>{tr("Référentiels réglementaires mobilisés")}</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {mission.referentiels.map((r) => (
                <span key={r} className="px-2 py-0.5 rounded bg-surface-container text-on-surface font-caption text-caption font-medium">
                  {r}
                </span>
              ))}
            </div>
          </div>
          <div className="space-y-1">
            <div className={ETIQUETTE}>
              <span className="material-symbols-outlined text-icon-sm">history_edu</span>
              <span>{tr("Supervision & Destinataire")}</span>
            </div>
            <p className="font-body-sm text-body-sm font-medium text-on-surface leading-tight">{tr(mission.supervision.libelle)}</p>
            <span className="font-caption text-caption text-outline">{tr("Copie : {copie}", { copie: mission.supervision.copie })}</span>
          </div>
        </div>
        <div className="xl:col-span-3 bg-surface-container-low rounded-lg p-space-md flex items-center justify-between gap-space-md">
          <div className="space-y-1">
            <span className="font-caption text-caption uppercase tracking-widest text-on-surface-variant font-semibold block">{tr("Indice Provisoire")}</span>
            <div className="flex items-baseline gap-1">
              <span className="font-headline-xl text-headline-xl font-bold text-primary tabular">{indice.valeur}%</span>
              <span className="font-label-sm text-label-sm text-on-surface-variant">/ 100</span>
            </div>
            <span className="px-2 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed font-caption text-caption font-semibold inline-block">{indice.appreciation}</span>
            <p className="font-caption text-caption text-on-surface-variant pt-1">{tr("{reserves} réserves substantielles formulées", { reserves: indice.reserves })}</p>
          </div>
          <div className="relative w-20 h-20 shrink-0" role="img" aria-label={tr("Indice provisoire {valeur} sur 100", { valeur: indice.valeur })}>
            <svg className="w-20 h-20 -rotate-90" viewBox="0 0 36 36">
              <path className="text-surface-container-highest stroke-current" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" strokeWidth="3.5" />
              <path
                className="text-primary-container stroke-current"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                strokeDasharray={`${indice.valeur}, 100`}
                strokeLinecap="round"
                strokeWidth="3.5"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="material-symbols-outlined text-icon-lg text-primary-container">fact_check</span>
            </div>
          </div>
        </div>
      </div>
      <div className="pt-space-md bg-surface-container-low/50 rounded-lg p-space-md">
        <div className="flex items-center justify-between mb-space-sm px-1">
          <span className="font-caption text-caption uppercase tracking-wider font-semibold text-on-surface-variant">{tr("Cycle de vie de la mission d'assurance")}</span>
          <span className="font-caption text-caption font-medium text-primary">{tr("Étape active : Phase {actif} sur {length}", { actif, length: mission.etapes.length })}</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-space-sm relative">
          {mission.etapes.map((e) => (
            <Etape key={e.numero} etape={e} />
          ))}
        </div>
      </div>
    </section>
  );
}

/** Colonne gauche : programme de travail et preuves rattachées. */
export async function ProgrammeTravail({ mission }: { mission: MissionAudit }) {
  const tr = await getT();
  const { programme, preuves } = mission;
  const pct = Math.round((programme.realises / programme.total) * 100);
  return (
    <div className="lg:col-span-4 flex flex-col gap-space-xl">
      <section className="bg-surface-container-lowest rounded-xl p-space-xl shadow-xs space-y-space-md">
        <div className="space-y-space-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary-container text-icon-lg">checklist</span>
              <h2 className="font-headline-sm text-headline-sm text-on-surface">{tr("Programme de Travail")}</h2>
            </div>
            <span className="px-2 py-0.5 rounded bg-surface-container-high font-caption text-caption font-semibold text-primary tabular">
              {programme.realises}/{programme.total} ({pct}%)
            </span>
          </div>
          <p className="font-caption text-caption text-on-surface-variant">{tr("Matrice des points de contrôle audités et tests de conformité associés.")}</p>
          <div className="w-full bg-surface-container-highest rounded-full h-2 mt-2 overflow-hidden">
            <div className="bg-primary-container h-2 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
          </div>
        </div>
        {programme.rubriques.map((r) => {
          const ecarts = r.total - r.realises;
          return (
            <div key={r.numero} className="bg-surface-container-low rounded-lg p-space-md space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-primary text-icon-md">{r.icone}</span>
                  <span className="font-label-sm text-label-sm font-bold text-on-surface">
                    {r.numero}. {tr(r.titre)}
                  </span>
                </div>
                <span className={cn("font-caption text-caption font-semibold tabular", ecarts > 0 ? "text-error" : "text-secondary")}>
                  {r.realises}/{r.total} {ecarts > 0 ? tr("({ecarts} Écart{v2})", { ecarts, v2: ecarts > 1 ? "s" : "" }) : tr("Validé")}
                </span>
              </div>
              <ul className={cn("pl-1", ecarts > 0 ? "space-y-2" : "space-y-1.5")}>
                {r.points.map((p) =>
                  p.ecart ? (
                    <li key={p.libelle} className="flex items-start gap-2 p-1.5 rounded bg-error-container/40">
                      <span className="material-symbols-outlined text-error text-icon-sm shrink-0 mt-0.5">{p.iconeEcart ?? "warning"}</span>
                      <div className="space-y-0.5">
                        <span className="font-body-sm text-body-sm font-semibold text-on-surface leading-tight block">{tr(p.libelle)}</span>
                        <span className="font-caption text-caption text-error block">{p.ecart}</span>
                      </div>
                    </li>
                  ) : (
                    <li key={p.libelle} className="flex items-start gap-2">
                      <span className="material-symbols-outlined text-secondary text-icon-sm shrink-0 mt-0.5">check_circle</span>
                      <span className="font-body-sm text-body-sm text-on-surface leading-tight">{tr(p.libelle)}</span>
                    </li>
                  ),
                )}
              </ul>
            </div>
          );
        })}
        <ToastButton
          toast={tr("Nouvelle ligne ajoutée au programme")}
          toastDescription={tr("Renseignez le point de contrôle et le test associé.")}
          className="w-full py-2 px-3 rounded bg-surface-container hover:bg-surface-container-high transition-colors text-primary font-label-sm text-label-sm font-semibold flex items-center justify-center gap-1.5"
        >
          <span className="material-symbols-outlined text-icon-md">add_circle</span>
          <span>{tr("Ajouter une ligne au programme de travail")}</span>
        </ToastButton>
      </section>
      <section className="bg-surface-container-lowest rounded-xl p-space-xl shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-caption text-caption uppercase tracking-wider font-semibold text-on-surface-variant">{tr("Preuves d'audit rattachées")}</span>
          <Link href="/preuves" className="font-caption text-caption font-bold text-primary hover:underline tabular">
            {tr("{total} pièces", { total: preuves.total })}
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {preuves.types.map((t) => (
            <Link key={t.libelle} href="/preuves" className="p-2.5 rounded bg-surface-container-low hover:bg-surface-container flex items-center gap-2 transition-colors">
              <span className="material-symbols-outlined text-primary text-icon-lg">{t.icone}</span>
              <div className="flex flex-col">
                <span className="font-label-sm text-label-sm font-bold text-on-surface">{tr(t.libelle)}</span>
                <span className="font-caption text-caption text-outline">{t.detail}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

/** Bandeau de pied : scellement du dossier d'audit. */
export async function RegistreMission({ mission }: { mission: MissionAudit }) {
  const tr = await getT();
  return (
    <div className="bg-surface-container-low rounded-xl p-space-md flex flex-col md:flex-row items-center justify-between gap-space-md text-on-surface-variant font-caption text-caption shadow-xs">
      <div className="flex items-center gap-2 flex-wrap">
        <div className="w-6 h-6 rounded bg-primary-container flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-secondary-fixed text-icon-xs">lock</span>
        </div>
        <span>{mission.registre.mention}</span>
        <span className="text-outline-variant">•</span>
        <span className="font-mono text-mini bg-surface-container px-2 py-0.5 rounded text-on-surface">{tr("SHA-256 : {empreinte}", { empreinte: mission.registre.empreinte })}</span>
        <span className="text-outline-variant">•</span>
        <span>{mission.registre.horodatage}</span>
      </div>
      <div className="flex items-center gap-4 shrink-0 font-medium">
        <span className="flex items-center gap-1 text-secondary">
          <span className="w-2 h-2 rounded-full bg-secondary" />
          {tr("Registre immuable")}
        </span>
        <ToastButton toast={tr("Log d'audit complet exporté")} toastDescription={tr("Journal horodaté RFC 3161, scellé SHA-256.")} toastTone="info" className="text-primary hover:underline">
          {tr("Consulter le log d'audit complet")}
        </ToastButton>
      </div>
    </div>
  );
}
