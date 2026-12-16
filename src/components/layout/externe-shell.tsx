import type { ReactNode } from "react";
import { Icon, ToastProvider } from "@/components/ui";
import { getT } from "@/i18n/serveur";
import { LogoHorizontal } from "./logo";
import { SelecteurLangue } from "./selecteur-langue";

/** Cadre des pages externes sécurisées (accès par lien, sans navigation applicative). */
export async function ExterneShell({ children }: { children: ReactNode }) {
  const t = await getT();
  return (
    <ToastProvider>
      <div className="flex min-h-screen flex-col justify-between bg-background text-body-md text-on-surface antialiased">
        <header className="fixed top-0 z-50 w-full bg-surface-container-lowest shadow-hairline">
          <div className="mx-auto flex h-20 w-full max-w-content items-center justify-between gap-space-md px-gutter-desktop">
            <div className="flex items-center gap-space-lg">
              <div className="flex items-center gap-space-md">
                <LogoHorizontal />
                <div className="hidden h-8 w-px bg-outline-variant sm:block" />
                <div className="flex flex-col">
                  <div className="flex items-center gap-space-xs">
                    <span className="text-label-md tracking-tight text-on-surface uppercase">{t("Canal Sécurisé Réglementaire")}</span>
                  </div>
                  <div className="flex items-center gap-space-xs">
                    <span className="text-caption text-on-surface-variant">{t("Plateforme d'intégrité institutionnelle")}</span>
                  </div>
                </div>
              </div>
            </div>
            {/* Pas d’icône de compte : les pages externes s’utilisent sans compte. */}
            <div className="flex items-center gap-space-md">
              <span className="hidden items-center gap-space-xs text-body-sm text-on-surface-variant md:flex">
                <Icon name="lock" size="sm" className="text-forest-secondary" />
                {t("Connexion chiffrée")}
              </span>
              <span aria-hidden className="hidden h-6 w-px bg-outline-variant md:block" />
              <SelecteurLangue />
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
                  {t("Conformité Réglementaire Certifiée")}
                </span>
                <span className="hidden text-caption text-outline sm:inline">|</span>
                <span className="text-caption text-on-surface-variant">{t("Loi Sapin II • Directives BCEAO & COBAC • Norme ISO 37002")}</span>
              </div>
              <p className="text-caption text-on-surface-variant">{t("Toutes les déclarations sont chiffrées au repos (AES-256-GCM) et en transit. Horodatage cryptographique conforme RFC 3161.")}</p>
            </div>
            <div className="flex shrink-0 items-center gap-space-xl">
              <span className="text-caption text-outline">{t("© Govern One. Tous droits réservés.")}</span>
            </div>
          </div>
        </footer>
      </div>
    </ToastProvider>
  );
}
