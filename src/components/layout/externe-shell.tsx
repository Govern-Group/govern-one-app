import type { ReactNode } from "react";
import { Icon, ToastProvider } from "@/components/ui";
import { NavLink } from "./nav-link";

const SIGNALEMENT = "/externe/signalement/groupe-atlantique";

const NAVIGATION = [
  { href: SIGNALEMENT, label: "Nouveau Dépôt", match: ["/externe/signalement"] },
  { href: `${SIGNALEMENT}#suivi`, label: "Suivre un Dossier", match: [] },
  { href: `${SIGNALEMENT}#garanties`, label: "Garanties Légales", match: [] },
  { href: "#assistance", label: "Assistance & DPO", match: [] },
];

/** Cadre des pages externes sécurisées (accès par lien, sans navigation applicative). */
export function ExterneShell({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <div className="flex min-h-screen flex-col justify-between bg-background text-body-md text-on-surface antialiased">
        <header className="fixed top-0 z-50 w-full bg-surface-container-lowest shadow-hairline">
          <div className="mx-auto flex h-20 w-full max-w-content items-center justify-between gap-space-md px-gutter-desktop">
            <div className="flex items-center gap-space-lg">
              <div className="flex items-center gap-space-md">
                <div className="flex h-10 items-center justify-center rounded bg-primary px-space-md">
                  <span className="text-headline-sm tracking-wide text-on-primary uppercase">Groupe Atlantique</span>
                </div>
                <div className="hidden h-8 w-px bg-outline-variant sm:block" />
                <div className="flex flex-col">
                  <div className="flex items-center gap-space-xs">
                    <span className="text-label-md tracking-tight text-on-surface uppercase">Canal Sécurisé Réglementaire</span>
                    <span className="inline-flex items-center rounded bg-surface-container-high px-space-xs py-0.5 text-caption text-on-surface-variant">BANQUE &amp; ASSURANCE</span>
                  </div>
                  <div className="flex items-center gap-space-xs">
                    <span className="text-caption text-on-surface-variant">Plateforme d&apos;intégrité institutionnelle</span>
                    <span className="text-caption text-outline">•</span>
                    <span className="text-caption font-medium text-secondary">Propulsé par Govern One</span>
                  </div>
                </div>
              </div>
            </div>
            <nav aria-label="Navigation du canal" className="hidden items-center gap-space-xl xl:flex">
              {NAVIGATION.map((l) => (
                <NavLink
                  key={l.label}
                  href={l.href}
                  match={l.match}
                  className="text-label-md transition-colors"
                  activeClassName="font-semibold text-primary"
                  inactiveClassName="text-on-surface-variant hover:text-on-surface"
                >
                  {l.label}
                </NavLink>
              ))}
            </nav>
            <div className="flex items-center gap-space-md">
              <div className="hidden items-center gap-space-sm rounded bg-surface-container-low px-space-md py-1.5 md:flex">
                <div className="h-2 w-2 animate-pulse rounded-full bg-secondary" />
                <div className="flex flex-col text-left">
                  <div className="flex items-center gap-1">
                    <Icon name="verified_user" size="sm" className="text-secondary" />
                    <span className="text-caption font-semibold text-on-surface">TLS 1.3 Chiffré E2E</span>
                  </div>
                  <span className="font-mono text-caption text-on-surface-variant">CERT-UEMOA-9942B</span>
                </div>
              </div>
              <div className="flex items-center gap-space-xs rounded bg-surface-container px-space-sm py-1">
                <span className="text-label-sm font-semibold text-on-surface">FR</span>
                <Icon name="lock" size="sm" className="text-on-surface-variant" />
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary">
                <Icon name="person" className="text-on-primary" />
              </div>
            </div>
          </div>
        </header>
        {children}
        <footer id="assistance" className="mt-space-3xl w-full bg-surface-container-lowest shadow-top">
          <div className="mx-auto flex max-w-content flex-col items-center justify-between gap-space-lg px-gutter-desktop py-space-xl text-on-surface-variant md:flex-row">
            <div className="flex flex-col gap-space-xs text-left">
              <div className="flex flex-wrap items-center gap-space-sm">
                <span className="inline-flex items-center gap-1 text-label-sm font-medium text-on-surface">
                  <Icon name="policy" size="sm" className="text-secondary" />
                  Conformité Réglementaire Certifiée
                </span>
                <span className="hidden text-caption text-outline sm:inline">|</span>
                <span className="text-caption text-on-surface-variant">Loi Sapin II • Directives BCEAO &amp; COBAC • Norme ISO 37002</span>
              </div>
              <p className="text-caption text-on-surface-variant">
                Toutes les déclarations sont chiffrées au repos (AES-256-GCM) et en transit. Horodatage cryptographique conforme RFC 3161.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-space-xl">
              <div className="flex flex-col text-right">
                <span className="text-caption font-medium text-on-surface">Séquestre &amp; Déontologie</span>
                <a href="mailto:dpo@groupe-atlantique.example" className="text-caption text-secondary hover:underline">
                  Contacter le Délégué à la Protection (DPO)
                </a>
              </div>
              <div className="hidden h-8 w-px bg-outline-variant sm:block" />
              <span className="text-caption text-outline">© 2025 Govern One Inc. Pour Groupe Atlantique.</span>
            </div>
          </div>
        </footer>
      </div>
    </ToastProvider>
  );
}
