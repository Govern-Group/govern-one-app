import Link from "next/link";
import { ToastButton } from "@/components/ui";
import type { DeclarationCadeau, EspaceDeclarations, StatutDeclaration } from "@/types/anti-corruption";
import { formatMontant } from "./format";
import { getT } from "@/i18n/serveur";

const STATUTS: Record<StatutDeclaration, { libelle: string; icone: string; classes: string }> = {
  "enregistre-sans-reserve": { libelle: "Enregistré sans réserve", icone: "check_circle", classes: "bg-secondary-container/50 text-on-secondary-container" },
  enregistre: { libelle: "Enregistré", icone: "check_circle", classes: "bg-secondary-container/50 text-on-secondary-container" },
  "refuse-pool": { libelle: "Déposée au pool associatif (Refus)", icone: "inventory_2", classes: "bg-surface-container-highest text-on-surface-variant" },
  "en-attente-visa": { libelle: "En attente de visa RCCI", icone: "hourglass_top", classes: "bg-tertiary-fixed text-on-tertiary-fixed" },
};

/** En-tête : fil d'Ariane, statut éthique, titre et sous-titre légal. */
export async function EnTeteDeclarations({ enAttente }: { enAttente: number }) {
  const t = await getT();
  return (
    <header className="flex flex-col gap-space-sm bg-surface-container-lowest p-space-xl rounded-xl shadow-xs">
      <nav aria-label={t("Fil d'ariane")} className="flex items-center gap-2 text-on-surface-variant font-caption text-caption">
        <Link href="/accueil" className="hover:text-primary transition-colors">
          GRC
        </Link>
        <span className="text-outline-variant font-bold">›</span>
        <Link href="/anti-corruption/signalements" className="hover:text-primary transition-colors">
          {t("Dispositif Anti-corruption & Déontologie")}
        </Link>
        <span className="text-outline-variant font-bold">›</span>
        <span className="text-on-surface font-medium">{t("Espace Collaborateur")}</span>
        <span className="text-outline-variant font-bold">›</span>
        <span aria-current="page" className="text-primary font-semibold">
          {t("Déclarations & Attestations")}
        </span>
      </nav>
      <div className="flex flex-col justify-between gap-space-lg 2xl:flex-row 2xl:items-end">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-icon-2xl">verified</span>
            <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">{t("Espace Collaborateur : Déclarations Éthiques & Cadeaux")}</h1>
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant max-w-4xl">
            {t("Enregistrement obligatoire des avantages, marques d'hospitalité et prévention des conflits d'intérêts (Circulaire BCEAO n°04-2021 & Loi Anti-corruption).")}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-space-sm">
          <div className="inline-flex items-center gap-1.5 px-space-md py-1 rounded bg-secondary-container/40 text-on-secondary-container font-label-sm text-label-sm font-semibold">
            <span className="w-2 h-2 rounded-full bg-secondary" />
            <span>
              {t("Statut Éthique :")} {enAttente === 0 ? t("En règle") : t("Action requise")} {t("({enAttente} déclaration", { enAttente })}
              {enAttente > 1 ? "s" : ""} {t("en attente)")}
            </span>
          </div>
          <ToastButton
            toast={t("Code de Déontologie ouvert")}
            toastDescription={t("Version en vigueur · Groupe Atlantique (PDF).")}
            toastTone="info"
            className="inline-flex items-center gap-1.5 px-space-md py-1.5 rounded bg-surface-container-low hover:bg-surface-container text-on-surface font-label-sm text-label-sm transition-colors"
          >
            <span className="material-symbols-outlined text-icon-sm text-primary">menu_book</span>
            <span>{t("Consulter le Code de Déontologie (PDF)")}</span>
          </ToastButton>
        </div>
      </div>
    </header>
  );
}

/** Volet d'action prioritaire : campagne annuelle et signalement de conflit d'intérêts. */
export async function VoletPrioritaire({ campagne }: { campagne: EspaceDeclarations["campagne"] }) {
  const t = await getT();
  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl">
      <div className="lg:col-span-7 bg-surface-container-lowest p-space-xl rounded-xl shadow-xs flex flex-col justify-between relative overflow-hidden">
        <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-secondary-fixed/30 rounded-full blur-2xl pointer-events-none" />
        <div className="flex flex-col gap-space-sm relative z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-secondary" />
              <span className="font-caption text-caption uppercase tracking-wider text-on-surface-variant font-semibold">{t("Campagne Périodique Obligatoire")}</span>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-caption text-caption font-semibold">
              <span className="material-symbols-outlined text-icon-xs">event</span>
              {t("À compléter avant le {echeance}", { echeance: campagne.echeance })}
            </span>
          </div>
          <h2 className="font-headline-sm text-headline-sm text-on-surface">{t(campagne.titre)}</h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant">{t(campagne.description)}</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-space-md pt-space-lg mt-space-md relative z-10 bg-surface-container-low/50 -mx-space-xl -mb-space-xl px-space-xl py-space-md">
          <div className="flex items-center gap-2 text-on-surface-variant font-caption text-caption">
            <span className="material-symbols-outlined text-icon-md text-secondary">task_alt</span>
            <span>{t("{nombreQuestions} questions rapides • Validation automatique par le RCCI", { nombreQuestions: campagne.nombreQuestions })}</span>
          </div>
          <ToastButton
            toast={t("Attestation annuelle 2027 ouverte")}
            toastDescription={t("{nombreQuestions} questions · à compléter avant le {echeance}.", { nombreQuestions: campagne.nombreQuestions, echeance: campagne.echeance })}
            toastTone="info"
            className="inline-flex items-center gap-2 px-space-xl py-2 rounded-lg bg-primary-container text-on-primary font-label-md text-label-md hover:bg-primary transition-all shadow-xs"
          >
            <span className="material-symbols-outlined text-icon-md">draw</span>
            <span>{t("Remplir l'attestation annuelle ({dureeMinutes} min)", { dureeMinutes: campagne.dureeMinutes })}</span>
          </ToastButton>
        </div>
      </div>
      <div className="lg:col-span-5 bg-surface-container-lowest p-space-xl rounded-xl shadow-xs flex flex-col justify-between relative overflow-hidden">
        <div className="flex flex-col gap-space-sm">
          <div className="flex items-center justify-between">
            <span className="font-caption text-caption uppercase tracking-wider text-on-surface-variant font-semibold">{t("Veille Déontologique Continue")}</span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-container text-on-surface-variant font-caption text-caption font-semibold">
              <span className="material-symbols-outlined text-icon-xs">lock</span>
              {t("Confidentialité garantie")}
            </span>
          </div>
          <h2 className="font-headline-sm text-headline-sm text-on-surface">{t("Signalement proactif d'un potentiel Conflit d'Intérêts")}</h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            {t("Liens familiaux, intérêts financiers directs ou indirects chez un fournisseur, client ou tiers éligible à un appel d'offres en cours ou à venir.")}
          </p>
        </div>
        <div className="pt-space-md mt-space-md">
          <ToastButton
            toast={t("Formulaire de conflit d'intérêts ouvert")}
            toastDescription={t("Votre déclaration sera transmise de façon confidentielle au Déontologue.")}
            toastTone="info"
            className="w-full inline-flex items-center justify-center gap-2 px-space-lg py-2.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-md text-label-md transition-colors"
          >
            <span className="material-symbols-outlined text-icon-md text-primary">policy</span>
            <span>{t("Ouvrir le formulaire de conflit d'intérêts")}</span>
          </ToastButton>
        </div>
      </div>
    </section>
  );
}

async function CarteHistorique({ declaration }: { declaration: DeclarationCadeau }) {
  const t = await getT();
  const statut = STATUTS[declaration.statut];
  return (
    <div className="p-space-md rounded-lg bg-surface-container-low flex flex-col gap-2">
      <div className="flex items-center justify-between font-caption text-caption text-on-surface-variant">
        <span className="font-mono font-medium">{declaration.date}</span>
        <span className="font-mono font-semibold text-on-surface tabular">{formatMontant(declaration.montant, declaration.devise)}</span>
      </div>
      <div className="flex flex-col">
        <span className="font-label-sm text-label-sm font-semibold text-on-surface">{t(declaration.titre)}</span>
        <span className="font-caption text-caption text-on-surface-variant">{declaration.contexte}</span>
      </div>
      <div className="flex items-center justify-between pt-1">
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-caption text-caption font-semibold ${statut.classes}`}>
          <span className="material-symbols-outlined text-icon-xs">{statut.icone}</span>
          {t(statut.libelle)}
        </span>
        <ToastButton
          aria-label={declaration.libelleJustificatif}
          toast={t("Justificatif {id}", { id: declaration.id })}
          toastDescription={`${declaration.titre} · ${statut.libelle}.`}
          toastTone="info"
          className="text-on-surface-variant hover:text-primary transition-colors"
        >
          <span className="material-symbols-outlined text-icon-md">receipt_long</span>
        </ToastButton>
      </div>
    </div>
  );
}

/** Panneau latéral : historique récent et contact déontologique. */
export async function PanneauHistorique({ historique, contact }: Pick<EspaceDeclarations, "historique" | "contact">) {
  const t = await getT();
  return (
    <aside className="xl:col-span-4 flex flex-col gap-space-xl">
      <div className="bg-surface-container-lowest p-space-xl rounded-xl shadow-xs flex flex-col gap-space-md">
        <div className="flex items-center justify-between pb-space-sm bg-surface-container-low -mx-space-xl -mt-space-xl p-space-xl rounded-t-xl">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-icon-lg">history_edu</span>
            <h3 className="font-headline-sm text-headline-sm text-primary">{t("Historique récent")}</h3>
          </div>
          <span className="font-caption text-caption px-2 py-0.5 rounded-full bg-surface-container-high font-semibold text-on-surface-variant">
            {t("{length} éléments", { length: historique.length })}
          </span>
        </div>
        <p className="font-body-sm text-body-sm text-on-surface-variant">{t("Derniers enregistrements vérifiés et statuts de traitement attribués par le Responsable Conformité (RCCI).")}</p>
        <div className="flex flex-col gap-space-sm">
          {historique.map((d) => (
            <CarteHistorique key={d.id} declaration={d} />
          ))}
        </div>
        <ToastButton
          toast={t("Archive déontologique")}
          toastDescription={t("Export des déclarations des 3 dernières années en préparation.")}
          toastTone="info"
          className="w-full py-2 rounded-lg bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-label-sm text-label-sm transition-colors text-center mt-1"
        >
          {t("Accéder à l'archive complète des 3 dernières années")}
        </ToastButton>
      </div>
      <div className="bg-surface-container-lowest p-space-xl rounded-xl shadow-xs flex flex-col gap-2">
        <div className="flex items-center gap-2 text-primary">
          <span className="material-symbols-outlined text-icon-lg">support_agent</span>
          <span className="font-label-md text-label-md font-semibold">{t("Besoin d'un arbitrage déontologique ?")}</span>
        </div>
        <p className="font-body-sm text-body-sm text-on-surface-variant">
          {t("En cas de doute sur la légitimité d'une invitation ou d'un cadeau en cours de négociation commerciale, contactez directement l'équipe Conformité.")}
        </p>
        <div className="pt-2 flex items-center justify-between text-on-surface font-caption text-caption">
          <a href={`mailto:${contact.email}`} className="font-mono text-primary font-semibold hover:underline">
            {contact.email}
          </a>
          <span className="font-medium text-secondary">{t("Poste interne : {poste}", { poste: contact.poste })}</span>
        </div>
      </div>
    </aside>
  );
}

/** Pied de page : horodatage cryptographique et empreinte du registre. */
export async function PiedDeclarations({ horodatage }: Pick<EspaceDeclarations, "horodatage">) {
  const t = await getT();
  return (
    <footer className="bg-surface-container-low p-space-xl rounded-xl flex flex-wrap items-center justify-between gap-space-sm text-on-surface-variant font-caption text-caption">
      <div className="flex items-center gap-2">
        <span className="material-symbols-outlined text-secondary text-icon-sm">fingerprint</span>
        <span>
          {t("Horodatage cryptographique déontologique :")} <span className="font-mono text-on-surface">{horodatage.date}</span>
        </span>
      </div>
      <div className="flex items-center gap-3 font-mono">
        <span>
          {t("REF-HASH:")} <span className="text-primary font-bold">{horodatage.hash}</span> {t("(SHA-256 Validé BCEAO)")}
        </span>
        <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
        <span className="text-on-surface">{t("Registre Central Éthique UEMOA")}</span>
      </div>
    </footer>
  );
}
