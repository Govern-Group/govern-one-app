import Link from "next/link";
import { ToastButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { OngletAntiCorruption } from "@/types/anti-corruption";

/** En-tête de la console Déontologue : fil d'Ariane, titre et actions d'export. */
export function EnTeteSignalements() {
  return (
    <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-space-lg">
      <div className="flex min-w-0 flex-1 flex-col space-y-1">
        <nav aria-label="Fil d'ariane" className="flex items-center gap-1.5 font-caption text-caption text-on-surface-variant">
          <Link href="/accueil" className="hover:text-primary transition-colors">
            GRC
          </Link>
          <span className="text-outline">›</span>
          <Link href="/anti-corruption/declarations" className="hover:text-primary transition-colors">
            Dispositif Anti-corruption &amp; Déontologie
          </Link>
          <span className="text-outline">›</span>
          <span>Console Déontologue</span>
          <span className="text-outline">›</span>
          <span aria-current="page" className="text-primary font-semibold">
            Signalements &amp; Investigations
          </span>
        </nav>
        <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight font-semibold">Déontologie &amp; Conformité : Registre des Signalements</h1>
        <p className="font-body-md text-body-md text-on-surface-variant max-w-4xl">
          Gestion du canal d&apos;alerte éthique sécurisé, traitement des saisines et conduite des investigations contradictoires (Conforme Loi Lanceurs
          d&apos;Alerte, BCEAO &amp; ISO 37001).
        </p>
      </div>
      <div className="flex items-center gap-space-sm shrink-0">
        <ToastButton
          toast="Export du registre anonymisé lancé"
          toastDescription="PDF scellé (SHA-256) disponible dans quelques instants."
          className="flex items-center gap-1.5 h-9 px-space-md rounded bg-surface-container-lowest text-on-surface hover:bg-surface-container font-label-sm text-label-sm shadow-xs transition-colors"
        >
          <span className="material-symbols-outlined text-icon-sm text-on-surface-variant">lock</span>
          <span>Exporter le registre anonymisé (PDF scellé)</span>
        </ToastButton>
        <ToastButton
          toast="Rapport d'activité annuel CODIR en préparation"
          toastDescription="Synthèse anonymisée des saisines et investigations 2025."
          toastTone="info"
          className="flex items-center gap-1.5 h-9 px-space-md rounded bg-primary-container text-on-primary hover:bg-primary font-label-sm text-label-sm shadow-xs transition-colors"
        >
          <span className="material-symbols-outlined text-icon-sm">summarize</span>
          <span>Rapport d&apos;activité annuel CODIR</span>
        </ToastButton>
      </div>
    </header>
  );
}

const ONGLET = "px-space-md py-2 rounded font-label-md text-label-md transition-colors whitespace-nowrap";
const ONGLET_INACTIF = "text-on-surface-variant hover:text-on-surface hover:bg-surface-container";

function Compteur({ onglet }: { onglet: OngletAntiCorruption }) {
  if (!onglet.compteur) return null;
  if (onglet.compteurStyle === "texte") return <span className="ml-1 text-caption font-caption text-outline">{onglet.compteur}</span>;
  if (onglet.compteurStyle === "succes") return <span className="ml-1 text-caption font-caption text-secondary font-medium">{onglet.compteur}</span>;
  return <span className="ml-1 px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-caption text-caption">{onglet.compteur}</span>;
}

/** Navigation par onglets de la console anti-corruption. */
export function OngletsAntiCorruption({ onglets }: { onglets: OngletAntiCorruption[] }) {
  return (
    <div className="bg-surface-container-lowest rounded-lg p-1.5 shadow-xs">
      <nav aria-label="Sections Anti-corruption" className="flex items-center gap-1 overflow-x-auto">
        {onglets.map((onglet) => {
          if (onglet.actif && onglet.href) {
            return (
              <Link
                key={onglet.libelle}
                href={onglet.href}
                aria-current="page"
                className="flex items-center gap-1.5 px-space-md py-2 rounded bg-primary-container text-on-primary font-label-md text-label-md shadow-xs whitespace-nowrap font-semibold"
              >
                <span className="w-2 h-2 rounded-full bg-error animate-pulse" />
                <span>{onglet.libelle}</span>
                {onglet.compteur && (
                  <span className="ml-1 px-1.5 rounded bg-secondary-fixed text-on-secondary-fixed font-caption text-caption font-bold">{onglet.compteur}</span>
                )}
              </Link>
            );
          }
          if (onglet.href) {
            return (
              <Link key={onglet.libelle} href={onglet.href} className={cn(ONGLET, ONGLET_INACTIF)}>
                {onglet.libelle}
                <Compteur onglet={onglet} />
              </Link>
            );
          }
          return (
            <span key={onglet.libelle} aria-disabled="true" title="Bientôt disponible" className={cn(ONGLET, ONGLET_INACTIF, "cursor-default")}>
              {onglet.libelle}
              <Compteur onglet={onglet} />
            </span>
          );
        })}
      </nav>
    </div>
  );
}

/** Bandeau d'accès restreint chiffré. */
export function BandeauAccesRestreint({ referent }: { referent: string }) {
  return (
    <div className="rounded-lg bg-surface-container-highest p-space-xl shadow-xs">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md">
        <div className="flex items-start gap-space-sm">
          <div className="w-8 h-8 rounded bg-primary-container text-secondary-fixed flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-icon-lg">encrypted</span>
          </div>
          <div className="flex flex-col space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="font-label-sm text-label-sm font-bold text-primary tracking-wide uppercase">
                Espace habilité confidentiel — Accès déontologue &amp; référent éthique exclusif
              </span>
              <span className="px-1.5 py-0.5 rounded bg-primary text-secondary-fixed font-caption text-caption font-semibold">WORM W-SHA256</span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
              Toutes les actions, consultations et messages sont chiffrés de bout en bout (RSA-4096 / AES-256) et journalisés sur registre WORM immuable. Les
              identités des lanceurs d&apos;alerte sont strictement protégées sous astreinte de sanctions pénales.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0 bg-surface-container-lowest px-3 py-1.5 rounded shadow-xs">
          <span className="material-symbols-outlined text-secondary text-icon-md">key</span>
          <span className="font-caption text-caption text-on-surface font-medium">Session certifiée 2FA FIDO2</span>
          <span className="text-outline-variant">|</span>
          <span className="font-caption text-caption text-primary font-bold">Réf. : {referent}</span>
        </div>
      </div>
    </div>
  );
}

/** Pied de page réglementaire de la console. */
export function PiedSignalements() {
  return (
    <footer className="rounded-lg bg-surface-container-lowest p-space-xl shadow-xs">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-space-sm text-on-surface-variant font-caption text-caption">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-secondary text-icon-sm">verified_user</span>
          <span>Dispositif certifié ISO 37001 (Systèmes de management anti-corruption) &amp; Directive UE / Loi Sapin II</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Registre WORM intègre SHA-256</span>
          <span>·</span>
          <span>Conservation légale : 10 ans</span>
          <span>·</span>
          <span className="font-semibold text-primary">Govern One Prudenciel</span>
        </div>
      </div>
    </footer>
  );
}
